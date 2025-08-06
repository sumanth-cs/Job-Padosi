import express from 'express';
import { signup, login, googleLogin, requestOtp, verifyOtp, getProfile, requestSignupOtp } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Update the routes to be consistent and properly prefixed
router.post('/signup/otp', requestSignupOtp);
router.post('/otp/verify', verifyOtp);
router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/otp/request', requestOtp);
router.get('/profile', protect, getProfile);


export default router;