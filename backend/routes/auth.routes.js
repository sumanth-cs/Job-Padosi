import express from 'express';
import authController, { getProfile } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

const { signup, login, googleLogin, requestSignupOtp, requestLoginOtp, verifyOtp } = authController;

router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/request-signup-otp', requestSignupOtp);
router.post('/request-login-otp', requestLoginOtp);
router.post('/otp/verify', verifyOtp);
router.get('/profile', protect, getProfile);

export default router;