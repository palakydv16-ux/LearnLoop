import { Quiz } from '../models/Quiz.js';
import { QuizResult } from '../models/QuizResult.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateQuizQuestions } from '../services/geminiService.js';
import { recordLearningActivity } from '../services/streakService.js';
import { evaluateUserAchievements } from '../services/achievementService.js';

function sanitizeQuizForAttempt(quizDoc) {
  const obj = typeof quizDoc.toObject === 'function' ? quizDoc.toObject() : quizDoc;
  return {
    _id: obj._id,
    title: obj.title,
    description: obj.description,
    subject: obj.subject,
    topic: obj.topic,
    difficulty: obj.difficulty,
    estimatedMinutes: obj.estimatedMinutes,
    source: obj.source,
    isPrivate: obj.isPrivate,
    createdBy: obj.createdBy,
    questionCount: obj.questions.length,
    questions: obj.questions.map((q) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
    })),
    createdAt: obj.createdAt,
  };
}

function validateQuestionsArray(rawQuestions) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length < 1) {
    return { error: 'Please include at least one question.' };
  }
  const cleaned = [];
  for (let i = 0; i < rawQuestions.length; i += 1) {
    const q = rawQuestions[i];
    const questionText = String(q.question || '').trim();
    const options = Array.isArray(q.options) ? q.options.map((o) => String(o || '').trim()) : [];
    const correctIndex = Number(q.correctIndex);

    if (!questionText) {
      return { error: `Question ${i + 1} text is required.` };
    }
    if (options.length !== 4 || options.some((o) => !o)) {
      return { error: `Question ${i + 1} must have exactly 4 non-empty options.` };
    }
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
      return { error: `Question ${i + 1} must specify a valid correct option (0–3).` };
    }
    cleaned.push({
      question: questionText,
      options,
      correctIndex,
      explanation: String(q.explanation || '').trim(),
    });
  }
  return { questions: cleaned };
}

export const listQuizzes = asyncHandler(async (req, res) => {
  const { source, subject, difficulty, search } = req.query;
  const userId = req.user._id;

  const accessFilter = {
    $or: [{ isPrivate: false, source: 'library' }, { createdBy: userId }],
  };

  const andClauses = [accessFilter];

  if (source && ['library', 'ai', 'custom'].includes(source)) {
    andClauses.push({ source });
  }
  if (subject && subject !== 'All') {
    andClauses.push({ subject });
  }
  if (difficulty && ['Easy', 'Medium', 'Hard'].includes(difficulty)) {
    andClauses.push({ difficulty });
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    andClauses.push({ $or: [{ title: regex }, { topic: regex }, { subject: regex }] });
  }

  const quizzes = await Quiz.find({ $and: andClauses })
    .select('-questions.correctIndex -questions.explanation')
    .sort({ createdAt: -1 })
    .lean();

  const summaries = quizzes.map((q) => ({
    _id: q._id,
    title: q.title,
    description: q.description,
    subject: q.subject,
    topic: q.topic,
    difficulty: q.difficulty,
    estimatedMinutes: q.estimatedMinutes,
    source: q.source,
    isPrivate: q.isPrivate,
    isOwner: q.createdBy ? String(q.createdBy) === String(userId) : false,
    questionCount: q.questions?.length || 0,
    createdAt: q.createdAt,
  }));

  res.json({ success: true, data: { quizzes: summaries } });
});

export const getQuizForAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).lean();
  if (!quiz) {
    return res.status(404).json({ success: false, message: 'Quiz not found.' });
  }

  const isPublicLibrary = quiz.source === 'library' && !quiz.isPrivate;
  const isOwner = quiz.createdBy && String(quiz.createdBy) === String(req.user._id);
  if (!isPublicLibrary && !isOwner) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to access this private quiz.',
    });
  }

  // Strictly strip correct answers and explanations before submission
  res.json({ success: true, data: { quiz: sanitizeQuizForAttempt(quiz) } });
});

export const getQuizForEdit = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.user._id }).lean();
  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found or you do not have permission to edit it.',
    });
  }
  res.json({ success: true, data: { quiz } });
});

export const createQuiz = asyncHandler(async (req, res) => {
  const title = String(req.body.title || '').trim();
  const subject = String(req.body.subject || '').trim();
  const topic = String(req.body.topic || '').trim();
  const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)
    ? req.body.difficulty
    : 'Medium';
  const source = req.body.source === 'ai' ? 'ai' : 'custom';

  if (!title || !subject || !topic) {
    return res.status(400).json({
      success: false,
      message: 'Title, subject, and topic are required.',
    });
  }

  const { questions, error } = validateQuestionsArray(req.body.questions);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  const quiz = await Quiz.create({
    title,
    description: String(req.body.description || '').trim(),
    subject,
    topic,
    difficulty,
    estimatedMinutes: Math.max(2, Number(req.body.estimatedMinutes) || Math.ceil(questions.length * 1.5)),
    source,
    isPrivate: true, // AI and student-created quizzes are private by default
    createdBy: req.user._id,
    questions,
  });

  res.status(201).json({
    success: true,
    message: source === 'ai' ? 'AI quiz saved to your private library!' : 'Quiz created successfully!',
    data: { quiz: sanitizeQuizForAttempt(quiz) },
  });
});

