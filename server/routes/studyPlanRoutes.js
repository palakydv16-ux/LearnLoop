import { Router } from 'express';
import {
  deleteStudyPlan,
  getStudyPlans,
  saveStudyPlan,
} from '../controllers/studyPlanController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.route('/').get(getStudyPlans).post(saveStudyPlan);
router.delete('/:id', deleteStudyPlan);

export default router;
