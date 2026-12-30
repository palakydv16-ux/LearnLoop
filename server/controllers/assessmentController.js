import { Assessment } from '../models/Assessment.js';
import { AssessmentSubmission } from '../models/AssessmentSubmission.js';
import { QuizResult } from '../models/QuizResult.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  evaluateDescriptiveAnswers,
  generateCodingQuestions,
  generateDescriptiveQuestions,
  reviewCodingSubmissions,
} from '../services/assessmentAiService.js';
import {
  extractTextFromPdf,
  generateEvaluationPdfStream,
  mapPdfTextToQuestions,
} from '../services/pdfService.js';
import { recordLearningActivity } from '../services/streakService.js';
import { evaluateUserAchievements } from '../services/achievementService.js';

function sanitizeAssessmentForStudent(doc) {
  const a = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    _id: a._id,
    title: a.title,
    description: a.description,
    type: a.type,
    subject: a.subject,
    topic: a.topic,
    difficulty: a.difficulty,
    language: a.language,
    durationMinutes: a.durationMinutes,
    maxMarks: a.maxMarks,
    source: a.source,
    createdAt: a.createdAt,
    descriptiveQuestions: (a.descriptiveQuestions || []).map((q) => ({
      _id: q._id,
      prompt: q.prompt,
      marks: q.marks,
      category: q.category,
      expectedGuidance: q.expectedGuidance,
    })),
    codingQuestions: (a.codingQuestions || []).map((q) => ({
      _id: q._id,
      title: q.title,
      problemStatement: q.problemStatement,
      inputFormat: q.inputFormat,
      outputFormat: q.outputFormat,
      constraints: q.constraints,
      sampleTestCases: q.sampleTestCases,
      starterCode: q.starterCode,
      marks: q.marks,
    })),
  };
}

export const listAssessments = asyncHandler(async (req, res) => {
  const filter = {
    $or: [{ isPrivate: false, source: 'library' }, { createdBy: req.user._id }],
  };
  if (req.query.type && ['descriptive', 'coding'].includes(req.query.type)) {
    filter.type = req.query.type;
  }

  const docs = await Assessment.find(filter)
    .select('-descriptiveQuestions.rubricPoints -descriptiveQuestions.modelAnswer -codingQuestions.referenceApproach -codingQuestions.edgeCases')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: { assessments: docs.map(sanitizeAssessmentForStudent) },
  });
});

export const getAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id).lean();
  if (!assessment) {
    return res.status(404).json({ success: false, message: 'Assessment not found.' });
  }
  const isPublic = assessment.source === 'library' && !assessment.isPrivate;
  const isOwner = assessment.createdBy && String(assessment.createdBy) === String(req.user._id);
  if (!isPublic && !isOwner) {
    return res.status(403).json({ success: false, message: 'Access denied to this assessment.' });
  }

  res.json({ success: true, data: { assessment: sanitizeAssessmentForStudent(assessment) } });
});

export const createDescriptiveAssessment = asyncHandler(async (req, res) => {
  const subject = String(req.body.subject || '').trim();
  const topic = String(req.body.topic || '').trim();
  const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)
    ? req.body.difficulty
    : 'Medium';
  const marksPerQuestion = [2, 5, 7, 10].includes(Number(req.body.marksPerQuestion))
    ? Number(req.body.marksPerQuestion)
    : 5;
  const count = Math.min(8, Math.max(1, Number(req.body.count) || 3));

  if (!subject || !topic) {
    return res.status(400).json({ success: false, message: 'Subject and topic are required.' });
  }

  const generated = await generateDescriptiveQuestions({
    subject,
    topic,
    difficulty,
    marksPerQuestion,
    count,
  });

  const assessment = await Assessment.create({
    title: generated.title,
    description: generated.description,
    type: 'descriptive',
    subject,
    topic,
    difficulty,
    durationMinutes: Number(req.body.durationMinutes) || generated.durationMinutes,
    maxMarks: generated.maxMarks,
    source: 'ai',
    isPrivate: true,
    createdBy: req.user._id,
    descriptiveQuestions: generated.questions,
  });

  res.status(201).json({
    success: true,
    message: 'Descriptive assessment created with rubric stored securely on server.',
    data: { assessment: sanitizeAssessmentForStudent(assessment) },
  });
});