export const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found or you do not have permission to edit it.',
    });
  }

  if (typeof req.body.title === 'string' && req.body.title.trim()) {
    quiz.title = req.body.title.trim();
  }
  if (typeof req.body.description === 'string') {
    quiz.description = req.body.description.trim();
  }
  if (typeof req.body.subject === 'string' && req.body.subject.trim()) {
    quiz.subject = req.body.subject.trim();
  }
  if (typeof req.body.topic === 'string' && req.body.topic.trim()) {
    quiz.topic = req.body.topic.trim();
  }
  if (['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)) {
    quiz.difficulty = req.body.difficulty;
  }
  if (req.body.estimatedMinutes) {
    quiz.estimatedMinutes = Math.max(1, Number(req.body.estimatedMinutes));
  }
  if (req.body.questions) {
    const { questions, error } = validateQuestionsArray(req.body.questions);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }
    quiz.questions = questions;
  }

  await quiz.save();
  res.json({
    success: true,
    message: 'Quiz updated successfully.',
    data: { quiz: sanitizeQuizForAttempt(quiz) },
  });
});

export const deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found or you do not have permission to delete it.',
    });
  }
  res.json({ success: true, message: 'Quiz deleted.' });
});

export const generateAIQuiz = asyncHandler(async (req, res) => {
  const subject = String(req.body.subject || '').trim();
  const topic = String(req.body.topic || '').trim();
  const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)
    ? req.body.difficulty
    : 'Medium';
  const rawCount = Number(req.body.numQuestions);
  const numQuestions = Number.isInteger(rawCount) ? Math.min(30, Math.max(1, rawCount)) : 5;

  if (!subject || !topic) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both a subject and a topic.',
    });
  }

  const generated = await generateQuizQuestions({
    subject,
    topic,
    difficulty,
    numQuestions,
  });

  res.json({
    success: true,
    message: `Generated ${generated.questions.length} questions! Preview and save when ready.`,
    data: { preview: { ...generated, source: 'ai', isPrivate: true } },
  });
});

export const submitQuizAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).lean();
  if (!quiz) {
    return res.status(404).json({ success: false, message: 'Quiz not found.' });
  }

  const isPublicLibrary = quiz.source === 'library' && !quiz.isPrivate;
  const isOwner = quiz.createdBy && String(quiz.createdBy) === String(req.user._id);
  if (!isPublicLibrary && !isOwner) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to submit this quiz.',
    });
  }

  const submittedMap = new Map();
  if (Array.isArray(req.body.answers)) {
    for (const ans of req.body.answers) {
      if (ans?.questionId !== undefined) {
        submittedMap.set(String(ans.questionId), Number(ans.selectedIndex));
      }
    }
  }

  let score = 0;
  const gradedAnswers = quiz.questions.map((q) => {
    const rawSelection = submittedMap.has(String(q._id))
      ? submittedMap.get(String(q._id))
      : -1;
    const selectedIndex =
      Number.isInteger(rawSelection) && rawSelection >= 0 && rawSelection <= 3
        ? rawSelection
        : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q._id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const durationSeconds = Math.max(0, Math.min(14400, Number(req.body.durationSeconds) || 0));

  const result = await QuizResult.create({
    user: req.user._id,
    quiz: quiz._id,
    quizTitle: quiz.title,
    subject: quiz.subject,
    topic: quiz.topic,
    difficulty: quiz.difficulty,
    answers: gradedAnswers,
    score,
    totalQuestions,
    percentage,
    durationSeconds,
    completedAt: new Date(),
  });

  const streak = await recordLearningActivity({
    userId: req.user._id,
    type: 'quiz_submitted',
    label: `Scored ${percentage}% on "${quiz.title}"`,
    refId: result._id,
    metadata: { quizId: quiz._id, subject: quiz.subject, percentage },
  });

  const newlyUnlocked = await evaluateUserAchievements(req.user._id);

  res.status(201).json({
    success: true,
    message: `Quiz submitted! You scored ${score}/${totalQuestions} (${percentage}%).`,
    data: {
      resultId: result._id,
      score,
      totalQuestions,
      percentage,
      streak,
      newlyUnlocked,
    },
  });
});

export const getQuizHistory = asyncHandler(async (req, res) => {
  const results = await QuizResult.find({ user: req.user._id })
    .sort({ completedAt: -1 })
    .lean();

  res.json({ success: true, data: { history: results } });
});

export const getQuizResultDetail = asyncHandler(async (req, res) => {
  const result = await QuizResult.findOne({
    _id: req.params.resultId,
    user: req.user._id,
  }).lean();

  if (!result) {
    return res.status(404).json({ success: false, message: 'Quiz result not found.' });
  }

  const quiz = await Quiz.findById(result.quiz).lean();
  const questionMap = new Map((quiz?.questions || []).map((q) => [String(q._id), q]));

  const review = result.answers.map((ans, index) => {
    const q = questionMap.get(String(ans.questionId));
    return {
      number: index + 1,
      question: q?.question || 'Question no longer available',
      options: q?.options || [],
      selectedIndex: ans.selectedIndex,
      correctIndex: ans.correctIndex,
      isCorrect: ans.isCorrect,
      explanation: q?.explanation || '',
    };
  });

  res.json({
    success: true,
    data: {
      result: {
        ...result,
        review,
      },
    },
  });
});
