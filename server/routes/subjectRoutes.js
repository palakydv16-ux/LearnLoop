import { Router } from 'express';
import {
  addTopic,
  createSubject,
  deleteSubject,
  deleteTopic,
  getSubjectById,
  getSubjects,
  updateSubject,
  updateTopic,
} from '../controllers/subjectController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.route('/').get(getSubjects).post(createSubject);
router.route('/:id').get(getSubjectById).put(updateSubject).delete(deleteSubject);
router.post('/:id/topics', addTopic);
router.route('/:id/topics/:topicId').put(updateTopic).delete(deleteTopic);

export default router;
