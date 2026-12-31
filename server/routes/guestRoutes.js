import { Router } from 'express';
import {
  getGuestQuizById,
  getGuestQuizzes,
  getGuestStatus,
  gradeGuestLibraryQuiz,
  guestAiChat,
  guestGenerateQuiz,
  guestGenerateStudyPlan,
} from '../controllers/guestController.js';
import { guestAiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Strictly isolated public guest demo endpoints — NEVER access any user's MongoDB records
router.get('/status', getGuestStatus);
router.get('/quizzes', getGuestQuizzes);
router.get('/quizzes/:id', getGuestQuizById);
router.post('/quizzes/:id/grade', gradeGuestLibraryQuiz);

// Rate-limited live Gemini AI endpoints using the backend GEMINI_API_KEY
router.post('/ai/chat', guestAiLimiter, guestAiChat);
router.post('/ai/study-plan', guestAiLimiter, guestGenerateStudyPlan);
router.post('/quizzes/generate', guestAiLimiter, guestGenerateQuiz);

export default router;
