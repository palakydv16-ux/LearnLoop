import { Router } from 'express';
import { claimAchievement, getAchievements } from '../controllers/achievementController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/', getAchievements);
router.post('/:key/claim', claimAchievement);

export default router;
