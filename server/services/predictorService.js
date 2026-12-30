import PDFDocument from 'pdfkit';
import { PDFParse } from 'pdf-parse';
import { callGeminiJson } from './geminiClient.js';

const MIN_READABLE_CHARS = 30;
const MAX_PROMPT_CONTEXT_CHARS = 18000;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'are', 'was', 'were', 'from', 'have',
  'has', 'had', 'not', 'but', 'what', 'all', 'can', 'when', 'your', 'which', 'their',
  'there', 'will', 'each', 'about', 'how', 'into', 'than', 'them', 'then', 'only',
  'other', 'also', 'more', 'some', 'such', 'using', 'used', 'between', 'where', 'must',
  'may', 'one', 'two', 'three', 'page', 'unit', 'chapter', 'section', 'marks', 'time',
  'hours', 'note', 'notes', 'explain', 'define', 'describe', 'write', 'discuss',
  'compare', 'question', 'questions', 'answer', 'answers', 'paper', 'exam', 'university',
  'semester', 'course', 'code', 'max', 'part', 'attempt', 'any', 'following',
]);

/**
 * Heuristically identifies document type from filename and extracted text signals.
 */
export function detectDocumentType(filename = '', text = '') {
  const lowerName = filename.toLowerCase();
  const sample = text.slice(0, 4000).toLowerCase();

  if (/(pyq|previous|question[\s_-]*paper|past[\s_-]*paper|end[\s_-]*sem|mid[\s_-]*sem|20\d{2})/.test(lowerName)) {
    return 'pyq';
  }
  if (/syllabus|curriculum|course[\s_-]*outline/.test(lowerName)) {
    return 'syllabus';
  }
  if (/textbook|book|edition|chapter/.test(lowerName)) {
    return 'textbook';
  }
  if (/note|lecture|handout|slides/.test(lowerName)) {
    return 'notes';
  }

  // Content signals
  const pyqSignals = (sample.match(/\b(attempt any|max\.?\s*marks|time:\s*\d|q\.?\s*1|section\s+[a-c])\b/g) || []).length;
  if (pyqSignals >= 2) return 'pyq';
  if (/(course objectives|course outcomes|unit[\s-]*i+|syllabus|credits)/.test(sample)) {
    return 'syllabus';
  }
  if (text.length > 35000) return 'textbook';
  return 'notes';
}

/**
 * Extracts clean tokens for rule-based frequency & similarity analysis.
 */
export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
}

export function extractKeyTerms(fullText = '', limit = 18) {
  const counts = new Map();
  for (const tok of tokenize(fullText)) {
    counts.set(tok, (counts.get(tok) || 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([term]) => term);
}

/**
 * Extracts question-like candidate lines from PYQ pages for verifiable repetition checks.
 */
export function extractPyqCandidates(pages = []) {
  const candidates = [];
  for (const p of pages) {
    const lines = String(p.text || '')
      .split(/\n+/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 18 && l.length <= 280);

    for (const line of lines) {
      if (
        /^(\(?q\.?\s*\d+|\d+[.)]|[a-e][.)])\s+/i.test(line) ||
        /\?\s*$/.test(line) ||
        /^(define|explain|describe|compare|differentiate|write|discuss|derive|state|prove|illustrate)\b/i.test(line)
      ) {
        candidates.push({
          pageNumber: p.pageNumber,
          text: line.replace(/^(\(?q\.?\s*\d+[.):\-]?|\d+[.)]|[a-e][.)])\s*/i, '').trim(),
        });
      }
    }
  }
  return candidates.slice(0, 180);
}

/**
 * Extracts multi-page text with preserved page numbers using pdf-parse v2.
 * Gracefully handles scanned, empty, corrupt, or password-protected PDFs.
 */
