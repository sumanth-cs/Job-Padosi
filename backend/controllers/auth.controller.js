import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import nodemailer from 'nodemailer';
import User from '../models/user.model.js';
import OTP from '../models/otp.model.js';
import { generateToken } from '../utils/generateToken.js';
import { config } from '../config/env.js';

const client = new OAuth2Client(config.googleClientId);
const transporter = nodemailer.createTransport({
  host: config.emailHost,
  port: config.emailPort,
  secure: false,
  auth: {
    user: config.emailUser,
    pass: config.emailPass,
  },
});

// backend/controllers/auth.controller.js
export const signup = async (req, res, next) => {
  try {
    const { email, phone, otp, name, password, role, companyName, companyLogoUrl, description, industry, size, website, socialLinks, tags } = req.body;
    const errors = [];
    if (!email && !phone) errors.push({ field: 'contact', message: 'Email or phone is required' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push({ field: 'email', message: 'A valid email is required' });
    if (phone && !/^\+?\d{10,12}$/.test(phone)) errors.push({ field: 'phone', message: 'Phone number must be 10-12 digits' });
    if (!name || name.trim().length < 2) errors.push({ field: 'name', message: 'Name is required' });
    if (!password || password.length < 6) errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    if (!['jobseeker', 'employer'].includes(role)) errors.push({ field: 'role', message: 'Invalid role' });
    if (role === 'employer') {
      if (!companyName) errors.push({ field: 'companyName', message: 'Company name is required' });
      if (!companyLogoUrl) errors.push({ field: 'companyLogoUrl', message: 'Company logo URL is required' });
      if (!description) errors.push({ field: 'description', message: 'Company description is required' });
      if (!industry) errors.push({ field: 'industry', message: 'Industry is required' });
      if (!size) errors.push({ field: 'size', message: 'Company size is required' });
      if (!tags || !Array.isArray(tags) || tags.length === 0) errors.push({ field: 'tags', message: 'At least one tag is required for employers' });
    }
    const existingUser = await User.findOne({ 
      $or: [
        email ? { email: { $regex: `^${email}$`, $options: 'i' } } : {},
        phone ? { phone } : {},
      ].filter(query => Object.keys(query).length > 0)
    });
    if (existingUser) errors.push({ field: email ? 'email' : 'phone', message: 'Email or phone already in use' });
    if (otp) {
      const otpRecord = await OTP.findOne({ 
        $or: [
          email ? { email: { $regex: `^${email}$`, $options: 'i' }, otp } : {},
          phone ? { phone, otp } : {},
        ].filter(query => Object.keys(query).length > 0)
      });
      if (!otpRecord) errors.push({ field: 'otp', message: 'Invalid OTP' });
    }
    if (errors.length > 0) return res.status(400).json({ message: 'Validation failed', errors });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email: email || undefined,
      phone: phone || undefined,
      password: hashedPassword,
      role,
      isVerified: true,
      companyName: role === 'employer' ? companyName : undefined,
      companyLogoUrl: role === 'employer' ? companyLogoUrl : undefined,
      description: role === 'employer' ? description : undefined,
      industry: role === 'employer' ? industry : undefined,
      size: role === 'employer' ? size : undefined,
      website: website || undefined,
      socialLinks: role === 'employer' ? socialLinks : undefined,
      tags: role === 'employer' ? tags : [], // Include tags
    });
    await user.save();
    if (otp) {
      await OTP.deleteOne({ 
        $or: [
          email ? { email: { $regex: `^${email}$`, $options: 'i' }, otp } : {},
          phone ? { phone, otp } : {},
        ].filter(query => Object.keys(query).length > 0)
      });
    }
    const token = generateToken(user._id, user.role);
    res.status(201).json({ message: 'User created', token });
  } catch (error) {
    console.error(`Signup error:`, error);
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: { $regex: `^${email}$`, $options: 'i' } }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    const token = generateToken(user._id, user.role);
    res.json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error(`Login error:`, error);
    next(error);
  }
};

export const googleLogin = async (req, res, next) => {
  try {
    const { token } = req.body;
    //console.log('Google login token received:', token); // Debug log
    if (!token) return res.status(400).json({ message: 'Google token is required' });
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: config.googleClientId,
    });
    const { sub, email, name } = ticket.getPayload();
    let user = await User.findOne({ email: { $regex: `^${email}$`, $options: 'i' } });
    if (!user) {
      user = new User({
        name,
        email,
        role: 'jobseeker',
        googleId: sub,
        isVerified: true,
      });
      await user.save();
    } else if (!user.googleId) {
      user.googleId = sub;
      user.isVerified = true;
      await user.save();
    }
    const jwtToken = generateToken(user._id, user.role);
    res.json({
      message: 'Google login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: jwtToken,
    });
  } catch (error) {
    console.error(`Google login error:`, error);
    res.status(401).json({ message: 'Google authentication failed', error: error.message });
    next(error);
  }
};

