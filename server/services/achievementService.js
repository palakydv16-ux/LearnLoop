import { Achievement } from '../models/Achievement.js';
import { UserAchievement } from '../models/UserAchievement.js';
import { LearningActivity } from '../models/LearningActivity.js';
import { QuizResult } from '../models/QuizResult.js';
import { User } from '../models/User.js';

export const DEFAULT_ACHIEVEMENTS = [
  {
    key: 'first_step',
    title: 'First Step',
    description: 'Complete your very first learning activity on LearnLoop.',
    conditionLabel: 'Complete 1 learning activity',
    category: 'milestone',
    threshold: 1,
    icon: 'Footprints',
    color: '#6941A5',
  },
  {
    key: 'quiz_starter',
    title: 'Quiz Starter',
    description: 'Finish your first quiz attempt and review your answers.',
    conditionLabel: 'Complete 1 quiz',
    category: 'quiz',
    threshold: 1,
    icon: 'HelpCircle',
    color: '#7C3AED',
  },
  {
    key: 'perfect_score',
    title: 'Perfect Score',
    description: 'Achieve a flawless 100% score on any quiz.',
    conditionLabel: 'Score 100% in a quiz',
    category: 'quiz',
    threshold: 100,
    icon: 'Crown',
    color: '#D97706',
  },
  {
    key: 'streak_3',
    title: '3-Day Streak',
    description: 'Show up and learn for 3 consecutive calendar days.',
    conditionLabel: 'Reach a 3-day streak',
    category: 'streak',
    threshold: 3,
    icon: 'Flame',
    color: '#EA580C',
  },
  {
    key: 'streak_7',
    title: '7-Day Streak',
    description: 'Keep your learning loop spinning for a full week.',
    conditionLabel: 'Reach a 7-day streak',
    category: 'streak',
    threshold: 7,
    icon: 'Zap',
    color: '#6941A5',
  },
  {
    key: 'streak_30',
    title: '30-Day Streak',
    description: 'Build an unstoppable habit across 30 consecutive days.',
    conditionLabel: 'Reach a 30-day streak',
    category: 'streak',
    threshold: 30,
    icon: 'Trophy',
    color: '#9333EA',
  },
  {
    key: 'consistent_learner',
    title: 'Consistent Learner',
    description: 'Complete 10 meaningful learning activities across topics, goals, or quizzes.',
    conditionLabel: 'Complete 10 learning activities',
    category: 'milestone',
    threshold: 10,
    icon: 'Award',
    color: '#4F46E5',
  },
];

export async function ensureAchievementsSeeded() {
  for (const def of DEFAULT_ACHIEVEMENTS) {
    await Achievement.updateOne({ key: def.key }, { $setOnInsert: def }, { upsert: true });
  }
}

/**
 * Evaluates backend truth to determine which badges the user is eligible for.
 * Never trusts frontend state.
 */
export async function evaluateUserAchievements(userId) {
  await ensureAchievementsSeeded();

  const [user, activityCount, quizCount, perfectQuiz, achievements, existing] =
    await Promise.all([
      User.findById(userId),
      LearningActivity.countDocuments({ user: userId }),
      QuizResult.countDocuments({ user: userId }),
      QuizResult.exists({ user: userId, percentage: 100 }),
      Achievement.find().sort({ category: 1, threshold: 1 }),
      UserAchievement.find({ user: userId }),
    ]);

  if (!user) return [];

  const maxStreak = Math.max(user.currentStreak || 0, user.longestStreak || 0);
  const existingMap = new Map(existing.map((ua) => [String(ua.achievement), ua]));
  const newlyUnlocked = [];

  for (const ach of achievements) {
    let eligible = false;
    switch (ach.key) {
      case 'first_step':
        eligible = activityCount >= 1;
        break;
      case 'quiz_starter':
        eligible = quizCount >= 1;
        break;
      case 'perfect_score':
        eligible = Boolean(perfectQuiz);
        break;
      case 'streak_3':
        eligible = maxStreak >= 3;
        break;
      case 'streak_7':
        eligible = maxStreak >= 7;
        break;
      case 'streak_30':
        eligible = maxStreak >= 30;
        break;
      case 'consistent_learner':
        eligible = activityCount >= 10;
        break;
      default:
        eligible = false;
    }

    if (eligible && !existingMap.has(String(ach._id))) {
      const created = await UserAchievement.create({
        user: userId,
        achievement: ach._id,
        unlockedAt: new Date(),
        claimed: false,
      });
      newlyUnlocked.push({
        id: created._id,
        key: ach.key,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        color: ach.color,
      });
    }
  }

  return newlyUnlocked;
}

export async function getUserAchievementsPayload(userId) {
  await evaluateUserAchievements(userId);

  const [achievements, userAchievements, user, activityCount, quizCount] = await Promise.all([
    Achievement.find().sort({ category: 1, threshold: 1 }).lean(),
    UserAchievement.find({ user: userId }).lean(),
    User.findById(userId).lean(),
    LearningActivity.countDocuments({ user: userId }),
    QuizResult.countDocuments({ user: userId }),
  ]);

  const uaMap = new Map(userAchievements.map((u) => [String(u.achievement), u]));
  const maxStreak = Math.max(user?.currentStreak || 0, user?.longestStreak || 0);

  return achievements.map((ach) => {
    const ua = uaMap.get(String(ach._id));
    let current = 0;
    if (ach.key === 'first_step' || ach.key === 'consistent_learner') {
      current = Math.min(activityCount, ach.threshold);
    } else if (ach.key === 'quiz_starter') {
      current = Math.min(quizCount, ach.threshold);
    } else if (ach.key === 'perfect_score') {
      current = ua ? 100 : 0;
    } else if (ach.category === 'streak') {
      current = Math.min(maxStreak, ach.threshold);
    }

    return {
      id: ach._id,
      key: ach.key,
      title: ach.title,
      description: ach.description,
      conditionLabel: ach.conditionLabel,
      category: ach.category,
      threshold: ach.threshold,
      progress: current,
      icon: ach.icon,
      color: ach.color,
      unlocked: Boolean(ua),
      unlockedAt: ua?.unlockedAt || null,
      claimed: Boolean(ua?.claimed),
      claimedAt: ua?.claimedAt || null,
    };
  });
}
