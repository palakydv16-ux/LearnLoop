import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { QuizResult } from '../models/QuizResult.js';
import { LearningActivity } from '../models/LearningActivity.js';
import { LearningGoal } from '../models/LearningGoal.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { computeEffectiveStreak, getActivityCalendar } from '../services/streakService.js';

export const getProgressOverview = asyncHandler(async (req, res) => {
  const user = req.user;
  const userId = user._id;

  const [subjects, topics, quizResults, goals, weeklyCalendar, recentActivities] =
    await Promise.all([
      Subject.find({ user: userId }).sort({ name: 1 }).lean(),
      Topic.find({ user: userId }).lean(),
      QuizResult.find({ user: userId }).sort({ completedAt: 1 }).lean(),
      LearningGoal.find({ user: userId }).lean(),
      getActivityCalendar(user, 14),
      LearningActivity.find({ user: userId }).sort({ createdAt: -1 }).limit(12).lean(),
    ]);

  const subjectMap = new Map();
  for (const t of topics) {
    const key = String(t.subject);
    const cur = subjectMap.get(key) || { total: 0, completed: 0 };
    cur.total += 1;
    if (t.isCompleted) cur.completed += 1;
    subjectMap.set(key, cur);
  }

  const subjectProgress = subjects.map((s) => {
    const st = subjectMap.get(String(s._id)) || { total: 0, completed: 0 };
    return {
      _id: s._id,
      name: s.name,
      color: s.color,
      totalTopics: st.total,
      completedTopics: st.completed,
      percentage: st.total ? Math.round((st.completed / st.total) * 100) : 0,
    };
  });

  const totalTopics = topics.length;
  const completedTopics = topics.filter((t) => t.isCompleted).length;
  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.isCompleted).length;

  const totalQuizzes = quizResults.length;
  const averageScore = totalQuizzes
    ? Math.round(quizResults.reduce((acc, r) => acc + r.percentage, 0) / totalQuizzes)
    : 0;
  const bestScore = totalQuizzes
    ? Math.max(...quizResults.map((r) => r.percentage))
    : 0;

  const quizTrend = quizResults.slice(-10).map((r) => ({
    id: r._id,
    title: r.quizTitle,
    subject: r.subject,
    percentage: r.percentage,
    completedAt: r.completedAt,
  }));

  const weeklyActiveDays = weeklyCalendar.slice(-7).filter((d) => d.active).length;

  res.json({
    success: true,
    data: {
      summary: {
        currentStreak: computeEffectiveStreak(user),
        longestStreak: user.longestStreak || 0,
        totalTopics,
        completedTopics,
        topicCompletionRate: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
        totalGoals,
        completedGoals,
        totalQuizzes,
        averageScore,
        bestScore,
        weeklyActiveDays,
      },
      subjectProgress,
      quizTrend,
      activityCalendar: weeklyCalendar,
      recentActivities,
    },
  });
});