export async function extractDocumentFromPdfBuffer(buffer, originalName = '') {
  if (!buffer || buffer.length < 16) {
    return {
      ok: false,
      pageCount: 0,
      wordCount: 0,
      charCount: 0,
      pages: [],
      keyTerms: [],
      pyqCandidates: [],
      docType: detectDocumentType(originalName, ''),
      reason: 'Uploaded PDF file is empty or incomplete.',
    };
  }

  let parser = null;
  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();

    const rawPages = Array.isArray(result?.pages) ? result.pages : [];
    const pages = rawPages
      .map((pg, idx) => ({
        pageNumber: Number(pg.num) || idx + 1,
        text: String(pg.text || '')
          .replace(/\r\n/g, '\n')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{3,}/g, '\n\n')
          .trim(),
      }))
      .filter((pg) => pg.text.length > 0);

    const combined = pages.length
      ? pages.map((p) => p.text).join('\n\n')
      : String(result?.text || '')
          .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '\n')
          .trim();

    if (pages.length === 0 && combined.length >= MIN_READABLE_CHARS) {
      pages.push({ pageNumber: 1, text: combined });
    }

    const pageCount = Number(result?.total) || pages.length || 0;
    const charCount = combined.replace(/\s+/g, ' ').trim().length;
    const wordCount = combined ? combined.split(/\s+/).filter(Boolean).length : 0;
    const docType = detectDocumentType(originalName, combined);

    if (charCount < MIN_READABLE_CHARS) {
      return {
        ok: false,
        pageCount,
        wordCount,
        charCount,
        pages: [],
        keyTerms: [],
        pyqCandidates: [],
        docType,
        reason:
          'Readable text could not be extracted from this PDF. It appears to be a scanned/image-only or blank document, and OCR is not available on this server. Please upload a searchable/typed PDF.',
      };
    }

    return {
      ok: true,
      pageCount,
      wordCount,
      charCount,
      pages,
      keyTerms: extractKeyTerms(combined, 18),
      pyqCandidates: docType === 'pyq' ? extractPyqCandidates(pages) : [],
      docType,
      reason: '',
    };
  } catch (err) {
    const msg = String(err?.message || '');
    let reason = 'Unable to parse PDF file. It may be corrupted or unsupported.';
    if (/password/i.test(msg)) {
      reason = 'This PDF is password-protected. Please unlock it before uploading.';
    } else if (/invalid pdf/i.test(msg)) {
      reason = 'Invalid or corrupted PDF structure. Please export a fresh PDF and try again.';
    }
    return {
      ok: false,
      pageCount: 0,
      wordCount: 0,
      charCount: 0,
      pages: [],
      keyTerms: [],
      pyqCandidates: [],
      docType: detectDocumentType(originalName, ''),
      reason,
    };
  } finally {
    if (parser && typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
}

/**
 * Computes rule-based topic/term frequency across uploaded documents and selects
 * the highest-relevance page chunks without blindly sending entire massive PDFs.
 */
export function buildEvidenceContext(documents = [], topic = '') {
  const topicTokens = tokenize(topic);
  const allTopicsMode = !topic || /^all/i.test(topic.trim()) || topicTokens.length === 0;

  const termDocCount = new Map();
  const termTotalFreq = new Map();
  const syllabusTerms = new Set();
  const pyqDocs = documents.filter((d) => d.docType === 'pyq');
  const syllabusDocs = documents.filter((d) => d.docType === 'syllabus');

  const scoredChunks = [];

  for (const doc of documents) {
    const seenInDoc = new Set();
    for (const pg of doc.pages || []) {
      const tokens = tokenize(pg.text);
      for (const tok of tokens) {
        termTotalFreq.set(tok, (termTotalFreq.get(tok) || 0) + 1);
        seenInDoc.add(tok);
        if (doc.docType === 'syllabus') syllabusTerms.add(tok);
      }

      // Score page relevance for targeted context selection
      let relevance = 0;
      if (!allTopicsMode) {
        const lower = pg.text.toLowerCase();
        for (const t of topicTokens) {
          if (lower.includes(t)) relevance += 4;
        }
      } else {
        relevance = 2;
      }
      if (doc.docType === 'pyq') relevance += 3;
      if (doc.docType === 'syllabus') relevance += 2;
      if (pg.text.length > 180) relevance += 1;

      scoredChunks.push({
        docId: String(doc._id),
        docName: doc.originalName,
        docType: doc.docType,
        pageNumber: pg.pageNumber,
        text: pg.text.slice(0, 1400),
        relevance,
      });
    }
    for (const tok of seenInDoc) {
      termDocCount.set(tok, (termDocCount.get(tok) || 0) + 1);
    }
  }

  // Sort chunks by relevance while keeping diversity across documents
  scoredChunks.sort((a, b) => b.relevance - a.relevance);

  const selected = [];
  let usedChars = 0;
  for (const ch of scoredChunks) {
    if (usedChars + ch.text.length + 120 > MAX_PROMPT_CONTEXT_CHARS) break;
    selected.push(ch);
    usedChars += ch.text.length + 120;
  }

  // High-signal recurring terms across multiple docs
  const topTerms = Array.from(termTotalFreq.entries())
    .sort((a, b) => (termDocCount.get(b[0]) || 0) * 5 + b[1] - ((termDocCount.get(a[0]) || 0) * 5 + a[1]))
    .slice(0, 20)
    .map(([term, freq]) => ({
      term,
      freq,
      docCount: termDocCount.get(term) || 1,
      inSyllabus: syllabusTerms.has(term),
    }));

  return {
    selectedChunks: selected,
    topTerms,
    hasPyqDocs: pyqDocs.length > 0,
    hasSyllabusDocs: syllabusDocs.length > 0,
    pyqDocs,
    syllabusTerms,
    termDocCount,
    totalDocs: documents.length,
  };
}

/**
 * Computes verifiable token-overlap similarity against uploaded PYQ candidate lines.
 * Never invents repetition counts when PYQ documents are absent.
 */
function verifyPyqMatch(questionText, pyqDocs = []) {
  if (!pyqDocs.length) {
    return {
      appearedInPyq: false,
      pyqRepetitionCount: null,
      pyqEvidenceNote: 'Previous-year frequency analysis unavailable (no PYQ PDF uploaded).',
      matchedDoc: null,
      matchedPage: null,
    };
  }

  const qTokens = new Set(tokenize(questionText));
  if (qTokens.size === 0) {
    return {
      appearedInPyq: false,
      pyqRepetitionCount: 0,
      pyqEvidenceNote: 'Not matched in uploaded PYQ papers.',
      matchedDoc: null,
      matchedPage: null,
    };
  }

  const matchedDocs = new Set();
  let matchCount = 0;
  let firstDoc = null;
  let firstPage = null;

  for (const doc of pyqDocs) {
    for (const cand of doc.pyqCandidates || []) {
      const cTokens = tokenize(cand.text);
      if (cTokens.length < 2) continue;
      let overlap = 0;
      for (const t of cTokens) {
        if (qTokens.has(t)) overlap += 1;
      }
      const ratio = overlap / Math.min(qTokens.size, cTokens.length);
      if (overlap >= 2 && ratio >= 0.5) {
        matchCount += 1;
        matchedDocs.add(doc.originalName);
        if (!firstDoc) {
          firstDoc = doc.originalName;
          firstPage = cand.pageNumber;
        }
        break; // count at most once per PYQ document for clean honesty
      }
    }
  }

  if (matchCount > 0) {
    return {
      appearedInPyq: true,
      pyqRepetitionCount: matchCount,
      pyqEvidenceNote: `Similar question found in ${matchCount} uploaded PYQ document${matchCount > 1 ? 's' : ''} (${Array.from(matchedDocs).join(', ')}).`,
      matchedDoc: firstDoc,
      matchedPage: firstPage,
    };
  }

  return {
    appearedInPyq: false,
    pyqRepetitionCount: 0,
    pyqEvidenceNote: 'No close match verified in uploaded PYQ papers.',
    matchedDoc: null,
    matchedPage: null,
  };
}

function answerGuidelineForMarks(marks) {
  switch (Number(marks)) {
    case 1:
      return 'Precise 1-2 sentence definition or direct answer.';
    case 2:
      return 'Concise definition with 2-3 essential key points.';
    case 3:
      return 'Short structured explanation with relevant points/example.';
    case 5:
      return 'Structured answer with clear headings, explanation, and example where relevant.';
    case 7:
      return 'Detailed explanation with structured headings, algorithm/text-diagram representation if applicable, and examples.';
    case 10:
      return 'Comprehensive university-exam-style answer with Introduction, clear Headings, in-depth technical explanation, examples/algorithm/ASCII diagram where relevant, and Conclusion.';
    default:
      return 'Structured technical answer proportional to marks.';
  }
}

async function callGeminiBatch({ systemInstruction, prompt, timeoutMs = 55000 }) {
  const { data } = await callGeminiJson({
    systemInstruction,
    prompt,
    temperature: 0.35,
    timeoutMs,
  });
  return data;
}

/**
 * Generates evidence-grounded university exam questions in safe batches,
 * then cross-verifies PYQ repetition and source references with local rules.
 */
export async function generatePredictedQuestionSet({
  documents,
  subject,
  topic = 'All Available Topics',
  marks = 5,
  questionCount = 10,
  difficulty = 'Mixed',
  importanceFilter = 'All',
}) {
  const safeMarks = [1, 2, 3, 5, 7, 10].includes(Number(marks)) ? Number(marks) : 5;
  const safeCount = [10, 20, 30, 50].includes(Number(questionCount)) ? Number(questionCount) : 10;
  const evidence = buildEvidenceContext(documents, topic);

  if (!evidence.selectedChunks.length) {
    const err = new Error('Selected documents contain no readable text to analyze.');
    err.statusCode = 400;
    throw err;
  }

  const contextBlock = evidence.selectedChunks
    .map((c) => `[SOURCE: "${c.docName}" | TYPE: ${c.docType} | PAGE: ${c.pageNumber}]\n${c.text}`)
    .join('\n\n---\n\n');

  const recurringSummary = evidence.topTerms
    .slice(0, 12)
    .map((t) => `${t.term} (freq:${t.freq}, docs:${t.docCount}${t.inSyllabus ? ', syllabus' : ''})`)
    .join(', ');

  // Generate in batches of up to 10 questions so long answers never truncate
  const batchSize = safeMarks >= 7 ? 5 : 10;
  const collected = [];
  const seenPrompts = new Set();

  let remaining = safeCount;
  let batchIdx = 0;

  while (remaining > 0 && batchIdx < 10) {
    const take = Math.min(batchSize, remaining);
    batchIdx += 1;

    const existingList = collected.map((q) => `- ${q.question}`).slice(-25).join('\n');

    const systemInstruction = `You are a university examination paper analyst for LearnLoop.
Generate EXACTLY ${take} unique, exam-oriented ${safeMarks}-mark questions grounded strictly in the provided SOURCE excerpts.
Return STRICT JSON matching this exact schema:
{
  "questions": [
    {
      "question": "Clear university exam question",
      "questionType": "definition|conceptual|comparison|short_descriptive|long_descriptive|technical|algorithm|numerical",
      "difficulty": "Easy|Medium|Hard",
      "supportingTopic": "Short specific topic name",
      "sourceDocument": "EXACT filename copied from a [SOURCE: ...] header above, or empty string if unclear",
      "sourcePage": 1,
      "reason": "Evidence-based explanation referencing recurring concepts or syllabus coverage from the excerpts (do NOT claim guaranteed exam probability)",
      "suggestedAnswer": "Well-formatted answer proportional to ${safeMarks} marks: ${answerGuidelineForMarks(safeMarks)}",
      "missingInfoNote": "Empty string if excerpts cover the answer adequately, otherwise briefly note what the uploaded notes omit"
    }
  ]
}
Strict accuracy rules:
- Use ONLY exact filenames from the provided [SOURCE: "..."] headers; do NOT invent filenames or page numbers.
- Do NOT claim a question appeared in past papers unless the excerpt is literally TYPE: pyq.
- If the excerpts do not contain enough detail for a complete answer, explicitly mention that in missingInfoNote instead of inventing unsupported facts.
- Match requested difficulty: ${difficulty}.
- Do NOT repeat any previously generated question.`;

    const prompt = `Subject: ${subject}
Topic focus: ${topic || 'All Available Topics'}
Marks per question: ${safeMarks}
Difficulty: ${difficulty}
Importance focus: ${importanceFilter}
Rule-based recurring terms across uploaded docs: ${recurringSummary || 'Limited'}
${existingList ? `\nAlready generated (DO NOT repeat):\n${existingList}\n` : ''}
SOURCE EXCERPTS:
${contextBlock}`;

    const parsed = await callGeminiBatch({ systemInstruction, prompt });
    const rawItems = Array.isArray(parsed.questions) ? parsed.questions : [];
    if (!rawItems.length) break;

    const validTypes = new Set([
      'definition', 'conceptual', 'comparison', 'short_descriptive',
      'long_descriptive', 'technical', 'algorithm', 'numerical',
    ]);
    const validDiffs = new Set(['Easy', 'Medium', 'Hard']);
    const allowedDocs = new Set(documents.map((d) => d.originalName));

    for (const item of rawItems) {
      const qText = String(item.question || '').trim();
      const norm = qText.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!qText || norm.length < 8 || seenPrompts.has(norm)) continue;
      seenPrompts.add(norm);

      // Verify exact source document & page against real uploaded docs
      const claimedDoc = allowedDocs.has(item.sourceDocument) ? item.sourceDocument : '';
      let verifiedPage = null;
      if (claimedDoc && Number.isInteger(Number(item.sourcePage)) && Number(item.sourcePage) > 0) {
        const docObj = documents.find((d) => d.originalName === claimedDoc);
        if (docObj && Number(item.sourcePage) <= (docObj.pageCount || 1)) {
          verifiedPage = Number(item.sourcePage);
        }
      }

      // Run transparent rule-based PYQ & importance classification
      const pyq = verifyPyqMatch(qText, evidence.pyqDocs);
      const qTokens = tokenize(qText + ' ' + (item.supportingTopic || ''));
      const inSyllabus = qTokens.some((t) => evidence.syllabusTerms.has(t));
      const maxDocSpread = Math.max(0, ...qTokens.map((t) => evidence.termDocCount.get(t) || 0));

      let importance = 'Low';
      let evidenceStrength = 'Limited';
      const reasons = [];

      if (pyq.appearedInPyq) {
        importance = 'High';
        evidenceStrength = 'Strong';
        reasons.push(`Verified match in ${pyq.pyqRepetitionCount} uploaded PYQ document(s).`);
      } else if (inSyllabus && maxDocSpread >= 2) {
        importance = 'High';
        evidenceStrength = 'Moderate';
        reasons.push('Covered in uploaded syllabus and recurs across multiple documents.');
      } else if (inSyllabus || maxDocSpread >= 2) {
        importance = 'Moderate';
        evidenceStrength = 'Moderate';
        reasons.push(inSyllabus ? 'Explicitly covered in uploaded syllabus.' : 'Supporting concept recurs across multiple uploaded documents.');
      } else {
        reasons.push('Derived from uploaded study material with limited cross-document repetition evidence.');
      }

      if (item.reason) reasons.push(String(item.reason).trim());

      collected.push({
        question: qText,
        marks: safeMarks,
        questionType: validTypes.has(item.questionType) ? item.questionType : 'conceptual',
        difficulty: validDiffs.has(item.difficulty) ? item.difficulty : 'Medium',
        importance,
        evidenceStrength,
        reason: reasons.join(' '),
        supportingTopic: String(item.supportingTopic || topic || subject).trim(),
        sourceDocument: pyq.matchedDoc || claimedDoc,
        sourcePage: pyq.matchedPage || verifiedPage,
        appearedInPyq: pyq.appearedInPyq,
        pyqRepetitionCount: pyq.pyqRepetitionCount,
        pyqEvidenceNote: pyq.pyqEvidenceNote,
        suggestedAnswer: String(item.suggestedAnswer || '').trim(),
        missingInfoNote: String(item.missingInfoNote || '').trim(),
        bookmarked: false,
        isCompleted: false,
      });

      remaining -= 1;
      if (remaining <= 0) break;
    }
  }

  // Honest importance filter note (never fabricates items if filtered count is smaller)
  const filtered =
    importanceFilter && importanceFilter !== 'All'
      ? collected.filter((q) => q.importance === importanceFilter)
      : collected;

  const finalQuestions = filtered.length > 0 ? filtered : collected;
  const analysisNotes = [];
  if (!evidence.hasPyqDocs) {
    analysisNotes.push('No previous-year question papers (PYQs) were uploaded, so PYQ frequency analysis is unavailable.');
  }
  if (!evidence.hasSyllabusDocs) {
    analysisNotes.push('No syllabus PDF was uploaded, so syllabus-coverage weighting was skipped.');
  }
  if (importanceFilter !== 'All' && filtered.length === 0) {
    analysisNotes.push(
      `No generated questions met "${importanceFilter}" evidence criteria; showing all ${collected.length} questions transparently.`
    );
  }

  return {
    questions: finalQuestions,
    hasPyqDocs: evidence.hasPyqDocs,
    hasSyllabusDocs: evidence.hasSyllabusDocs,
    analysisNotes,
  };
}

