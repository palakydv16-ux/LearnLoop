import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { LearningGoal } from '../models/LearningGoal.js';
import { QuizResult } from '../models/QuizResult.js';
import { LearningActivity } from '../models/LearningActivity.js';
import { StudyPlan } from '../models/StudyPlan.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { computeEffectiveStreak, getActivityCalendar } from '../services/streakService.js';
import { getUserAchievementsPayload } from '../services/achievementService.js';
import { getDateKey } from '../utils/dateUtils.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const user = req.user;
  const userId = user._id;
  const todayKey = getDateKey(new Date(), user.timezone || 'Asia/Kolkata');

  const [
    subjects,
    topics,
    goals,
    quizResults,
    recentActivities,
    todayActivitiesCount,
    studyPlansCount,
    weeklyCalendar,
    achievements,
  ] = await Promise.all([
    Subject.find({ user: userId }).sort({ lastStudiedAt: -1 }).lean(),
    Topic.find({ user: userId }).lean(),
    LearningGoal.find({ user: userId }).sort({ isCompleted: 1, dueDate: 1, createdAt: -1 }).lean(),
    QuizResult.find({ user: userId }).sort({ completedAt: -1 }).lean(),
    LearningActivity.find({ user: userId }).sort({ createdAt: -1 }).limit(8).lean(),
    LearningActivity.countDocuments({ user: userId, dateKey: todayKey }),
    StudyPlan.countDocuments({ user: userId }),
    getActivityCalendar(user, 7),
    getUserAchievementsPayload(userId),
  ]);

  const topicStatsBySubject = new Map();
  for (const t of topics) {
    const key = String(t.subject);
    const cur = topicStatsBySubject.get(key) || { total: 0, done: 0 };
    cur.total += 1;
    if (t.isCompleted) cur.done += 1;
    topicStatsBySubject.set(key, cur);
  }

  const continueLearning = subjects.slice(0, 4).map((s) => {
    const stat = topicStatsBySubject.get(String(s._id)) || { total: 0, done: 0 };
    return {
      ...s,
      totalTopics: stat.total,
      completedTopics: stat.done,
      progress: stat.total ? Math.round((stat.done / stat.total) * 100) : 0,
    };
  });

  const todayGoals = goals.filter((g) => {
    if (g.type === 'daily') return true;
    if (!g.dueDate) return false;
    return getDateKey(new Date(g.dueDate), user.timezone || 'Asia/Kolkata') === todayKey;
  });

  const upcomingTasks = goals
    .filter((g) => !g.isCompleted)
    .slice(0, 6);

  const completedTodayGoals = todayGoals.filter((g) => g.isCompleted).length;
  const todayProgress = todayGoals.length
    ? Math.round((completedTodayGoals / todayGoals.length) * 100)
    : Math.min(100, todayActivitiesCount * 25);

  const totalQuizzes = quizResults.length;
  const averageQuizScore = totalQuizzes
    ? Math.round(quizResults.reduce((acc, r) => acc + r.percentage, 0) / totalQuizzes)
    : 0;

  const recentBadges = achievements
    .filter((a) => a.unlocked)
    .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
    .slice(0, 4);

  res.json({
    success: true,
    data: {
      greetingName: user.name,
      stats: {
        todayProgress,
        todayActivitiesCount,
        currentStreak: computeEffectiveStreak(user),
        longestStreak: user.longestStreak || 0,
        totalSubjects: subjects.length,
        totalTopics: topics.length,
        completedTopics: topics.filter((t) => t.isCompleted).length,
        totalQuizzes,
        averageQuizScore,
        studyPlansCount,
        unclaimedBadges: achievements.filter((a) => a.unlocked && !a.claimed).length,
      },
      todayGoals: todayGoals.slice(0, 6),
      continueLearning,
      upcomingTasks,
      recentActivities,
      recentBadges,
      weeklyCalendar,
    },
  });
});
