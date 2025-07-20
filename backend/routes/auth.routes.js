import express from 'express';
import { signup, login, googleLogin, requestOtp, verifyOtp, getProfile, requestSignupOtp } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Route for requesting signup OTP
router.post('/signup/otp', requestSignupOtp);

// Route for user signup (with OTP verification)
router.post('/signup', signup);

// Route for user login (password-based)
router.post('/login', login);

// Route for Google login
router.post('/google', googleLogin);

// Route for requesting login OTP
router.post('/otp/request', requestOtp);

// Route for verifying login OTP
router.post('/otp/verify', verifyOtp);

// Route for getting user profile (protected)
router.get('/profile', protect, getProfile);

export default router;