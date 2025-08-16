import express from 'express';
import authController, { getProfile } from '../controllers/auth.controller.js'; // Import authController and getProfile
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Destructure methods from authController
const { signup, login, googleLogin, requestSignupOtp, verifyOtp } = authController;

router.post('/signup', signup);
router.post('/login', login);
router.post('/google-login', googleLogin);
router.post('/google', googleLogin);
router.post('/request-signup-otp', requestSignupOtp);
router.post('/otp/verify', verifyOtp);
router.get('/profile', protect, getProfile);

export default router;