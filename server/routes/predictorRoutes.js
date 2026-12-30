import { Router } from 'express';
import {
  deleteDocument,
  deleteQuestionSet,
  exportQuestionSetPdf,
  generateQuestions,
  getQuestionSet,
  listDocuments,
  listQuestionSets,
  updateDocument,
  updatePredictedQuestion,
  uploadDocuments,
} from '../controllers/predictorController.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { pdfAnswerUpload } from '../middleware/pdfUpload.js';

const router = Router();

router.use(protect);

// Document management (multi-PDF upload & reuse)
router.get('/documents', listDocuments);
router.post('/documents/upload', pdfAnswerUpload.array('pdfs', 8), uploadDocuments);
router.patch('/documents/:id', updateDocument);
router.delete('/documents/:id', deleteDocument);

// Question generation & bank persistence
router.post('/generate', aiLimiter, generateQuestions);
router.get('/sets', listQuestionSets);
router.get('/sets/:id', getQuestionSet);
router.delete('/sets/:id', deleteQuestionSet);
router.patch('/sets/:setId/questions/:questionId', updatePredictedQuestion);

// Downloadable PDF export (Option A: questions_only | Option B: with_answers)
router.get('/sets/:id/export', exportQuestionSetPdf);

export default router;
