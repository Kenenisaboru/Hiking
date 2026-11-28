import { Router } from 'express';
import { getRsvps, submitRsvp, rsvpSchema } from '../controllers/rsvpController.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.get('/', getRsvps);
router.post('/', validateBody(rsvpSchema), submitRsvp);

export default router;