export const requestOtp = async (req, res, next) => {
  try {
    const { email, phone } = req.body;
    //console.log('Request OTP body:', req.body); // Debug log
    if (!email && !phone) {
      return res.status(400).json({ message: 'Email or phone is required', errors: [{ field: 'contact', message: 'Email or phone is required' }] });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'A valid email is required', errors: [{ field: 'email', message: 'A valid email is required' }] });
    }
    if (phone && !/^\+?\d{10,12}$/.test(phone)) {
      return res.status(400).json({ message: 'A valid phone number is required', errors: [{ field: 'phone', message: 'Phone number must be 10-12 digits' }] });
    }
    const user = await User.findOne({ 
      $or: [
        email ? { email: { $regex: `^${email}$`, $options: 'i' } } : {},
        phone ? { phone } : {},
      ].filter(query => Object.keys(query).length > 0)
    });
    //console.log('Existing user check for OTP request:', { email, phone, existingUser: user }); // Debug log
    if (!user) {
      return res.status(404).json({ message: 'User not found', errors: [{ field: email ? 'email' : 'phone', message: 'User not found' }] });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email or phone not verified', errors: [{ field: email ? 'email' : 'phone', message: 'Please verify your email or phone to log in' }] });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await OTP.findOneAndUpdate(
      { $or: [{ email: email ? email.toLowerCase() : undefined }, { phone }] },
      { email: email ? email.toLowerCase() : undefined, phone, otp, createdAt: Date.now() },
      { upsert: true, new: true }
    );
    if (email) {
      await transporter.sendMail({
        from: config.emailUser,
        to: email,
        subject: 'Job Padosi OTP Verification',
        text: `Your OTP for login is: ${otp}. It is valid for 5 minutes.`,
      });
    } else if (phone) {
      //console.log(`SMS OTP ${otp} would be sent to ${phone}`);
    }
    res.json({ message: `OTP sent to your ${email ? 'email' : 'phone'}` });
  } catch (error) {
    console.error(`OTP request error:`, error);
    res.status(500).json({ message: 'Failed to send OTP' });
    next(error);
  }
};

export const requestSignupOtp = async (req, res, next) => {
  try {
    const { email, phone } = req.body;
    //console.log('Request body for /api/auth/signup/otp:', req.body); // Debug log
    if (!email && !phone) {
      return res.status(400).json({ 
        message: 'Email or phone is required', 
        errors: [{ field: 'contact', message: 'Email or phone is required' }]
      });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ 
        message: 'A valid email is required', 
        errors: [{ field: 'email', message: 'A valid email is required' }]
      });
    }
    if (phone && !/^\+?\d{10,12}$/.test(phone)) {
      return res.status(400).json({ 
        message: 'A valid phone number is required', 
        errors: [{ field: 'phone', message: 'Phone number must be 10-12 digits' }]
      });
    }
    // Clear stale OTP records older than 5 minutes
    await OTP.deleteMany({ 
      $or: [
        email ? { email: { $regex: `^${email}$`, $options: 'i' } } : {},
        phone ? { phone } : {},
      ].filter(query => Object.keys(query).length > 0), 
      createdAt: { $lt: new Date(Date.now() - 5 * 60 * 1000) }
    });
    //console.log('Cleared stale OTP records for:', { email, phone }); // Debug log
    // Check for existing user with case-insensitive email matching
    const existingUser = await User.findOne({ 
      $or: [
        email ? { email: { $regex: `^${email}$`, $options: 'i' } } : {},
        phone ? { phone } : {},
      ].filter(query => Object.keys(query).length > 0)
    });
    //console.log('Existing user check for signup OTP:', { email, phone, existingUser }); // Debug log
    if (existingUser) {
      return res.status(400).json({ 
        message: 'Email or phone already in use', 
        errors: [{ field: email ? 'email' : 'phone', message: 'Email or phone already in use' }]
      });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await OTP.findOneAndUpdate(
      { $or: [{ email: email ? email.toLowerCase() : undefined }, { phone }] },
      { email: email ? email.toLowerCase() : undefined, phone, otp, createdAt: Date.now() },
      { upsert: true, new: true }
    );
    if (email) {
      try {
        await transporter.sendMail({
          from: config.emailUser,
          to: email,
          subject: 'Job Padosi Signup OTP Verification',
          text: `Your OTP for signup is: ${otp}. It is valid for 5 minutes.`,
        });
      } catch (emailError) {
        console.error(`Failed to send email OTP to ${email}:`, emailError);
        return res.status(500).json({ 
          message: 'Failed to send email OTP', 
          errors: [{ field: 'email', message: 'Email service unavailable' }]
        });
      }
    } else if (phone) {
      //console.log(`SMS OTP ${otp} would be sent to ${phone}`);
    }
    res.json({ message: `OTP sent to your ${email ? 'email' : 'phone'}` });
  } catch (error) {
    console.error(`Signup OTP request error:`, error);
    res.status(500).json({ 
      message: 'Failed to send OTP', 
      errors: [{ field: email ? 'email' : 'phone', message: 'Internal server error' }]
    });
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { email, phone, otp } = req.body;
    //console.log('Verify OTP body:', req.body); // Debug log
    if (!otp || (!email && !phone)) {
      return res.status(400).json({ 
        message: 'OTP and either email or phone are required',
        errors: [{ field: 'otp', message: 'OTP and either email or phone are required' }]
      });
    }
    const otpRecord = await OTP.findOne({ 
      $or: [
        email ? { email: { $regex: `^${email}$`, $options: 'i' }, otp } : {},
        phone ? { phone, otp } : {},
      ].filter(query => Object.keys(query).length > 0)
    });
    //console.log('OTP verification check:', { email, phone, otp, otpRecord }); // Debug log
    if (!otpRecord) {
      return res.status(401).json({ 
        message: 'Invalid OTP',
        errors: [{ field: 'otp', message: 'Invalid OTP' }]
      });
    }
    // Do not delete OTP record here to allow it to be reused in signup
    res.json({
      message: 'OTP verified successfully',
      verified: true
    });
  } catch (error) {
    console.error(`OTP verification error:`, error);
    res.status(500).json({ message: 'OTP verification failed' });
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    //console.log('Fetching profile for user ID:', req.user.id); // Debug log
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email or phone not verified', errors: [{ field: 'contact', message: 'Please verify your email or phone to access your profile' }] });
    }
    res.json({ user });
  } catch (error) {
    console.error(`Profile fetch error for user ID ${req.user.id}:`, error);
    next(error);
  }
};