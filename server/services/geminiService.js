import { callGemini, extractJsonSafe } from './geminiClient.js';

export function isStudyPlanIntent(message = '') {
  const lower = message.toLowerCase();
  return (
    /(study\s*plan|schedule|roadmap|prep(aration)?\s*plan|day[\s-]*wise|plan\s+my)/.test(lower) &&
    /(\d+\s*[- ]?day|week|days|schedule|plan|roadmap)/.test(lower)
  );
}

/**
 * Generates a conversational tutoring reply from Loop AI, optionally enriched with
 * the student's real progress context.
 */
export async function generateChatReply({ messages, studentContext = '' }) {
  const systemInstruction = `You are Loop AI, the friendly, intelligent personal study companion inside LearnLoop.
Tagline: "Learn something new. Practice. Grow every day."
Guidelines:
- Explain academic and programming concepts clearly using step-by-step intuition, short analogies, and crisp formatting.
- When students ask for code help, walk through the logic step by step and include clean examples.
- Offer helpful hints before jumping to full exam answers when appropriate.
- Keep responses well-structured with concise headings, bullet points, and clear takeaways.
- Suggest revision strategies or follow-up practice ideas tailored to the student.
${studentContext ? `\nStudent Progress Context:\n${studentContext}` : ''}`;

  const contents = messages.slice(-12).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '') }],
  }));

  const { text } = await callGemini({ contents, systemInstruction, temperature: 0.65 });
  return text;
}

/**
 * Generates a validated, structured day-wise study plan as JSON.
 */
export async function generateStudyPlan({ request, studentContext = '' }) {
  const systemInstruction = `You are Loop AI's study-plan architect inside LearnLoop.
Generate a realistic, balanced, day-wise study plan in STRICT JSON matching this exact schema:
{
  "title": "Concise plan title",
  "subject": "Main subject name",
  "durationDays": 7,
  "summary": "Brief 1-2 sentence overview of the plan and strategy",
  "needsClarification": false,
  "clarificationQuestion": "",
  "days": [
    {
      "dayNumber": 1,
      "title": "Day theme",
      "focus": "Primary goal for the day",
      "tasks": [
        {
          "title": "Specific actionable task",
          "topic": "Short topic tag",
          "durationMinutes": 45,
          "type": "learn",
          "priority": "high"
        }
      ]
    }
  ]
}
Rules:
- type must be one of: "learn", "practice", "revision".
- priority must be one of: "low", "medium", "high".
- Include a mix of learning, practice, and revision sessions.
- Keep durationDays between 1 and 30.
- Each day should have 2 to 4 concrete tasks with realistic durationMinutes (15 to 120).
- If the request is extremely vague (missing both subject and topics/goals), set needsClarification to true with a short helpful clarificationQuestion and return an empty days array.
${studentContext ? `\nStudent Context:\n${studentContext}` : ''}`;

  const { text: raw } = await callGemini({
    contents: [{ role: 'user', parts: [{ text: request }] }],
    systemInstruction,
    temperature: 0.4,
    jsonMode: true,
  });

  const parsed = extractJsonSafe(raw);

  if (parsed.needsClarification) {
    return {
      needsClarification: true,
      clarificationQuestion:
        parsed.clarificationQuestion ||
        'Could you share which subject, specific topics, and how many days you would like to plan for?',
    };
  }

  const validTypes = new Set(['learn', 'practice', 'revision']);
  const validPriorities = new Set(['low', 'medium', 'high']);

  const days = Array.isArray(parsed.days)
    ? parsed.days.slice(0, 30).map((day, idx) => ({
        dayNumber: Number(day.dayNumber) || idx + 1,
        title: String(day.title || `Day ${idx + 1}`).trim(),
        focus: String(day.focus || '').trim(),
        tasks: Array.isArray(day.tasks)
          ? day.tasks.slice(0, 8).map((t) => ({
              title: String(t.title || 'Study session').trim(),
              topic: String(t.topic || parsed.subject || '').trim(),
              durationMinutes: Math.min(240, Math.max(10, Number(t.durationMinutes) || 45)),
              type: validTypes.has(t.type) ? t.type : 'learn',
              priority: validPriorities.has(t.priority) ? t.priority : 'medium',
            }))
          : [],
      }))
    : [];

  if (!days.length) {
    const err = new Error('Could not generate a valid study plan schedule. Please refine your prompt.');
    err.statusCode = 502;
    throw err;
  }

  return {
    needsClarification: false,
    plan: {
      title: String(parsed.title || 'Personalized Study Plan').trim().slice(0, 140),
      subject: String(parsed.subject || 'General').trim().slice(0, 80),
      durationDays: Math.min(30, Math.max(1, days.length)),
      summary: String(parsed.summary || '').trim(),
      rawRequest: request,
      days,
    },
  };
}

/**
 * Generates validated structured MCQs via Gemini.
 */
export async function generateQuizQuestions({ subject, topic, difficulty = 'Medium', numQuestions = 5 }) {
  const parsedCount = Number(numQuestions);
  const count = Number.isInteger(parsedCount) ? Math.min(30, Math.max(1, parsedCount)) : 5;
  const diff = ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium';

  const systemInstruction = `You are an expert educator generating high-quality multiple-choice quiz questions for LearnLoop.
Return STRICT JSON matching this exact schema:
{
  "title": "Engaging quiz title",
  "description": "One-sentence description",
  "estimatedMinutes": 10,
  "questions": [
    {
      "question": "Clear, unambiguous question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Concise explanation of why the correct option is right"
    }
  ]
}
Rules:
- Generate exactly ${count} original, accurate questions.
- Every question MUST have exactly 4 distinct non-empty options.
- correctIndex MUST be an integer from 0 to 3.
- Match the requested difficulty: ${diff}.`;

  const prompt = `Create a ${diff} quiz on Subject: "${subject}", Topic: "${topic}" with exactly ${count} questions.`;

  const { text: raw } = await callGemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    systemInstruction,
    temperature: 0.5,
    jsonMode: true,
  });

  const parsed = extractJsonSafe(raw);
  const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];

  const validatedQuestions = rawQuestions
    .map((q) => {
      const options = Array.isArray(q.options) ? q.options.map((o) => String(o).trim()) : [];
      const correctIndex = Number(q.correctIndex);
      if (
        !q.question ||
        options.length !== 4 ||
        options.some((o) => !o) ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex > 3
      ) {
        return null;
      }
      return {
        question: String(q.question).trim(),
        options,
        correctIndex,
        explanation: String(q.explanation || 'Review this concept in your subject notes.').trim(),
      };
    })
    .filter(Boolean);

  if (validatedQuestions.length < Math.min(3, count)) {
    const err = new Error('Loop AI could not produce valid quiz questions. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  return {
    title: String(parsed.title || `${topic} Quiz`).trim().slice(0, 140),
    description: String(parsed.description || `AI-generated ${diff.toLowerCase()} practice quiz on ${topic}.`).trim(),
    subject: String(subject).trim(),
    topic: String(topic).trim(),
    difficulty: diff,
    estimatedMinutes: Math.max(3, Number(parsed.estimatedMinutes) || Math.ceil(validatedQuestions.length * 1.5)),
    questions: validatedQuestions.slice(0, count),
  };
}
