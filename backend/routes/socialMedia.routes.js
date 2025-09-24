import express from 'express';
import { getSocialMediaConfig, updateSocialMediaConfig } from '../controllers/socialMedia.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getSocialMediaConfig);
router.put('/', protect, restrictTo('admin'), updateSocialMediaConfig);

export default router;