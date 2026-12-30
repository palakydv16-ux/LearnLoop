import { LearningGoal } from '../models/LearningGoal.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordLearningActivity } from '../services/streakService.js';
import { evaluateUserAchievements } from '../services/achievementService.js';

export const getGoals = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };

  if (req.query.type && ['daily', 'weekly', 'plan_task'].includes(req.query.type)) {
    filter.type = req.query.type;
  }
  if (req.query.completed === 'true') filter.isCompleted = true;
  if (req.query.completed === 'false') filter.isCompleted = false;
  if (req.query.studyPlanId) filter.studyPlan = req.query.studyPlanId;

  const goals = await LearningGoal.find(filter)
    .populate('studyPlan', 'title subject durationDays')
    .sort({ isCompleted: 1, dueDate: 1, createdAt: -1 })
    .lean();

  res.json({ success: true, data: { goals } });
});

export const createGoal = asyncHandler(async (req, res) => {
  const title = String(req.body.title || '').trim();
  if (!title) {
    return res.status(400).json({ success: false, message: 'Goal title is required.' });
  }

  const type = ['daily', 'weekly', 'plan_task'].includes(req.body.type)
    ? req.body.type
    : 'daily';
  const priority = ['low', 'medium', 'high'].includes(req.body.priority)
    ? req.body.priority
    : 'medium';

  const goal = await LearningGoal.create({
    user: req.user._id,
    title,
    description: String(req.body.description || '').trim(),
    type,
    priority,
    dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
    durationMinutes: Math.min(480, Math.max(5, Number(req.body.durationMinutes) || 30)),
    topicTag: String(req.body.topicTag || '').trim(),
    taskKind: ['learn', 'practice', 'revision', 'general'].includes(req.body.taskKind)
      ? req.body.taskKind
      : 'general',
  });

  res.status(201).json({
    success: true,
    message: 'Learning goal created.',
    data: { goal },
  });
});

export const updateGoal = asyncHandler(async (req, res) => {
  const goal = await LearningGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) {
    return res.status(404).json({ success: false, message: 'Learning goal not found.' });
  }

  const wasCompleted = goal.isCompleted;

  if (typeof req.body.title === 'string' && req.body.title.trim()) {
    goal.title = req.body.title.trim();
  }
  if (typeof req.body.description === 'string') {
    goal.description = req.body.description.trim();
  }
  if (['daily', 'weekly', 'plan_task'].includes(req.body.type)) {
    goal.type = req.body.type;
  }
  if (['low', 'medium', 'high'].includes(req.body.priority)) {
    goal.priority = req.body.priority;
  }
  if (req.body.dueDate !== undefined) {
    goal.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
  }
  if (req.body.durationMinutes !== undefined) {
    goal.durationMinutes = Math.min(480, Math.max(5, Number(req.body.durationMinutes) || 30));
  }
  if (typeof req.body.topicTag === 'string') {
    goal.topicTag = req.body.topicTag.trim();
  }
  if (typeof req.body.isCompleted === 'boolean') {
    goal.isCompleted = req.body.isCompleted;
    goal.completedAt = req.body.isCompleted ? new Date() : null;
  }

  await goal.save();

  let streakInfo = null;
  let newlyUnlocked = [];

  if (!wasCompleted && goal.isCompleted) {
    streakInfo = await recordLearningActivity({
      userId: req.user._id,
      type: 'goal_completed',
      label: `Completed goal "${goal.title}"`,
      refId: goal._id,
      metadata: { studyPlanId: goal.studyPlan || null },
    });
    newlyUnlocked = await evaluateUserAchievements(req.user._id);
  }

  res.json({
    success: true,
    message: goal.isCompleted ? 'Goal completed! Great progress.' : 'Goal updated.',
    data: { goal, streak: streakInfo, newlyUnlocked },
  });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await LearningGoal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) {
    return res.status(404).json({ success: false, message: 'Learning goal not found.' });
  }
  res.json({ success: true, message: 'Learning goal deleted.' });
});
