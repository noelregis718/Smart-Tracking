import { Router } from 'express';
import { completeOnboarding } from '../controllers/onboarding.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/complete', authenticate, completeOnboarding);

export default router;
