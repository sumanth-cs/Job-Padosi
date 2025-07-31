import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { generateResume } from '../controllers/resume.controller.js';

const router = express.Router();

router.use(protect);
router.get('/generate', generateResume);

export default router;