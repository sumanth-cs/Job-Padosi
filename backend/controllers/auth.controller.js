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

export const signup = async (req, res, next) => {
  try {
    const {
      email,
      otp,
      name,
      password,
      role,
      companyName,
      companyLogoUrl,
      description,
      industry,
      size,
      website,
      socialLinks,
    } = req.body;

    const errors = [];

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      errors.push({ field: 'email', message: 'A valid email is required' });
    }
    if (!otp) {
      errors.push({ field: 'otp', message: 'OTP is required' });
    }
    if (!name || name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Name is required and must be at least 2 characters' });
    }
    if (!password || password.length < 6) {
      errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }
    if (!['jobseeker', 'employer'].includes(role)) {
      errors.push({ field: 'role', message: 'Role must be either "jobseeker" or "employer"' });
    }

    if (role === 'employer') {
      if (!companyName || companyName.trim().length === 0) {
        errors.push({ field: 'companyName', message: 'Company name is required for employers' });
      }
      if (!companyLogoUrl || !/^https?:\/\/.+$/.test(companyLogoUrl)) {
        errors.push({ field: 'companyLogoUrl', message: 'A valid company logo URL is required (e.g., https://example.com/logo.png)' });
      }
      if (!description || description.trim().length === 0) {
        errors.push({ field: 'description', message: 'Company description is required for employers' });
      }
      if (!industry || industry.trim().length === 0) {
        errors.push({ field: 'industry', message: 'Industry is required for employers' });
      }
      if (!['1-10', '11-50', '51-200', '201-500', '501+'].includes(size)) {
        errors.push({ field: 'size', message: 'Company size must be one of: 1-10, 11-50, 51-200, 201-500, 501+' });
      }
      if (website && !/^https?:\/\/.+$/.test(website)) {
        errors.push({ field: 'website', message: 'Website must be a valid URL (e.g., https://example.com)' });
      }
      if (socialLinks) {
        if (socialLinks.linkedin && !/^https?:\/\/.+$/.test(socialLinks.linkedin)) {
          errors.push({ field: 'socialLinks.linkedin', message: 'LinkedIn URL must be valid (e.g., https://linkedin.com/company/example)' });
        }
        if (socialLinks.twitter && !/^https?:\/\/.+$/.test(socialLinks.twitter)) {
          errors.push({ field: 'socialLinks.twitter', message: 'Twitter URL must be valid (e.g., https://twitter.com/example)' });
        }
      }
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      errors.push({ field: 'email', message: 'Email already in use' });
    }

    const otpRecord = await OTP.findOne({ email, otp });
    if (!otpRecord) {
      errors.push({ field: 'otp', message: 'Invalid OTP' });
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      isVerified: true, // Mark as verified after OTP
      companyName: role === 'employer' ? companyName : undefined,
      companyLogoUrl: role === 'employer' ? companyLogoUrl : undefined,
      description: role === 'employer' ? description : undefined,
      industry: role === 'employer' ? industry : undefined,
      size: role === 'employer' ? size : undefined,
      website: website || undefined,
      socialLinks: socialLinks || { linkedin: undefined, twitter: undefined },
    });

    await user.save();
    await OTP.deleteOne({ email, otp }); // Clean up OTP

    const token = generateToken(user._id, user.role);

    res.status(201).json({ message: 'User created successfully', token });
  } catch (error) {
    console.error(`Signup error for email:`, error.message);
    next(error);
  }
};

export const requestSignupOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'A valid email is required', errors: [{ field: 'email', message: 'A valid email is required' }] });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use', errors: [{ field: 'email', message: 'Email already in use' }] });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await OTP.findOneAndUpdate(
      { email },
      { email, otp, createdAt: Date.now() },
      { upsert: true, new: true }
    );

    const mailOptions = {
      from: config.emailUser,
      to: email,
      subject: 'Job Padosi Signup OTP Verification',
      text: `Your OTP for signup is: ${otp}. It is valid for 5 minutes.`,
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error(`Signup OTP request error for email:`, error.message);
    res.status(500).json({ message: 'Failed to send OTP' });
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email not verified', errors: [{ field: 'email', message: 'Please verify your email to log in' }] });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
      token,
    });
  } catch (error) {
    console.error(`Login error for email:`, error.message);
    next(error);
  }
};

export const googleLogin = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: config.googleClientId,
    });

    const { sub, email, name } = ticket.getPayload();

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        name,
        email,
        role: 'jobseeker',
        googleId: sub,
        isVerified: true, // Google accounts are auto-verified
      });
      await user.save();
    } else if (!user.googleId) {
      user.googleId = sub;
      user.isVerified = true; // Auto-verify if linking Google
      await user.save();
    }

    const jwtToken = generateToken(user._id, user.role);

    res.json({
      message: 'Google login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
      token: jwtToken,
    });
  } catch (error) {
    console.error(`Google login error:`, error.message);
    res.status(401).json({ message: 'Google authentication failed' });
    next(error);
  }
};

export const requestOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'A valid email is required', errors: [{ field: 'email', message: 'A valid email is required' }] });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found', errors: [{ field: 'email', message: 'User not found' }] });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email not verified', errors: [{ field: 'email', message: 'Please verify your email to log in' }] });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await OTP.findOneAndUpdate(
      { email },
      { email, otp, createdAt: Date.now() },
      { upsert: true, new: true }
    );

    const mailOptions = {
      from: config.emailUser,
      to: email,
      subject: 'Job Padosi OTP Verification',
      text: `Your OTP for login is: ${otp}. It is valid for 5 minutes.`,
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error(`OTP request error for email:`, error.message);
    res.status(500).json({ message: 'Failed to send OTP' });
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required', errors: [{ field: 'otp', message: 'Email and OTP are required' }] });
    }

    const otpRecord = await OTP.findOne({ email, otp });
    if (!otpRecord) {
      return res.status(401).json({ message: 'Invalid OTP', errors: [{ field: 'otp', message: 'Invalid OTP' }] });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found', errors: [{ field: 'email', message: 'User not found' }] });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email not verified', errors: [{ field: 'email', message: 'Please verify your email to log in' }] });
    }

    await OTP.deleteOne({ email, otp });

    const token = generateToken(user._id, user.role);

    res.json({
      message: 'OTP verified successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
      token,
    });
  } catch (error) {
    console.error(`OTP verification error for email:`, error.message);
    res.status(500).json({ message: 'OTP verification failed' });
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email not verified', errors: [{ field: 'email', message: 'Please verify your email to access your profile' }] });
    }
    res.json({ user });
  } catch (error) {
    console.error(`Profile fetch error for user ID ${req.user.id}:`, error.message);
    next(error);
  }
};