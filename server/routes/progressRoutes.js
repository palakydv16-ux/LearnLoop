import { Router } from 'express';
import { getProgressOverview } from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.get('/', protect, getProgressOverview);

export default router;