/**
 * Generates a university-examination-style downloadable PDF for PredictedQuestionSet.
 * Supports mode: "questions_only" | "with_answers" with page numbers & LearnLoop branding.
 */
export function streamPredictorPdfExport({ questionSet, mode = 'with_answers', studentName, res }) {
  const includeAnswers = mode !== 'questions_only';
  const doc = new PDFDocument({ margin: 48, size: 'A4', bufferPages: true });

  const safeSlug = String(questionSet.subject || 'exam-predictor')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 42);
  const suffix = includeAnswers ? 'questions-and-answers' : 'questions-only';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="learnloop-${safeSlug}-${suffix}.pdf"`);
  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 84).fill('#24143D');
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(19).text('LearnLoop', 48, 24);
  doc
    .fillColor('#D6BFFF')
    .font('Helvetica')
    .fontSize(9.5)
    .text(
      `Exam Question Predictor — ${includeAnswers ? 'Questions & Suggested Answers' : 'Question Paper (Questions Only)'}`,
      48,
      50
    );

  doc.y = 104;
  doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(15).text(questionSet.title);
  doc.moveDown(0.25);
  doc
    .fillColor('#5A467A')
    .font('Helvetica')
    .fontSize(9.5)
    .text(
      `Subject: ${questionSet.subject}  |  Topic: ${questionSet.topic || 'All Topics'}  |  Marks/Q: ${questionSet.config?.marks || '-'}  |  Total Questions: ${questionSet.questions?.length || 0}`
    );
  doc.text(`Prepared for: ${studentName || 'Student'}  |  Generated: ${new Date(questionSet.createdAt || Date.now()).toLocaleDateString()}`);

  doc.moveDown(0.45);
  doc.roundedRect(48, doc.y, doc.page.width - 96, 36, 6).fillAndStroke('#F5F1FA', '#E2D4F6');
  doc
    .fillColor('#382451')
    .font('Helvetica-Oblique')
    .fontSize(8)
    .text(
      questionSet.disclaimer ||
        'Importance estimates reflect evidence from uploaded documents only and do not guarantee actual exam questions.',
      58,
      doc.y + 10,
      { width: doc.page.width - 116 }
    );
  doc.moveDown(1.8);

  // Questions List
  (questionSet.questions || []).forEach((q, idx) => {
    if (doc.y > doc.page.height - 150) doc.addPage();

    doc
      .strokeColor('#EAE1F7')
      .moveTo(48, doc.y)
      .lineTo(doc.page.width - 48, doc.y)
      .stroke();
    doc.moveDown(0.4);

    doc
      .fillColor('#24143D')
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(`Q${idx + 1}. ${q.question}`, { width: doc.page.width - 160 });

    doc
      .fillColor('#6941A5')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text(
        `[${q.marks} Marks]  ·  Importance: ${q.importance}  ·  Difficulty: ${q.difficulty}  ·  Evidence: ${q.evidenceStrength}`
      );

    if (q.sourceDocument || q.pyqEvidenceNote) {
      const srcLine = q.sourceDocument
        ? `Source: ${q.sourceDocument}${q.sourcePage ? ` (p. ${q.sourcePage})` : ''}`
        : 'Source: Uploaded study material';
      doc
        .fillColor('#5A467A')
        .font('Helvetica')
        .fontSize(8)
        .text(`${srcLine}${q.appearedInPyq ? `  |  Verified PYQ matches: ${q.pyqRepetitionCount}` : ''}`);
    }

    if (includeAnswers && q.suggestedAnswer) {
      doc.moveDown(0.25);
      doc.fillColor('#382451').font('Helvetica-Bold').fontSize(9).text('Suggested Answer:');
      doc
        .fillColor('#24143D')
        .font('Helvetica')
        .fontSize(9)
        .text(q.suggestedAnswer, { lineGap: 2 });
    }

    if (includeAnswers && q.missingInfoNote) {
      doc.moveDown(0.15);
      doc
        .fillColor('#92400E')
        .font('Helvetica-Oblique')
        .fontSize(8)
        .text(`Note (Source Gap): ${q.missingInfoNote}`);
    }

    doc.moveDown(0.6);
  });

  // Add real page numbers on every page without triggering blank overflow pages
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i += 1) {
    doc.switchToPage(i);
    const oldBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc
      .fillColor('#5A467A')
      .font('Helvetica')
      .fontSize(8)
      .text(
        `LearnLoop Exam Question Predictor  ·  Page ${i + 1} of ${range.count}`,
        48,
        doc.page.height - 30,
        { align: 'center', width: doc.page.width - 96, lineBreak: false }
      );
    doc.page.margins.bottom = oldBottom;
  }

  doc.end();
}
