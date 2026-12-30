import { callGeminiJson as sharedCallGeminiJson } from './geminiClient.js';

async function callGeminiJson({ prompt, systemInstruction, temperature = 0.35, timeoutMs = 55000 }) {
  const { data } = await sharedCallGeminiJson({ prompt, systemInstruction, temperature, timeoutMs });
  return data;
}

function normalizeAnswerText(val) {
  if (!val) return '';
  if (typeof val === 'string') return val.trim();
  if (Array.isArray(val)) return val.map((item) => `- ${normalizeAnswerText(item)}`).join('\n').trim();
  if (typeof val === 'object') {
    return Object.entries(val)
      .map(([k, v]) => `**${k}:** ${normalizeAnswerText(v)}`)
      .join('\n')
      .trim();
  }
  return String(val).trim();
}

export async function generateDescriptiveQuestions({
  subject,
  topic,
  difficulty = 'Medium',
  marksPerQuestion = 5,
  count = 3,
}) {
  const validMarks = [2, 5, 7, 10].includes(Number(marksPerQuestion)) ? Number(marksPerQuestion) : 5;
  const safeCount = Math.min(8, Math.max(1, Number(count) || 3));

  const systemInstruction = `You are a university professor creating rigorous descriptive exam questions and marking rubrics.
Return STRICT JSON:
{
  "title": "Descriptive assessment title",
  "description": "One-sentence scope summary",
  "questions": [
    {
      "prompt": "Clear university-level question suited for ${validMarks} marks",
      "marks": ${validMarks},
      "category": "conceptual|technical|comparison|diagram|algorithm|application",
      "expectedGuidance": "Short 1-sentence scope hint for students (do NOT reveal answer)",
      "rubricPoints": ["Specific marking point with weight", "Another expected point"],
      "modelAnswer": "Well-structured ideal university answer"
    }
  ]
}
Scale depth strictly to ${validMarks} marks:
- 2 marks: crisp definition / key distinction (2 rubric points).
- 5 marks: structured explanation + example/properties (3-4 rubric points).
- 7 marks: in-depth technical analysis / comparison / algorithm steps (4-5 rubric points).
- 10 marks: comprehensive long answer with architecture/diagram description, complexity/tradeoffs, and application (5-6 rubric points).`;

  const parsed = await callGeminiJson({
    systemInstruction,
    prompt: `Generate exactly ${safeCount} ${difficulty}-difficulty descriptive university questions worth ${validMarks} marks each on Subject: "${subject}", Topic: "${topic}".`,
    temperature: 0.45,
  });

  const validCats = new Set(['conceptual', 'technical', 'comparison', 'diagram', 'algorithm', 'application']);
  const questions = (Array.isArray(parsed.questions) ? parsed.questions : [])
    .slice(0, safeCount)
    .map((q) => ({
      prompt: String(q.prompt || '').trim(),
      marks: validMarks,
      category: validCats.has(q.category) ? q.category : 'conceptual',
      expectedGuidance: String(q.expectedGuidance || '').trim(),
      rubricPoints: Array.isArray(q.rubricPoints) ? q.rubricPoints.map((p) => normalizeAnswerText(p)).filter(Boolean) : [],
      modelAnswer: normalizeAnswerText(q.modelAnswer),
    }))
    .filter((q) => q.prompt.length > 0);

  if (!questions.length) {
    const err = new Error('Could not generate valid descriptive questions.');
    err.statusCode = 502;
    throw err;
  }

  return {
    title: String(parsed.title || `${topic} Descriptive Assessment`).trim().slice(0, 160),
    description: String(parsed.description || `${validMarks}-mark university descriptive practice on ${topic}.`).trim(),
    questions,
    durationMinutes: Math.max(10, questions.length * (validMarks <= 2 ? 4 : validMarks <= 5 ? 8 : 12)),
    maxMarks: questions.reduce((sum, q) => sum + q.marks, 0),
  };
}

