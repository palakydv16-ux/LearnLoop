import { ChatHistory } from '../models/ChatHistory.js';
import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { QuizResult } from '../models/QuizResult.js';
import { isGeminiConfigured } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  generateChatReply,
  generateStudyPlan,
  isStudyPlanIntent,
} from '../services/geminiService.js';

async function buildStudentContext(user) {
  const [subjects, completedTopics, totalTopics, recentQuizzes] = await Promise.all([
    Subject.find({ user: user._id }).select('name').lean(),
    Topic.countDocuments({ user: user._id, isCompleted: true }),
    Topic.countDocuments({ user: user._id }),
    QuizResult.find({ user: user._id }).sort({ completedAt: -1 }).limit(5).lean(),
  ]);

  const subjectNames = subjects.map((s) => s.name).join(', ') || 'None added yet';
  const avgQuiz = recentQuizzes.length
    ? Math.round(recentQuizzes.reduce((acc, r) => acc + r.percentage, 0) / recentQuizzes.length)
    : null;

  return [
    `Student Name: ${user.name}`,
    `Current Streak: ${user.currentStreak || 0} days (Longest: ${user.longestStreak || 0})`,
    `Subjects: ${subjectNames}`,
    `Topics Completed: ${completedTopics}/${totalTopics}`,
    avgQuiz !== null
      ? `Recent Average Quiz Score: ${avgQuiz}% (${recentQuizzes.map((q) => `${q.subject}: ${q.percentage}%`).join(', ')})`
      : 'Quizzes Completed: None yet',
  ].join('\n');
}

export const getAIStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      configured: isGeminiConfigured(),
      message: isGeminiConfigured()
        ? 'Loop AI is online and ready to help.'
        : 'Loop AI requires a valid GEMINI_API_KEY in server/.env to generate live responses.',
    },
  });
});

export const listChats = asyncHandler(async (req, res) => {
  const chats = await ChatHistory.find({ user: req.user._id })
    .select('title updatedAt createdAt messages')
    .sort({ updatedAt: -1 })
    .lean();

  const summaries = chats.map((c) => ({
    _id: c._id,
    title: c.title,
    messageCount: c.messages?.length || 0,
    lastMessage: c.messages?.length ? c.messages[c.messages.length - 1].content.slice(0, 80) : '',
    updatedAt: c.updatedAt,
    createdAt: c.createdAt,
  }));

  res.json({ success: true, data: { chats: summaries } });
});

export const getChat = asyncHandler(async (req, res) => {
  const chat = await ChatHistory.findOne({ _id: req.params.id, user: req.user._id }).lean();
  if (!chat) {
    return res.status(404).json({ success: false, message: 'Chat session not found.' });
  }
  res.json({ success: true, data: { chat } });
});

export const deleteChat = asyncHandler(async (req, res) => {
  const chat = await ChatHistory.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!chat) {
    return res.status(404).json({ success: false, message: 'Chat session not found.' });
  }
  res.json({ success: true, message: 'Chat deleted.' });
});

export const clearChat = asyncHandler(async (req, res) => {
  const chat = await ChatHistory.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) {
    return res.status(404).json({ success: false, message: 'Chat session not found.' });
  }
  chat.messages = [];
  await chat.save();
  res.json({ success: true, message: 'Chat cleared.', data: { chat } });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const content = String(req.body.message || '').trim();
  const chatId = req.body.chatId || null;
  const forcePlanMode = Boolean(req.body.planMode);

  if (!content) {
    return res.status(400).json({ success: false, message: 'Please type a message first.' });
  }

  let chat = null;
  if (chatId) {
    chat = await ChatHistory.findOne({ _id: chatId, user: req.user._id });
  }
  if (!chat) {
    chat = await ChatHistory.create({
      user: req.user._id,
      title: content.slice(0, 52) + (content.length > 52 ? '…' : ''),
      messages: [],
    });
  }

  chat.messages.push({ role: 'user', content });
  const studentContext = await buildStudentContext(req.user);

  const shouldGeneratePlan = forcePlanMode || isStudyPlanIntent(content);

  let assistantContent = '';
  let planData = null;

  if (shouldGeneratePlan) {
    const planOutcome = await generateStudyPlan({
      request: content,
      studentContext,
    });

    if (planOutcome.needsClarification) {
      assistantContent = planOutcome.clarificationQuestion;
    } else {
      planData = planOutcome.plan;
      assistantContent = `I created a **${planData.durationDays}-day study plan** for **${planData.subject}**: "${planData.title}".\n\n${planData.summary}\n\nReview the day-wise schedule below and click **Save Study Plan** to add every task straight into your Learning Goals.`;
    }
  } else {
    assistantContent = await generateChatReply({
      messages: chat.messages,
      studentContext,
    });
  }

  chat.messages.push({
    role: 'assistant',
    content: assistantContent,
    planData,
  });

  if (chat.messages.length === 2 && chat.title === 'New Study Chat') {
    chat.title = content.slice(0, 52) + (content.length > 52 ? '…' : '');
  }

  await chat.save();

  res.json({
    success: true,
    data: {
      chatId: chat._id,
      title: chat.title,
      messages: chat.messages,
      latestMessage: chat.messages[chat.messages.length - 1],
    },
  });
});

export const createStudyPlanDraft = asyncHandler(async (req, res) => {
  const request = String(req.body.request || '').trim();
  if (!request) {
    return res.status(400).json({
      success: false,
      message: 'Please describe the study plan you want Loop AI to create.',
    });
  }

  const studentContext = await buildStudentContext(req.user);
  const outcome = await generateStudyPlan({ request, studentContext });

  res.json({
    success: true,
    data: outcome,
  });
});
