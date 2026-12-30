import { Router } from 'express';
import {
  createCodingAssessment,
  createDescriptiveAssessment,
  downloadSubmissionPdfReport,
  getAssessment,
  getSubmissionDetail,
  getUnifiedHistory,
  listAssessments,
  submitCodingAssessment,
  submitDescriptivePdf,
  submitDescriptiveRichText,
} from '../controllers/assessmentController.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { pdfAnswerUpload } from '../middleware/pdfUpload.js';

const router = Router();

router.use(protect);
router.get('/history', getUnifiedHistory);
router.get('/submissions/:id', getSubmissionDetail);
router.get('/submissions/:id/report', downloadSubmissionPdfReport);

router.get('/', listAssessments);
router.get('/:id', getAssessment);

router.post('/descriptive/generate', aiLimiter, createDescriptiveAssessment);
router.post('/descriptive/:id/submit', aiLimiter, submitDescriptiveRichText);
router.post('/descriptive/:id/submit-pdf', aiLimiter, pdfAnswerUpload.single('pdf'), submitDescriptivePdf);

router.post('/coding/generate', aiLimiter, createCodingAssessment);
router.post('/coding/:id/submit', aiLimiter, submitCodingAssessment);

export default router;