export async function evaluateDescriptiveAnswers({ questions, answersByQuestionId }) {
  const payload = questions.map((q, idx) => {
    const studentText = String(answersByQuestionId.get(String(q._id)) || '').trim();
    return {
      questionNumber: idx + 1,
      questionId: String(q._id),
      prompt: q.prompt,
      maxMarks: q.marks,
      rubricPoints: q.rubricPoints || [],
      modelAnswer: q.modelAnswer || '',
      studentAnswer: studentText,
    };
  });

  const evaluable = payload.filter((p) => p.studentAnswer.length > 0);
  if (evaluable.length === 0) {
    const err = new Error('No readable answers were provided to evaluate.');
    err.statusCode = 400;
    throw err;
  }

  const systemInstruction = `You are a fair, rigorous university examiner grading descriptive answers strictly against each question's marking rubric and conceptual accuracy (NEVER mere keyword matching).
Return STRICT JSON:
{
  "overallFeedback": "Concise 2-3 sentence overall evaluation summary",
  "results": [
    {
      "questionNumber": 1,
      "marksAwarded": 0,
      "conceptualCorrectness": "Assessment of conceptual understanding",
      "technicalAccuracy": "Assessment of technical rigor and terminology",
      "missingPoints": ["Key rubric point missed"],
      "suggestions": ["Actionable suggestion to improve"],
      "modelAnswer": "Ideal concise answer"
    }
  ]
}
Rules:
- Award marks strictly between 0 and maxMarks (allow half marks like 3.5 only if appropriate).
- If a student answer is blank or completely off-topic, award 0 and clearly explain why.
- Evaluate every question included in the input list.`;

  const parsed = await callGeminiJson({
    systemInstruction,
    prompt: `Grade these descriptive submissions:\n${JSON.stringify(evaluable, null, 2)}`,
    temperature: 0.2,
    timeoutMs: 45000,
  });

  const resultMap = new Map(
    (Array.isArray(parsed.results) ? parsed.results : []).map((r) => [Number(r.questionNumber), r])
  );

  let totalMarks = 0;
  const maxMarks = questions.reduce((sum, q) => sum + q.marks, 0);

  const evaluations = payload.map((item) => {
    if (!item.studentAnswer) {
      return {
        questionId: item.questionId,
        questionNumber: item.questionNumber,
        prompt: item.prompt,
        submittedAnswer: '',
        marksAwarded: 0,
        maxMarks: item.maxMarks,
        evaluated: false,
        unreadableReason: 'No answer provided or extracted for this question.',
        conceptualCorrectness: 'Not evaluated (no content extracted).',
        technicalAccuracy: 'N/A',
        missingPoints: item.rubricPoints,
        suggestions: ['Provide a clear answer referencing core definitions and examples.'],
        modelAnswer: item.modelAnswer,
      };
    }

    const r = resultMap.get(item.questionNumber);
    if (!r) {
      const err = new Error(`AI evaluation omitted Question ${item.questionNumber}. Please retry.`);
      err.statusCode = 502;
      throw err;
    }

    const clamped = Math.max(0, Math.min(item.maxMarks, Math.round(Number(r.marksAwarded || 0) * 2) / 2));
    totalMarks += clamped;

    return {
      questionId: item.questionId,
      questionNumber: item.questionNumber,
      prompt: item.prompt,
      submittedAnswer: item.studentAnswer,
      marksAwarded: clamped,
      maxMarks: item.maxMarks,
      evaluated: true,
      conceptualCorrectness: String(r.conceptualCorrectness || '').trim(),
      technicalAccuracy: String(r.technicalAccuracy || '').trim(),
      missingPoints: Array.isArray(r.missingPoints) ? r.missingPoints.map(String) : [],
      suggestions: Array.isArray(r.suggestions) ? r.suggestions.map(String) : [],
      modelAnswer: String(r.modelAnswer || item.modelAnswer || '').trim(),
    };
  });

  return {
    overallFeedback: String(parsed.overallFeedback || '').trim(),
    totalMarks: Math.round(totalMarks * 2) / 2,
    maxMarks,
    percentage: maxMarks ? Math.round((totalMarks / maxMarks) * 100) : 0,
    evaluations,
  };
}

export async function generateCodingQuestions({
  subject = 'Data Structures & Algorithms',
  topic,
  difficulty = 'Medium',
  language = 'python',
  count = 2,
}) {
  const safeCount = Math.min(5, Math.max(1, Number(count) || 2));
  const systemInstruction = `You are a technical interviewer and CS professor designing coding problems.
Return STRICT JSON:
{
  "title": "Coding assessment title",
  "description": "Concise scope",
  "questions": [
    {
      "title": "Problem title",
      "problemStatement": "Clear detailed specification",
      "inputFormat": "Exact input description",
      "outputFormat": "Exact output description",
      "constraints": ["1 <= n <= 10^5"],
      "sampleTestCases": [
        { "input": "example input", "output": "example output", "explanation": "brief reasoning" }
      ],
      "starterCode": "Minimal valid starter template in ${language}",
      "marks": 10,
      "referenceApproach": "Optimal algorithm summary",
      "expectedComplexity": "O(n) time, O(n) space",
      "edgeCases": ["Empty input", "Single element", "Duplicate values"]
    }
  ]
}`;

  const parsed = await callGeminiJson({
    systemInstruction,
    prompt: `Generate ${safeCount} ${difficulty} coding problem(s) in ${language} on Topic: "${topic}" (Subject: "${subject}"). Include 2 sample test cases each.`,
    temperature: 0.45,
  });

  const questions = (Array.isArray(parsed.questions) ? parsed.questions : [])
    .slice(0, safeCount)
    .map((q) => ({
      title: String(q.title || 'Coding Problem').trim(),
      problemStatement: String(q.problemStatement || '').trim(),
      inputFormat: String(q.inputFormat || '').trim(),
      outputFormat: String(q.outputFormat || '').trim(),
      constraints: Array.isArray(q.constraints) ? q.constraints.map(String) : [],
      sampleTestCases: Array.isArray(q.sampleTestCases) ? q.sampleTestCases : [],
      starterCode: String(q.starterCode || '').trim(),
      marks: Math.max(5, Math.min(30, Number(q.marks) || 10)),
      referenceApproach: String(q.referenceApproach || '').trim(),
      expectedComplexity: String(q.expectedComplexity || '').trim(),
      edgeCases: Array.isArray(q.edgeCases) ? q.edgeCases.map(String) : [],
    }))
    .filter((q) => q.problemStatement.length > 0);

  if (!questions.length) {
    const err = new Error('Could not generate valid coding problems.');
    err.statusCode = 502;
    throw err;
  }

  return {
    title: String(parsed.title || `${topic} Coding Practice`).trim().slice(0, 160),
    description: String(parsed.description || `${difficulty} coding problems in ${language.toUpperCase()}.`).trim(),
    questions,
    durationMinutes: questions.length * 20,
    maxMarks: questions.reduce((sum, q) => sum + q.marks, 0),
  };
}