export const submitDescriptiveRichText = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id);
  if (!assessment || assessment.type !== 'descriptive') {
    return res.status(404).json({ success: false, message: 'Descriptive assessment not found.' });
  }
  const isOwner = assessment.createdBy && String(assessment.createdBy) === String(req.user._id);
  const isPublic = assessment.source === 'library' && !assessment.isPrivate;
  if (!isOwner && !isPublic) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  const answersByQuestionId = new Map();
  if (Array.isArray(req.body.answers)) {
    for (const a of req.body.answers) {
      // Strip HTML tags safely to keep plain readable text for AI evaluation
      const plain = String(a.text || a.html || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      answersByQuestionId.set(String(a.questionId), plain);
    }
  }

  const graded = await evaluateDescriptiveAnswers({
    questions: assessment.descriptiveQuestions,
    answersByQuestionId,
  });

  const submission = await AssessmentSubmission.create({
    user: req.user._id,
    assessment: assessment._id,
    assessmentTitle: assessment.title,
    type: 'descriptive',
    subject: assessment.subject,
    topic: assessment.topic,
    difficulty: assessment.difficulty,
    submissionMethod: 'rich_text',
    evaluationMode: 'ai_rubric',
    status: 'evaluated',
    totalMarks: graded.totalMarks,
    maxMarks: graded.maxMarks,
    percentage: graded.percentage,
    overallFeedback: graded.overallFeedback,
    durationSeconds: Math.max(0, Number(req.body.durationSeconds) || 0),
    evaluations: graded.evaluations,
    completedAt: new Date(),
  });

  await recordLearningActivity({
    userId: req.user._id,
    type: 'quiz_submitted',
    label: `Completed descriptive assessment "${assessment.title}" (${graded.percentage}%)`,
    refId: submission._id,
    metadata: { assessmentType: 'descriptive', subject: assessment.subject, percentage: graded.percentage },
  });
  const newlyUnlocked = await evaluateUserAchievements(req.user._id);

  res.status(201).json({
    success: true,
    message: `Evaluated: ${graded.totalMarks}/${graded.maxMarks} marks (${graded.percentage}%).`,
    data: { submission, newlyUnlocked },
  });
});

