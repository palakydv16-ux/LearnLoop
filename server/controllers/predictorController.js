import { PredictorDocument } from '../models/PredictorDocument.js';
import { PredictedQuestionSet } from '../models/PredictedQuestionSet.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  extractDocumentFromPdfBuffer,
  generatePredictedQuestionSet,
  streamPredictorPdfExport,
} from '../services/predictorService.js';

function summarizeDoc(doc) {
  return {
    _id: doc._id,
    originalName: doc.originalName,
    sizeBytes: doc.sizeBytes,
    subject: doc.subject,
    docType: doc.docType,
    pageCount: doc.pageCount,
    wordCount: doc.wordCount,
    charCount: doc.charCount,
    extractedStatus: doc.extractedStatus,
    unreadableReason: doc.unreadableReason,
    keyTerms: doc.keyTerms || [],
    pyqQuestionCount: doc.pyqCandidates?.length || 0,
    createdAt: doc.createdAt,
  };
}

export const listDocuments = asyncHandler(async (req, res) => {
  const docs = await PredictorDocument.find({ user: req.user._id })
    .select('-pages -pyqCandidates')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: {
      documents: docs.map((d) => ({
        ...d,
        pyqQuestionCount: undefined,
      })),
    },
  });
});

export const uploadDocuments = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({
      success: false,
      message: 'Please select at least one PDF document to upload.',
    });
  }

  const subject = String(req.body.subject || 'General').trim() || 'General';
  const requestedType = ['syllabus', 'notes', 'textbook', 'pyq', 'other'].includes(req.body.docType)
    ? req.body.docType
    : null;

  const results = [];
  for (const file of files) {
    const extracted = await extractDocumentFromPdfBuffer(file.buffer, file.originalname);
    const saved = await PredictorDocument.create({
      user: req.user._id,
      originalName: file.originalname,
      sizeBytes: file.size,
      subject,
      docType: requestedType || extracted.docType,
      pageCount: extracted.pageCount,
      wordCount: extracted.wordCount,
      charCount: extracted.charCount,
      extractedStatus: extracted.ok ? 'ready' : 'unreadable',
      unreadableReason: extracted.reason,
      pages: extracted.pages,
      keyTerms: extracted.keyTerms,
      pyqCandidates: extracted.pyqCandidates,
      extractedAt: new Date(),
    });
    results.push(summarizeDoc(saved));
  }

  const readyCount = results.filter((r) => r.extractedStatus === 'ready').length;
  const unreadableCount = results.length - readyCount;

  res.status(201).json({
    success: true,
    message:
      unreadableCount > 0
        ? `Processed ${results.length} PDF(s): ${readyCount} ready, ${unreadableCount} unreadable (see status notes).`
        : `Successfully extracted text from ${readyCount} PDF document(s).`,
    data: { documents: results },
  });
});

export const updateDocument = asyncHandler(async (req, res) => {
  const doc = await PredictorDocument.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }
  if (typeof req.body.subject === 'string' && req.body.subject.trim()) {
    doc.subject = req.body.subject.trim().slice(0, 100);
  }
  if (['syllabus', 'notes', 'textbook', 'pyq', 'other'].includes(req.body.docType)) {
    doc.docType = req.body.docType;
  }
  await doc.save();

  res.json({
    success: true,
    message: 'Document details updated.',
    data: { document: summarizeDoc(doc) },
  });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await PredictorDocument.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!doc) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }
  res.json({ success: true, message: 'Document removed.' });
});

