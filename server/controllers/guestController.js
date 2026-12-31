import { isGeminiConfigured } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { SAMPLE_QUIZZES } from '../utils/seedData.js';
import {
  generateChatReply,
  generateQuizQuestions,
  generateStudyPlan,
  isStudyPlanIntent,
} from '../services/geminiService.js';

function getGuestLibraryQuizzes() {
  return SAMPLE_QUIZZES.map((quiz, idx) => ({
    _id: `guest-lib-${idx + 1}`,
    title: quiz.title,
    description: quiz.description,
    subject: quiz.subject,
    topic: quiz.topic,
    difficulty: quiz.difficulty,
    estimatedMinutes: quiz.estimatedMinutes,
    source: 'library',
    isPrivate: false,
    isOwner: false,
    questionCount: quiz.questions.length,
    questions: quiz.questions.map((q, qIdx) => ({
      _id: `guest-lib-${idx + 1}-q-${qIdx + 1}`,
      question: q.question,
      options: q.options,
    })),
  }));
}

export const getGuestStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      guestMode: true,
      configured: isGeminiConfigured(),
      message: isGeminiConfigured()
        ? 'Guest Demo Mode online — Loop AI is powered live via the backend.'
        : 'Guest Demo Mode active — Loop AI requires GEMINI_API_KEY on the server.',
    },
  });
});

export const getGuestQuizzes = asyncHandler(async (_req, res) => {
  const quizzes = getGuestLibraryQuizzes().map(({ questions, ...summary }) => summary);
  res.json({ success: true, data: { quizzes } });
});

export const getGuestQuizById = asyncHandler(async (req, res) => {
  const found = getGuestLibraryQuizzes().find((q) => q._id === req.params.id);
  if (!found) {
    return res.status(404).json({ success: false, message: 'Demo library quiz not found.' });
  }
  // Never expose correctIndex or explanation pre-submission
  res.json({ success: true, data: { quiz: found } });
});

export const gradeGuestLibraryQuiz = asyncHandler(async (req, res) => {
  const match = /^guest-lib-(\d+)$/.exec(String(req.params.id || ''));
  const idx = match ? Number(match[1]) - 1 : -1;
  const quiz = SAMPLE_QUIZZES[idx];

  if (!quiz) {
    return res.status(404).json({ success: false, message: 'Demo library quiz not found.' });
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
  const review = quiz.questions.map((q, qIdx) => {
    const questionId = `guest-lib-${idx + 1}-q-${qIdx + 1}`;
    const raw = submittedMap.has(questionId) ? submittedMap.get(questionId) : -1;
    const selectedIndex = Number.isInteger(raw) && raw >= 0 && raw <= 3 ? raw : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      number: qIdx + 1,
      questionId,
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const durationSeconds = Math.max(0, Math.min(14400, Number(req.body.durationSeconds) || 0));

  res.json({
    success: true,
    message: `Quiz graded! You scored ${score}/${totalQuestions} (${percentage}%).`,
    data: {
      quizId: req.params.id,
      quizTitle: quiz.title,
      subject: quiz.subject,
      topic: quiz.topic,
      difficulty: quiz.difficulty,
      score,
      totalQuestions,
      percentage,
      durationSeconds,
      review,
    },
  });
});

export const guestAiChat = asyncHandler(async (req, res) => {
  const message = String(req.body.message || '').trim();
  if (!message) {
    return res.status(400).json({ success: false, message: 'Please type a message first.' });
  }
  if (message.length > 1500) {
    return res.status(400).json({
      success: false,
      message: 'Guest demo messages are limited to 1,500 characters.',
    });
  }

  const rawHistory = Array.isArray(req.body.history) ? req.body.history.slice(-8) : [];
  const safeHistory = rawHistory
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));

  safeHistory.push({ role: 'user', content: message });

  const studentContext = typeof req.body.studentContext === 'string'
    ? req.body.studentContext.slice(0, 500)
    : 'Guest Demo Student (temporary session)';

  const forcePlanMode = Boolean(req.body.planMode);
  const shouldGeneratePlan = forcePlanMode || isStudyPlanIntent(message);

  let assistantContent = '';
  let planData = null;

  if (shouldGeneratePlan) {
    const planOutcome = await generateStudyPlan({ request: message, studentContext });
    if (planOutcome.needsClarification) {
      assistantContent = planOutcome.clarificationQuestion;
    } else {
      planData = planOutcome.plan;
      assistantContent = `I created a **${planData.durationDays}-day study plan** for **${planData.subject}**: "${planData.title}".\n\n${planData.summary}\n\nClick **Save Study Plan** below to add these tasks straight into your Guest Demo Learning Goals.`;
    }
  } else {
    assistantContent = await generateChatReply({ messages: safeHistory, studentContext });
  }

  res.json({
    success: true,
    data: {
      assistantMessage: {
        role: 'assistant',
        content: assistantContent,
        planData,
        createdAt: new Date().toISOString(),
      },
    },
  });
});

export const guestGenerateStudyPlan = asyncHandler(async (req, res) => {
  const request = String(req.body.request || '').trim();
  if (!request) {
    return res.status(400).json({
      success: false,
      message: 'Please describe the study plan you want Loop AI to create.',
    });
  }
  const outcome = await generateStudyPlan({
    request: request.slice(0, 1000),
    studentContext: 'Guest Demo Student (temporary session)',
  });
  res.json({ success: true, data: outcome });
});

export const guestGenerateQuiz = asyncHandler(async (req, res) => {
  const subject = String(req.body.subject || '').trim();
  const topic = String(req.body.topic || '').trim();
  const difficulty = ['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)
    ? req.body.difficulty
    : 'Medium';
  const rawCount = Number(req.body.numQuestions);
  // Cap guest AI quiz size slightly to protect server AI quota
  const numQuestions = Number.isInteger(rawCount) ? Math.min(10, Math.max(1, rawCount)) : 5;

  if (!subject || !topic) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both a subject and a topic.',
    });
  }

  const generated = await generateQuizQuestions({
    subject: subject.slice(0, 80),
    topic: topic.slice(0, 120),
    difficulty,
    numQuestions,
  });

  res.json({
    success: true,
    message: `Generated ${generated.questions.length} demo questions! Preview and save to your session.`,
    data: { preview: { ...generated, source: 'ai', isPrivate: true } },
  });
});
