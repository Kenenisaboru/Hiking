import { Router } from 'express';
import {
  submitPayment,
  getMyPayments,
  listPayments,
  reviewPayment,
  getPaymentSummary,
  getPaymentScreenshot,
  exportPaymentsCsv,
  paymentSchema,
  reviewSchema,
} from '../controllers/paymentController.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { singleImageUpload } from '../middleware/upload.js';
import { paymentSubmitLimiter } from '../middleware/rateLimiters.js';

const router = Router();

// Student Public Endpoints
router.post('/', paymentSubmitLimiter, singleImageUpload, validateBody(paymentSchema), submitPayment);
router.get('/my', getMyPayments);

// Admin Protected Endpoints
router.get('/', requireAdmin, listPayments);
router.get('/summary', requireAdmin, getPaymentSummary);
router.get('/export.csv', requireAdmin, exportPaymentsCsv);
router.get('/:id/screenshot', requireAdmin, getPaymentScreenshot);
router.patch('/:id/review', requireAdmin, validateBody(reviewSchema), reviewPayment);

export default router;