export const submitDescriptivePdf = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    return res.status(400).json({ success: false, message: 'Please upload a valid PDF answer sheet.' });
  }

  const assessment = await Assessment.findById(req.params.id);
  if (!assessment || assessment.type !== 'descriptive') {
    return res.status(404).json({ success: false, message: 'Descriptive assessment not found.' });
  }
  const isOwner = assessment.createdBy && String(assessment.createdBy) === String(req.user._id);
  const isPublic = assessment.source === 'library' && !assessment.isPrivate;
  if (!isOwner && !isPublic) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  const extracted = await extractTextFromPdf(req.file.buffer);
  const pdfMetadata = {
    originalName: req.file.originalname,
    sizeBytes: req.file.size,
    pageCount: extracted.pageCount,
    extractedCharCount: extracted.extractedCharCount,
  };

  if (!extracted.ok) {
    // Honestly refuse to fabricate marks for scanned/unreadable PDFs
    return res.status(422).json({
      success: false,
      code: 'PDF_UNREADABLE',
      message: extracted.reason,
      data: { pdfMetadata },
    });
  }

  const mapped = mapPdfTextToQuestions(extracted.rawText || extracted.text, assessment.descriptiveQuestions);
  const answersByQuestionId = new Map(mapped.map((m) => [m.questionId, m.text]));
  const matchedCount = mapped.filter((m) => m.text.length > 0).length;

  if (matchedCount === 0) {
    return res.status(422).json({
      success: false,
      code: 'PDF_QUESTIONS_UNMATCHED',
      message:
        'Readable text was extracted from your PDF, but answers could not be matched to question numbers. Please label each answer clearly (e.g., "Q1:", "Q2:", or "Answer 1") and re-upload.',
      data: { pdfMetadata },
    });
  }

  const graded = await evaluateDescriptiveAnswers({
    questions: assessment.descriptiveQuestions,
    answersByQuestionId,
  });

  const submission = await AssessmentSubmission.create({
    user: req.user._id,
    assessment: assessment._id,
    assessmentTitle: assessment.title,
    type: 'descriptive',
    subject: assessment.subject,
    topic: assessment.topic,
    difficulty: assessment.difficulty,
    submissionMethod: 'pdf_upload',
    pdfMetadata,
    evaluationMode: 'ai_rubric',
    status: 'evaluated',
    totalMarks: graded.totalMarks,
    maxMarks: graded.maxMarks,
    percentage: graded.percentage,
    overallFeedback: graded.overallFeedback,
    durationSeconds: Math.max(0, Number(req.body.durationSeconds) || 0),
    evaluations: graded.evaluations,
    completedAt: new Date(),
  });

  await recordLearningActivity({
    userId: req.user._id,
    type: 'quiz_submitted',
    label: `Submitted PDF descriptive assessment "${assessment.title}" (${graded.percentage}%)`,
    refId: submission._id,
    metadata: { assessmentType: 'descriptive', submissionMethod: 'pdf_upload', percentage: graded.percentage },
  });
  const newlyUnlocked = await evaluateUserAchievements(req.user._id);

  res.status(201).json({
    success: true,
    message: `PDF extracted (${extracted.pageCount} pages) and evaluated: ${graded.totalMarks}/${graded.maxMarks} marks.`,
    data: { submission, newlyUnlocked },
  });
});

export const createCodingAssessment = asyncHandler(async (req, res) => {
  const language = ['cpp', 'python', 'java', 'javascript'].includes(req.body.language)
    ? req.body.language
    : 'python';
  const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)
    ? req.body.difficulty
    : 'Medium';
  const topic = String(req.body.topic || '').trim();
  const subject = String(req.body.subject || 'Data Structures & Algorithms').trim();
  const count = Math.min(5, Math.max(1, Number(req.body.count) || 2));

  if (!topic) {
    return res.status(400).json({ success: false, message: 'Topic is required.' });
  }

  const generated = await generateCodingQuestions({
    subject,
    topic,
    difficulty,
    language,
    count,
  });

  const assessment = await Assessment.create({
    title: generated.title,
    description: generated.description,
    type: 'coding',
    subject,
    topic,
    difficulty,
    language,
    durationMinutes: Number(req.body.durationMinutes) || generated.durationMinutes,
    maxMarks: generated.maxMarks,
    source: 'ai',
    isPrivate: true,
    createdBy: req.user._id,
    codingQuestions: generated.questions,
  });

  res.status(201).json({
    success: true,
    message: 'Coding assessment generated.',
    data: { assessment: sanitizeAssessmentForStudent(assessment) },
  });
});

