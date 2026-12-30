import { User } from '../models/User.js';
import { LearningActivity } from '../models/LearningActivity.js';
import { diffDays, getDateKey, getRecentDateKeys, getWeekdayLabel } from '../utils/dateUtils.js';

/**
 * Records a meaningful learning activity (topic completion, quiz submission, goal completion)
 * and updates the user's daily streak strictly once per calendar day.
 */
export async function recordLearningActivity({ userId, type, label = '', refId = null, metadata = {} }) {
  const user = await User.findById(userId);
  if (!user) return { streak: 0, longestStreak: 0, streakIncremented: false };

  const timezone = user.timezone || 'Asia/Kolkata';
  const todayKey = getDateKey(new Date(), timezone);

  await LearningActivity.create({
    user: userId,
    type,
    dateKey: todayKey,
    label,
    refId,
    metadata,
  });

  let streakIncremented = false;
  const lastDate = user.lastActivityDate;

  if (!lastDate) {
    user.currentStreak = 1;
    user.longestStreak = Math.max(user.longestStreak || 0, 1);
    user.lastActivityDate = todayKey;
    streakIncremented = true;
  } else {
    const gap = diffDays(todayKey, lastDate);
    if (gap === 0) {
      // Already counted today — keep streak unchanged
    } else if (gap === 1) {
      // Consecutive calendar day — increment streak
      user.currentStreak = (user.currentStreak || 0) + 1;
      user.longestStreak = Math.max(user.longestStreak || 0, user.currentStreak);
      user.lastActivityDate = todayKey;
      streakIncremented = true;
    } else if (gap > 1) {
      // Missed one or more calendar days — reset streak to 1
      user.currentStreak = 1;
      user.longestStreak = Math.max(user.longestStreak || 0, 1);
      user.lastActivityDate = todayKey;
      streakIncremented = true;
    }
  }

  await user.save();

  return {
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    lastActivityDate: user.lastActivityDate,
    streakIncremented,
    dateKey: todayKey,
  };
}

/**
 * Computes effective current streak (resets display to 0 if last activity was > 1 day ago)
 * without mutating the database just from opening the site.
 */
export function computeEffectiveStreak(user) {
  if (!user?.lastActivityDate) return 0;
  const todayKey = getDateKey(new Date(), user.timezone || 'Asia/Kolkata');
  const gap = diffDays(todayKey, user.lastActivityDate);
  if (gap !== null && gap > 1) return 0;
  return user.currentStreak || 0;
}

/**
 * Returns a weekly (or N-day) learning calendar showing active learning days.
 */
export async function getActivityCalendar(user, days = 7) {
  const timezone = user.timezone || 'Asia/Kolkata';
  const dateKeys = getRecentDateKeys(days, timezone);
  const startKey = dateKeys[0];

  const activities = await LearningActivity.aggregate([
    {
      $match: {
        user: user._id,
        dateKey: { $gte: startKey },
      },
    },
    {
      $group: {
        _id: '$dateKey',
        count: { $sum: 1 },
      },
    },
  ]);

  const countMap = new Map(activities.map((a) => [a._id, a.count]));
  const todayKey = dateKeys[dateKeys.length - 1];

  return dateKeys.map((dateKey) => ({
    dateKey,
    label: getWeekdayLabel(dateKey),
    dayNumber: Number(dateKey.split('-')[2]),
    count: countMap.get(dateKey) || 0,
    active: (countMap.get(dateKey) || 0) > 0,
    isToday: dateKey === todayKey,
  }));
}
