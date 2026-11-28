import { Router } from 'express';
import { getPolls, votePoll } from '../controllers/pollController.js';

const router = Router();

router.get('/', getPolls);
router.post('/vote', votePoll);

export default router;
