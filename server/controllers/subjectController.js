import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordLearningActivity } from '../services/streakService.js';
import { evaluateUserAchievements } from '../services/achievementService.js';

async function attachTopicsAndProgress(subjects, userId) {
  const subjectIds = subjects.map((s) => s._id);
  const topics = await Topic.find({ user: userId, subject: { $in: subjectIds } })
    .sort({ order: 1, createdAt: 1 })
    .lean();

  const topicsBySubject = new Map();
  for (const t of topics) {
    const key = String(t.subject);
    if (!topicsBySubject.has(key)) topicsBySubject.set(key, []);
    topicsBySubject.get(key).push(t);
  }

  return subjects.map((s) => {
    const list = topicsBySubject.get(String(s._id)) || [];
    const totalTopics = list.length;
    const completedTopics = list.filter((t) => t.isCompleted).length;
    const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    return {
      ...s,
      topics: list,
      totalTopics,
      completedTopics,
      progress,
    };
  });
}

export const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find({ user: req.user._id })
    .sort({ updatedAt: -1 })
    .lean();
  const data = await attachTopicsAndProgress(subjects, req.user._id);
  res.json({ success: true, data: { subjects: data } });
});

export const getSubjectById = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id }).lean();
  if (!subject) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }
  const [enriched] = await attachTopicsAndProgress([subject], req.user._id);
  res.json({ success: true, data: { subject: enriched } });
});

export const createSubject = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  const color = String(req.body.color || '#6941A5').trim();
  const icon = String(req.body.icon || 'BookOpen').trim();

  if (!name) {
    return res.status(400).json({ success: false, message: 'Subject name is required.' });
  }

  const subject = await Subject.create({
    user: req.user._id,
    name,
    description,
    color,
    icon,
    lastStudiedAt: new Date(),
  });

  const [enriched] = await attachTopicsAndProgress([subject.toObject()], req.user._id);
  res.status(201).json({
    success: true,
    message: 'Subject added successfully.',
    data: { subject: enriched },
  });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }

  if (typeof req.body.name === 'string' && req.body.name.trim()) {
    subject.name = req.body.name.trim();
  }
  if (typeof req.body.description === 'string') {
    subject.description = req.body.description.trim();
  }
  if (typeof req.body.color === 'string' && req.body.color.trim()) {
    subject.color = req.body.color.trim();
  }
  if (typeof req.body.icon === 'string' && req.body.icon.trim()) {
    subject.icon = req.body.icon.trim();
  }

  await subject.save();
  const [enriched] = await attachTopicsAndProgress([subject.toObject()], req.user._id);
  res.json({
    success: true,
    message: 'Subject updated successfully.',
    data: { subject: enriched },
  });
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }
  await Topic.deleteMany({ user: req.user._id, subject: subject._id });
  res.json({ success: true, message: 'Subject and its topics deleted.' });
});

export const addTopic = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }

  const title = String(req.body.title || '').trim();
  const notes = String(req.body.notes || '').trim();
  if (!title) {
    return res.status(400).json({ success: false, message: 'Topic title is required.' });
  }

  const count = await Topic.countDocuments({ subject: subject._id, user: req.user._id });
  const topic = await Topic.create({
    user: req.user._id,
    subject: subject._id,
    title,
    notes,
    order: count,
  });

  subject.lastStudiedAt = new Date();
  await subject.save();

  res.status(201).json({
    success: true,
    message: 'Topic added.',
    data: { topic },
  });
});

export const updateTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findOne({
    _id: req.params.topicId,
    subject: req.params.id,
    user: req.user._id,
  });

  if (!topic) {
    return res.status(404).json({ success: false, message: 'Topic not found.' });
  }

  const wasCompleted = topic.isCompleted;

  if (typeof req.body.title === 'string' && req.body.title.trim()) {
    topic.title = req.body.title.trim();
  }
  if (typeof req.body.notes === 'string') {
    topic.notes = req.body.notes.trim();
  }

  let streakInfo = null;
  let newlyUnlocked = [];

  if (typeof req.body.isCompleted === 'boolean') {
    topic.isCompleted = req.body.isCompleted;
    topic.completedAt = req.body.isCompleted ? new Date() : null;
  }

  await topic.save();

  const subject = await Subject.findById(topic.subject);
  if (subject) {
    subject.lastStudiedAt = new Date();
    await subject.save();
  }

  // Record learning activity & update streak only when transitioning false -> true
  if (!wasCompleted && topic.isCompleted) {
    streakInfo = await recordLearningActivity({
      userId: req.user._id,
      type: 'topic_completed',
      label: `Completed topic "${topic.title}"${subject ? ` in ${subject.name}` : ''}`,
      refId: topic._id,
      metadata: { subjectId: topic.subject, subjectName: subject?.name || '' },
    });
    newlyUnlocked = await evaluateUserAchievements(req.user._id);
  }

  res.json({
    success: true,
    message: topic.isCompleted ? 'Topic marked completed!' : 'Topic updated.',
    data: {
      topic,
      streak: streakInfo,
      newlyUnlocked,
    },
  });
});

export const deleteTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findOneAndDelete({
    _id: req.params.topicId,
    subject: req.params.id,
    user: req.user._id,
  });

  if (!topic) {
    return res.status(404).json({ success: false, message: 'Topic not found.' });
  }

  res.json({ success: true, message: 'Topic deleted.' });
});
