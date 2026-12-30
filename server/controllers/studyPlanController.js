import { StudyPlan } from '../models/StudyPlan.js';
import { LearningGoal } from '../models/LearningGoal.js';
import { ChatHistory } from '../models/ChatHistory.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStudyPlans = asyncHandler(async (req, res) => {
  const plans = await StudyPlan.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  const planIds = plans.map((p) => p._id);
  const tasks = await LearningGoal.find({
    user: req.user._id,
    studyPlan: { $in: planIds },
  })
    .sort({ dayNumber: 1, createdAt: 1 })
    .lean();

  const tasksByPlan = new Map();
  for (const t of tasks) {
    const key = String(t.studyPlan);
    if (!tasksByPlan.has(key)) tasksByPlan.set(key, []);
    tasksByPlan.get(key).push(t);
  }

  const enriched = plans.map((p) => {
    const planTasks = tasksByPlan.get(String(p._id)) || [];
    const completedCount = planTasks.filter((t) => t.isCompleted).length;
    const progress = planTasks.length ? Math.round((completedCount / planTasks.length) * 100) : 0;
    return {
      ...p,
      tasks: planTasks,
      totalTasks: planTasks.length,
      completedTasks: completedCount,
      progress,
    };
  });

  res.json({ success: true, data: { studyPlans: enriched } });
});

export const saveStudyPlan = asyncHandler(async (req, res) => {
  const { title, subject, durationDays, summary, rawRequest, days, chatId, messageId } = req.body;

  if (!title || !Array.isArray(days) || !days.length) {
    return res.status(400).json({
      success: false,
      message: 'A valid study plan title and day-wise schedule are required.',
    });
  }

  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);

  const studyPlan = await StudyPlan.create({
    user: req.user._id,
    title: String(title).trim().slice(0, 140),
    subject: String(subject || 'General').trim(),
    durationDays: Math.min(60, Math.max(1, Number(durationDays) || days.length)),
    summary: String(summary || '').trim(),
    rawRequest: String(rawRequest || '').trim(),
    startDate,
    days,
  });

  // Create actual LearningGoal tasks linked to this study plan
  const goalDocs = [];
  for (const day of days) {
    const dayNum = Number(day.dayNumber) || 1;
    const dueDate = new Date(startDate.getTime() + (dayNum - 1) * 86400000);
    dueDate.setHours(21, 0, 0, 0);

    for (const t of day.tasks || []) {
      goalDocs.push({
        user: req.user._id,
        title: String(t.title || 'Study task').trim().slice(0, 140),
        description: `Day ${dayNum} · ${day.title || ''}${day.focus ? ` — ${day.focus}` : ''}`.trim(),
        type: 'plan_task',
        priority: ['low', 'medium', 'high'].includes(t.priority) ? t.priority : 'medium',
        dueDate,
        studyPlan: studyPlan._id,
        dayNumber: dayNum,
        durationMinutes: Math.min(240, Math.max(10, Number(t.durationMinutes) || 45)),
        topicTag: String(t.topic || subject || '').trim(),
        taskKind: ['learn', 'practice', 'revision'].includes(t.type) ? t.type : 'learn',
      });
    }
  }

  const createdTasks = goalDocs.length ? await LearningGoal.insertMany(goalDocs) : [];

  // Mark chat message as saved if originating from Loop AI chat
  if (chatId && messageId) {
    await ChatHistory.updateOne(
      { _id: chatId, user: req.user._id, 'messages._id': messageId },
      { $set: { 'messages.$.savedPlanId': studyPlan._id } }
    ).catch(() => {});
  }

  res.status(201).json({
    success: true,
    message: `Study plan saved with ${createdTasks.length} actionable tasks!`,
    data: {
      studyPlan: {
        ...studyPlan.toObject(),
        tasks: createdTasks,
        totalTasks: createdTasks.length,
        completedTasks: 0,
        progress: 0,
      },
    },
  });
});

export const deleteStudyPlan = asyncHandler(async (req, res) => {
  const plan = await StudyPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!plan) {
    return res.status(404).json({ success: false, message: 'Study plan not found.' });
  }
  await LearningGoal.deleteMany({ user: req.user._id, studyPlan: plan._id });
  res.json({ success: true, message: 'Study plan and its linked tasks deleted.' });
});
