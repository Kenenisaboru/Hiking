import { Router } from 'express';
import { adminLogin, getAdminProfile, loginSchema } from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { loginLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/login', loginLimiter, validateBody(loginSchema), adminLogin);
router.get('/me', requireAdmin, getAdminProfile);

export default router;
