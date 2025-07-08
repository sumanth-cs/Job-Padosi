import express from 'express';
import { signup, login, getProfile } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Route for user signup
router.post('/signup', signup);

// Route for user login
router.post('/login', login);

// Route for getting user profile (protected)
router.get('/profile', protect, getProfile);

export default router;