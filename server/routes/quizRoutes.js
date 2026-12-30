import { Router } from 'express';
import {
  createQuiz,
  deleteQuiz,
  generateAIQuiz,
  getQuizForAttempt,
  getQuizForEdit,
  getQuizHistory,
  getQuizResultDetail,
  listQuizzes,
  submitQuizAttempt,
  updateQuiz,
} from '../controllers/quizController.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(protect);
router.get('/history', getQuizHistory);
router.get('/results/:resultId', getQuizResultDetail);
router.post('/generate', aiLimiter, generateAIQuiz);

router.route('/').get(listQuizzes).post(createQuiz);
router.get('/:id/edit', getQuizForEdit);
router.post('/:id/submit', submitQuizAttempt);
router.route('/:id').get(getQuizForAttempt).put(updateQuiz).delete(deleteQuiz);

export default router;
