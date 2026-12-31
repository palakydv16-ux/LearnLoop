import { env, isGeminiConfigured } from '../config/env.js';

// Verified live supported fallbacks (checked against GET /v1beta/models + generateContent)
// Primary model from .env (GEMINI_MODEL) is ALWAYS tried first.
const VERIFIED_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
];

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
const MODEL_COOLDOWN_MS = 2 * 60 * 1000;
const modelCooldownUntil = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getModelChain() {
  const unique = [...new Set([env.geminiModel, ...VERIFIED_FALLBACK_MODELS].filter(Boolean))];
  const now = Date.now();
  const ready = unique.filter((m) => (modelCooldownUntil.get(m) || 0) <= now);
  // If every model is temporarily cooling down, still try the full chain rather than failing immediately
  return ready.length > 0 ? ready : unique;
}

export function createGeminiConfigError() {
  const err = new Error(
    'AI service is not configured yet. Please configure GEMINI_API_KEY in your environment and restart the server.'
  );
  err.statusCode = 503;
  err.code = 'GEMINI_NOT_CONFIGURED';
  return err;
}

/**
 * Escapes raw unescaped control chars (newline, CR, tab) inside JSON string literals
 * so multi-line code snippets and long formatted exam answers parse safely.
 */
function escapeRawControlCharsInJsonStrings(str) {
  let inString = false;
  let escaped = false;
  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      const code = ch.charCodeAt(0);
      if (code === 10) { out += '\\n'; continue; }
      if (code === 13) { out += '\\r'; continue; }
      if (code === 9) { out += '\\t'; continue; }
      if (code < 32) { out += ' '; continue; }
    }
    out += ch;
  }
  return out;
}

export function extractJsonSafe(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  const slice = start !== -1 && end > start ? candidate.slice(start, end + 1) : candidate;

  try {
    return JSON.parse(slice);
  } catch {
    const sanitized = escapeRawControlCharsInJsonStrings(slice).replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(sanitized);
    } catch {
      const err = new Error('The AI response could not be parsed cleanly. Please try generating again.');
      err.statusCode = 502;
      throw err;
    }
  }
}

/**
 * Single shared Gemini REST API client with:
 * - Exponential backoff + jitter for temporary 503/429 spikes
 * - Automatic fallback to verified supported models if the primary stays overloaded
 * - Strict sanitization so API keys & raw provider payloads are never leaked to clients
 */
export async function callGemini({
  contents,
  systemInstruction,
  temperature = 0.45,
  jsonMode = false,
  timeoutMs = 50000,
  retriesPerModel = 2,
}) {
  if (!isGeminiConfigured()) throw createGeminiConfigError();

  const models = getModelChain();
  let lastStatus = 503;
  let lastCategory = 'unavailable';

  for (let mIdx = 0; mIdx < models.length; mIdx += 1) {
    const model = models[mIdx];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

    const payload = {
      contents,
      generationConfig: {
        temperature,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    // Use a slightly tighter first-try timeout when we still have a fast fallback model available
    const perAttemptTimeout =
      mIdx === 0 && models.length > 1 ? Math.min(timeoutMs, 28000) : timeoutMs;

    for (let attempt = 1; attempt <= retriesPerModel; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), perAttemptTimeout);

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify(payload),
        });

        clearTimeout(timer);

        if (response.ok) {
          const data = await response.json();
          const text =
            data?.candidates?.[0]?.content?.parts
              ?.map((p) => p.text || '')
              .join('')
              .trim() || '';

          if (!text) {
            lastStatus = 502;
            lastCategory = 'empty';
            continue;
          }
          if (mIdx > 0 || attempt > 1) {
            console.log(`[Gemini] Succeeded via ${model} (attempt ${attempt})`);
          }
          modelCooldownUntil.delete(model);
          return { text, modelUsed: model };
        }

        lastStatus = response.status;
        // Consume body safely on server only; never forward raw provider errors to client
        await response.text().catch(() => '');
        console.warn(
          `[Gemini] ${model} attempt ${attempt}/${retriesPerModel} returned HTTP ${response.status}`
        );

        // Non-retryable client error (e.g., 400 invalid request, 401/403 bad key)
        if (response.status === 401 || response.status === 403) {
          const authErr = new Error(
            'AI service authentication failed. Please verify your server Gemini API key configuration.'
          );
          authErr.statusCode = 502;
          throw authErr;
        }
        if (response.status === 404) {
          // Model not available for this key — cool it down and skip straight to next fallback model
          modelCooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
          lastCategory = 'model_unavailable';
          break;
        }
        if (!RETRYABLE_STATUSES.has(response.status)) {
          lastCategory = 'bad_request';
          break;
        }

        lastCategory = response.status === 429 ? 'rate_limit' : 'unavailable';
        if (attempt < retriesPerModel) {
          const backoff = 800 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 350);
          await sleep(backoff);
        } else if (response.status === 429) {
          // Avoid hammering a rate-limited model for 2 minutes on subsequent requests
          modelCooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
        }
      } catch (err) {
        clearTimeout(timer);
        if (err.statusCode === 502 && /authentication failed/i.test(err.message)) {
          throw err;
        }
        if (err.name === 'AbortError') {
          lastStatus = 504;
          lastCategory = 'timeout';
          console.warn(`[Gemini] ${model} attempt ${attempt}/${retriesPerModel} timed out after ${perAttemptTimeout}ms`);
          if (attempt < retriesPerModel && mIdx > 0) {
            await sleep(600);
          } else {
            // Move promptly to fallback model when primary times out
            break;
          }
        } else {
          lastStatus = 502;
          lastCategory = 'network';
          console.warn(`[Gemini] ${model} attempt ${attempt}/${retriesPerModel} network error: ${err.message}`);
          if (attempt < retriesPerModel) {
            await sleep(800 * attempt);
          }
        }
      }
    }
  }

  // User-friendly, safe errors (no API keys, no raw provider JSON)
  if (lastCategory === 'rate_limit') {
    const err = new Error(
      'AI usage limit reached temporarily. Please wait a few seconds and try again.'
    );
    err.statusCode = 429;
    throw err;
  }
  if (lastCategory === 'timeout') {
    const err = new Error(
      'The AI service took too long to respond. Please try again with fewer questions or a narrower topic.'
    );
    err.statusCode = 504;
    throw err;
  }
  if (lastCategory === 'empty') {
    const err = new Error('The AI service returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }
  const err = new Error(
    'The AI service is temporarily experiencing high demand. Please retry in a few seconds.'
  );
  err.statusCode = lastStatus === 503 ? 503 : 502;
  throw err;
}

export async function callGeminiJson({
  prompt,
  systemInstruction,
  temperature = 0.35,
  timeoutMs = 50000,
}) {
  const { text, modelUsed } = await callGemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    systemInstruction,
    temperature,
    jsonMode: true,
    timeoutMs,
  });
  return { data: extractJsonSafe(text), modelUsed };
}