export const generateQuestions = asyncHandler(async (req, res) => {
  const subject = String(req.body.subject || '').trim();
  const topic = String(req.body.topic || 'All Available Topics').trim() || 'All Available Topics';
  const marks = [1, 2, 3, 5, 7, 10].includes(Number(req.body.marks)) ? Number(req.body.marks) : 5;
  const questionCount = [10, 20, 30, 50].includes(Number(req.body.questionCount))
    ? Number(req.body.questionCount)
    : 10;
  const difficulty = ['Easy', 'Medium', 'Hard', 'Mixed'].includes(req.body.difficulty)
    ? req.body.difficulty
    : 'Mixed';
  const importanceFilter = ['High', 'Moderate', 'Low', 'All'].includes(req.body.importance)
    ? req.body.importance
    : 'All';
  const documentIds = Array.isArray(req.body.documentIds) ? req.body.documentIds : [];

  if (!subject) {
    return res.status(400).json({ success: false, message: 'Please select or enter a subject.' });
  }

  const docFilter = { user: req.user._id, extractedStatus: 'ready' };
  if (documentIds.length > 0) {
    docFilter._id = { $in: documentIds };
  }

  const documents = await PredictorDocument.find(docFilter).lean();
  if (!documents.length) {
    return res.status(400).json({
      success: false,
      message: 'Please upload at least one readable PDF document before generating predicted questions.',
    });
  }

  const generated = await generatePredictedQuestionSet({
    documents,
    subject,
    topic,
    marks,
    questionCount,
    difficulty,
    importanceFilter,
  });

  const savedSet = await PredictedQuestionSet.create({
    user: req.user._id,
    title: `${subject}: ${topic === 'All Available Topics' ? 'Predicted Question Bank' : topic} (${marks}M)`,
    subject,
    topic,
    config: { marks, questionCount, difficulty, importanceFilter },
    sourceDocuments: documents.map((d) => ({
      documentId: d._id,
      name: d.originalName,
      docType: d.docType,
      pageCount: d.pageCount,
    })),
    hasPyqDocs: generated.hasPyqDocs,
    hasSyllabusDocs: generated.hasSyllabusDocs,
    analysisNotes: generated.analysisNotes,
    questions: generated.questions,
  });

  res.status(201).json({
    success: true,
    message: `Generated ${savedSet.questions.length} evidence-based questions.`,
    data: { questionSet: savedSet },
  });
});

export const listQuestionSets = asyncHandler(async (req, res) => {
  const sets = await PredictedQuestionSet.find({ user: req.user._id })
    .select('title subject topic config hasPyqDocs hasSyllabusDocs createdAt questions')
    .sort({ createdAt: -1 })
    .lean();

  const summaries = sets.map((s) => ({
    _id: s._id,
    title: s.title,
    subject: s.subject,
    topic: s.topic,
    config: s.config,
    hasPyqDocs: s.hasPyqDocs,
    hasSyllabusDocs: s.hasSyllabusDocs,
    questionCount: s.questions?.length || 0,
    bookmarkedCount: (s.questions || []).filter((q) => q.bookmarked).length,
    completedCount: (s.questions || []).filter((q) => q.isCompleted).length,
    createdAt: s.createdAt,
  }));

  res.json({ success: true, data: { sets: summaries } });
});

export const getQuestionSet = asyncHandler(async (req, res) => {
  const set = await PredictedQuestionSet.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).lean();

  if (!set) {
    return res.status(404).json({ success: false, message: 'Question bank not found.' });
  }
  res.json({ success: true, data: { questionSet: set } });
});

export const deleteQuestionSet = asyncHandler(async (req, res) => {
  const deleted = await PredictedQuestionSet.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Question bank not found.' });
  }
  res.json({ success: true, message: 'Question bank deleted.' });
});

export const updatePredictedQuestion = asyncHandler(async (req, res) => {
  const set = await PredictedQuestionSet.findOne({
    _id: req.params.setId,
    user: req.user._id,
  });
  if (!set) {
    return res.status(404).json({ success: false, message: 'Question bank not found.' });
  }

  const question = set.questions.id(req.params.questionId);
  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found.' });
  }

  if (typeof req.body.question === 'string' && req.body.question.trim()) {
    question.question = req.body.question.trim();
    question.editedAt = new Date();
  }
  if (typeof req.body.suggestedAnswer === 'string') {
    question.suggestedAnswer = req.body.suggestedAnswer.trim();
    question.editedAt = new Date();
  }
  if (typeof req.body.bookmarked === 'boolean') {
    question.bookmarked = req.body.bookmarked;
  }
  if (typeof req.body.isCompleted === 'boolean') {
    question.isCompleted = req.body.isCompleted;
  }

  await set.save();
  res.json({
    success: true,
    message: 'Question updated.',
    data: { question },
  });
});

export const exportQuestionSetPdf = asyncHandler(async (req, res) => {
  const set = await PredictedQuestionSet.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).lean();

  if (!set) {
    return res.status(404).json({ success: false, message: 'Question bank not found.' });
  }

  const mode = req.query.mode === 'questions_only' ? 'questions_only' : 'with_answers';
  streamPredictorPdfExport({
    questionSet: set,
    mode,
    studentName: req.user.name,
    res,
  });
});
