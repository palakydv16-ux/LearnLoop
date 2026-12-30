import { Router } from 'express';
import {
  clearChat,
  createStudyPlanDraft,
  deleteChat,
  getAIStatus,
  getChat,
  listChats,
  sendMessage,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(protect);
router.get('/status', getAIStatus);
router.get('/chats', listChats);
router.get('/chats/:id', getChat);
router.delete('/chats/:id', deleteChat);
router.post('/chats/:id/clear', clearChat);
router.post('/chat', aiLimiter, sendMessage);
router.post('/study-plan', aiLimiter, createStudyPlanDraft);

export default router;
