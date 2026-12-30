import { Achievement } from '../models/Achievement.js';
import { UserAchievement } from '../models/UserAchievement.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  evaluateUserAchievements,
  getUserAchievementsPayload,
} from '../services/achievementService.js';

export const getAchievements = asyncHandler(async (req, res) => {
  const badges = await getUserAchievementsPayload(req.user._id);
  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const claimedCount = badges.filter((b) => b.claimed).length;

  res.json({
    success: true,
    data: {
      badges,
      stats: {
        total: badges.length,
        unlocked: unlockedCount,
        claimed: claimedCount,
        unclaimed: unlockedCount - claimedCount,
      },
    },
  });
});

export const claimAchievement = asyncHandler(async (req, res) => {
  const key = String(req.params.key || '').trim();

  // Always re-verify eligibility on the backend before allowing claim
  await evaluateUserAchievements(req.user._id);

  const achievement = await Achievement.findOne({ key });
  if (!achievement) {
    return res.status(404).json({ success: false, message: 'Badge not found.' });
  }

  const userAch = await UserAchievement.findOne({
    user: req.user._id,
    achievement: achievement._id,
  });

  if (!userAch) {
    return res.status(403).json({
      success: false,
      message: `You have not met the requirement for "${achievement.title}" yet (${achievement.conditionLabel}).`,
    });
  }

  if (userAch.claimed) {
    return res.status(409).json({
      success: false,
      message: `You have already claimed "${achievement.title}".`,
    });
  }

  userAch.claimed = true;
  userAch.claimedAt = new Date();
  await userAch.save();

  res.json({
    success: true,
    message: `Badge claimed: ${achievement.title}!`,
    data: {
      badge: {
        key: achievement.key,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        color: achievement.color,
        claimed: true,
        claimedAt: userAch.claimedAt,
      },
    },
  });
});