export async function reviewCodingSubmissions({ questions, codeByQuestionId, language }) {
  const payload = questions.map((q, idx) => ({
    questionNumber: idx + 1,
    questionId: String(q._id),
    title: q.title,
    problemStatement: q.problemStatement,
    constraints: q.constraints,
    sampleTestCases: q.sampleTestCases,
    referenceApproach: q.referenceApproach,
    expectedComplexity: q.expectedComplexity,
    edgeCases: q.edgeCases,
    maxMarks: q.marks,
    language,
    submittedCode: String(codeByQuestionId.get(String(q._id)) || '').trim(),
  }));

  const systemInstruction = `You are a senior software engineer performing a thorough STATIC AI CODE REVIEW (code is NOT executed in a sandbox — NEVER claim runtime test cases were executed or passed).
Return STRICT JSON:
{
  "overallFeedback": "Summary explicitly noting this is AI static code review",
  "results": [
    {
      "questionNumber": 1,
      "marksAwarded": 0,
      "logicCorrectness": "Detailed reasoning on correctness & bugs",
      "timeComplexity": "e.g. O(n log n)",
      "spaceComplexity": "e.g. O(n)",
      "codeQuality": "Readability, naming, structure assessment",
      "edgeCaseAnalysis": ["Specific edge case handled or missed"],
      "suggestions": ["Concrete code improvement"],
      "modelAnswer": "Brief optimal approach outline"
    }
  ]
}
Rule: If submittedCode is empty, award 0 marks.`;

  const parsed = await callGeminiJson({
    systemInstruction,
    prompt: `Review these ${language} solutions:\n${JSON.stringify(payload, null, 2)}`,
    temperature: 0.2,
    timeoutMs: 45000,
  });

  const resultMap = new Map(
    (Array.isArray(parsed.results) ? parsed.results : []).map((r) => [Number(r.questionNumber), r])
  );

  let totalMarks = 0;
  const maxMarks = questions.reduce((sum, q) => sum + q.marks, 0);

  const evaluations = payload.map((item) => {
    if (!item.submittedCode) {
      return {
        questionId: item.questionId,
        questionNumber: item.questionNumber,
        prompt: item.title,
        submittedAnswer: '',
        submittedLanguage: language,
        marksAwarded: 0,
        maxMarks: item.maxMarks,
        evaluated: false,
        unreadableReason: 'No code submitted for this problem.',
        logicCorrectness: 'Not submitted.',
        timeComplexity: 'N/A',
        spaceComplexity: 'N/A',
        codeQuality: 'N/A',
        edgeCaseAnalysis: [],
        suggestions: ['Write and submit your solution for AI code review.'],
        modelAnswer: item.referenceApproach,
      };
    }

    const r = resultMap.get(item.questionNumber);
    if (!r) {
      const err = new Error(`AI code review omitted Question ${item.questionNumber}. Please retry.`);
      err.statusCode = 502;
      throw err;
    }

    const clamped = Math.max(0, Math.min(item.maxMarks, Math.round(Number(r.marksAwarded || 0) * 2) / 2));
    totalMarks += clamped;

    return {
      questionId: item.questionId,
      questionNumber: item.questionNumber,
      prompt: item.title,
      submittedAnswer: item.submittedCode,
      submittedLanguage: language,
      marksAwarded: clamped,
      maxMarks: item.maxMarks,
      evaluated: true,
      logicCorrectness: String(r.logicCorrectness || '').trim(),
      timeComplexity: String(r.timeComplexity || '').trim(),
      spaceComplexity: String(r.spaceComplexity || '').trim(),
      codeQuality: String(r.codeQuality || '').trim(),
      edgeCaseAnalysis: Array.isArray(r.edgeCaseAnalysis) ? r.edgeCaseAnalysis.map(String) : [],
      suggestions: Array.isArray(r.suggestions) ? r.suggestions.map(String) : [],
      modelAnswer: String(r.modelAnswer || item.referenceApproach || '').trim(),
    };
  });

  return {
    overallFeedback: String(parsed.overallFeedback || '').trim(),
    totalMarks: Math.round(totalMarks * 2) / 2,
    maxMarks,
    percentage: maxMarks ? Math.round((totalMarks / maxMarks) * 100) : 0,
    evaluations,
  };
}