export const submitCodingAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id);
  if (!assessment || assessment.type !== 'coding') {
    return res.status(404).json({ success: false, message: 'Coding assessment not found.' });
  }
  const isOwner = assessment.createdBy && String(assessment.createdBy) === String(req.user._id);
  const isPublic = assessment.source === 'library' && !assessment.isPrivate;
  if (!isOwner && !isPublic) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  const language = ['cpp', 'python', 'java', 'javascript'].includes(req.body.language)
    ? req.body.language
    : assessment.language || 'python';

  const codeByQuestionId = new Map();
  if (Array.isArray(req.body.submissions)) {
    for (const s of req.body.submissions) {
      codeByQuestionId.set(String(s.questionId), String(s.code || ''));
    }
  }

  const hasCode = Array.from(codeByQuestionId.values()).some((c) => c.trim().length > 0);
  if (!hasCode) {
    return res.status(400).json({ success: false, message: 'Please write code for at least one problem before submitting.' });
  }

  const reviewed = await reviewCodingSubmissions({
    questions: assessment.codingQuestions,
    codeByQuestionId,
    language,
  });

  const submission = await AssessmentSubmission.create({
    user: req.user._id,
    assessment: assessment._id,
    assessmentTitle: assessment.title,
    type: 'coding',
    subject: assessment.subject,
    topic: assessment.topic,
    difficulty: assessment.difficulty,
    language,
    submissionMethod: 'code_editor',
    evaluationMode: 'ai_code_review', // Honestly labelled static AI code review
    status: 'evaluated',
    totalMarks: reviewed.totalMarks,
    maxMarks: reviewed.maxMarks,
    percentage: reviewed.percentage,
    overallFeedback: reviewed.overallFeedback,
    durationSeconds: Math.max(0, Number(req.body.durationSeconds) || 0),
    evaluations: reviewed.evaluations,
    completedAt: new Date(),
  });

  await recordLearningActivity({
    userId: req.user._id,
    type: 'quiz_submitted',
    label: `Completed coding AI review "${assessment.title}" (${reviewed.percentage}%)`,
    refId: submission._id,
    metadata: { assessmentType: 'coding', language, percentage: reviewed.percentage },
  });
  const newlyUnlocked = await evaluateUserAchievements(req.user._id);

  res.status(201).json({
    success: true,
    message: `AI Code Review complete: ${reviewed.totalMarks}/${reviewed.maxMarks} marks (no sandbox execution).`,
    data: { submission, newlyUnlocked },
  });
});

export const getUnifiedHistory = asyncHandler(async (req, res) => {
  const [mcqResults, assessmentSubs] = await Promise.all([
    QuizResult.find({ user: req.user._id }).sort({ completedAt: -1 }).lean(),
    AssessmentSubmission.find({ user: req.user._id }).sort({ completedAt: -1 }).lean(),
  ]);

  const normalizedMcq = mcqResults.map((r) => ({
    _id: r._id,
    kind: 'mcq',
    title: r.quizTitle,
    subject: r.subject,
    topic: r.topic || 'General',
    type: 'MCQ Practice',
    difficulty: r.difficulty || 'Medium',
    marksObtained: r.score,
    maxMarks: r.totalQuestions,
    percentage: r.percentage,
    evaluationMode: 'auto_graded',
    feedbackSummary: `Scored ${r.score}/${r.totalQuestions} (${r.percentage}%) via secure server-side grading.`,
    completedAt: r.completedAt,
    reportUrl: null,
  }));

  const normalizedAssessments = assessmentSubs.map((s) => ({
    _id: s._id,
    kind: s.type,
    title: s.assessmentTitle,
    subject: s.subject,
    topic: s.topic,
    type: s.type === 'coding' ? `Coding (${String(s.language || '').toUpperCase()})` : 'Descriptive',
    difficulty: s.difficulty,
    marksObtained: s.totalMarks,
    maxMarks: s.maxMarks,
    percentage: s.percentage,
    evaluationMode: s.evaluationMode,
    submissionMethod: s.submissionMethod,
    status: s.status,
    feedbackSummary: s.overallFeedback || 'Evaluation saved.',
    completedAt: s.completedAt,
    reportUrl: `/assessments/submissions/${s._id}/report`,
  }));

  const combined = [...normalizedMcq, ...normalizedAssessments].sort(
    (a, b) => new Date(b.completedAt) - new Date(a.completedAt)
  );

  res.json({ success: true, data: { history: combined } });
});

export const getSubmissionDetail = asyncHandler(async (req, res) => {
  const submission = await AssessmentSubmission.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).lean();

  if (!submission) {
    return res.status(404).json({ success: false, message: 'Submission report not found.' });
  }
  res.json({ success: true, data: { submission } });
});

export const downloadSubmissionPdfReport = asyncHandler(async (req, res) => {
  const submission = await AssessmentSubmission.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).lean();

  if (!submission) {
    return res.status(404).json({ success: false, message: 'Submission report not found.' });
  }

  generateEvaluationPdfStream({
    submission,
    studentName: req.user.name,
    res,
  });
});
