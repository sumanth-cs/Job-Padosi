import express from 'express';
import { updateProfile, getProfile, getPublicProfile, validateProfile } from '../controllers/profile.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected routes for authenticated users
router.use(protect);
router.get('/', getProfile); // Get own profile
router.put('/', validateProfile, updateProfile); // Update own profile

// Public route for viewing profiles
router.get('/:id', getPublicProfile); // Get public profile by ID

export default router;