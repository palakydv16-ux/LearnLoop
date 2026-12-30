import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { asyncHandler } from '../utils/asyncHandler.js';
import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { QuizResult } from '../models/QuizResult.js';
import { LearningActivity } from '../models/LearningActivity.js';
import { computeEffectiveStreak } from '../services/streakService.js';
import { getUserAchievementsPayload } from '../services/achievementService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../uploads');

export const getProfile = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [subjectsCount, totalTopics, completedTopics, quizResults, totalActivities, achievements] =
    await Promise.all([
      Subject.countDocuments({ user: userId }),
      Topic.countDocuments({ user: userId }),
      Topic.countDocuments({ user: userId, isCompleted: true }),
      QuizResult.find({ user: userId }).sort({ completedAt: -1 }).lean(),
      LearningActivity.countDocuments({ user: userId }),
      getUserAchievementsPayload(userId),
    ]);

  const totalQuizzes = quizResults.length;
  const averageScore = totalQuizzes
    ? Math.round(quizResults.reduce((acc, r) => acc + r.percentage, 0) / totalQuizzes)
    : 0;

  const safeUser = req.user.toSafeObject();
  safeUser.currentStreak = computeEffectiveStreak(req.user);

  res.json({
    success: true,
    data: {
      user: safeUser,
      stats: {
        subjectsCount,
        totalTopics,
        completedTopics,
        totalQuizzes,
        averageScore,
        totalActivities,
        earnedBadges: achievements.filter((a) => a.claimed).length,
        unlockedBadges: achievements.filter((a) => a.unlocked).length,
      },
      badges: achievements.filter((a) => a.claimed || a.unlocked),
      recentQuizzes: quizResults.slice(0, 5),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;

  if (typeof req.body.name === 'string') {
    const trimmed = req.body.name.trim();
    if (trimmed.length < 2 || trimmed.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 80 characters.',
      });
    }
    user.name = trimmed;
  }

  if (typeof req.body.bio === 'string') {
    user.bio = req.body.bio.trim().slice(0, 300);
  }

  if (typeof req.body.timezone === 'string' && req.body.timezone.trim()) {
    user.timezone = req.body.timezone.trim();
  }

  // Never allow email changes without verification
  if (req.body.email && req.body.email.toLowerCase() !== user.email) {
    return res.status(400).json({
      success: false,
      message: 'Registered email address cannot be changed without verification.',
    });
  }

  await user.save();
  const safeUser = user.toSafeObject();
  safeUser.currentStreak = computeEffectiveStreak(user);

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: safeUser },
  });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please select a valid image file to upload.',
    });
  }

  const user = req.user;
  const previousAvatar = user.avatar;

  user.avatar = `/uploads/${req.file.filename}`;
  await user.save();

  // Safely clean up previous local upload
  if (previousAvatar && previousAvatar.startsWith('/uploads/')) {
    const oldFileName = path.basename(previousAvatar);
    const oldPath = path.join(uploadsDir, oldFileName);
    if (fs.existsSync(oldPath)) {
      fs.unlink(oldPath, () => {});
    }
  }

  const safeUser = user.toSafeObject();
  safeUser.currentStreak = computeEffectiveStreak(user);

  res.json({
    success: true,
    message: 'Profile photo updated.',
    data: { user: safeUser },
  });
});
