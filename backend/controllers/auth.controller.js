import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import nodemailer from 'nodemailer';
import admin from 'firebase-admin';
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

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID || '',
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') || '',
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    }),
  });
}

const authController = {
  async signup(req, res) {
    try {
      const {
        name,
        email,
        phone,
        password,
        role,
        workStatus,
        companyName,
        companyLogoUrl,
        description,
        industry,
        size,
        website,
        socialLinks,
        tags,
        profilePhotoUrl,
        bio,
        contactInfo,
        skills,
        education,
        experience,
        projects,
        certifications,
        resumeUrl,
      } = req.body;

      // Validate phone number format (E.164)
      if (phone && !/^\+\d{10,15}$/.test(phone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be in E.164 format (e.g., +919876543210)',
        });
      }

      // Check for existing user
      const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email or phone already exists',
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Prepare user data
      const userData = {
        name,
        email,
        phone: phone || undefined,
        password: hashedPassword,
        role,
        workStatus: role === 'jobseeker' ? workStatus : undefined,
        companyName: role === 'employer' ? companyName : undefined,
        companyLogoUrl: role === 'employer' ? companyLogoUrl : undefined,
        description: role === 'employer' ? description : undefined,
        industry: role === 'employer' ? industry : undefined,
        size: role === 'employer' ? size : undefined,
        website: website || undefined,
        socialLinks: socialLinks || undefined,
        tags: role === 'employer' ? tags : [],
        profilePhotoUrl: profilePhotoUrl || undefined,
        bio: bio || '',
        contactInfo: contactInfo || undefined,
        skills: role === 'jobseeker' ? skills || [] : [],
        education: role === 'jobseeker' ? education || [] : [],
        experience: role === 'jobseeker' ? experience || [] : [],
        projects: role === 'jobseeker' ? projects || [] : [],
        certifications: role === 'jobseeker' ? certifications || [] : [],
        resumeUrl: role === 'jobseeker' ? resumeUrl || undefined : undefined,
        isVerified: false, // Will be updated after OTP verification
      };

      // Create user
      const user = new User(userData);
      await user.save();

      // Generate JWT token
      const token = generateToken(user._id);

      res.status(201).json({
        success: true,
        message: 'User registered successfully. Please verify your email or phone.',
        data: { user: { id: user._id, email: user.email, role: user.role }, token },
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error registering user',
      });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
      }

      // Generate JWT token
      const token = generateToken(user._id);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: { user: { id: user._id, email: user.email, role: user.role }, token },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error logging in',
      });
    }
  },

  async googleLogin(req, res) {
    try {
      const { credential } = req.body;

      // Verify Google token
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: config.googleClientId,
      });
      const payload = ticket.getPayload();
      const { email, sub: googleId, name } = payload;

      // Check for existing user
      let user = await User.findOne({ $or: [{ email }, { googleId }] });
      if (!user) {
        // Create new user
        user = new User({
          name,
          email,
          googleId,
          role: 'jobseeker', // Default role
          isVerified: true, // Google login implies verified email
        });
        await user.save();
      } else if (!user.googleId) {
        // Link Google ID to existing user
        user.googleId = googleId;
        user.isVerified = true;
        await user.save();
      }

      // Generate JWT token
      const token = generateToken(user._id);

      res.status(200).json({
        success: true,
        message: 'Google login successful',
        data: { user: { id: user._id, email: user.email, role: user.role }, token },
      });
    } catch (error) {
      console.error('Google login error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error with Google login',
      });
    }
  },

  async requestSignupOtp(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists',
        });
      }

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP
      await OTP.findOneAndUpdate(
        { email, purpose: 'signup' },
        { otp, expiresAt },
        { upsert: true }
      );

      // Send OTP email
      await transporter.sendMail({
        from: `"Job Padosi" <${config.emailUser}>`,
        to: email,
        subject: 'Your Signup OTP for Job Padosi',
        text: `Your OTP for signup is ${otp}. It is valid for 10 minutes.`,
      });

      res.status(200).json({
        success: true,
        message: 'OTP sent to email',
      });
    } catch (error) {
      console.error('Request signup OTP error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error sending OTP',
      });
    }
  },

  async verifyOtp(req, res) {
    try {
      const { email, phone, otp, firebaseUid, isSignup } = req.body;

      if (!email && !phone) {
        return res.status(400).json({
          success: false,
          message: 'Email or phone is required',
        });
      }

      if (!otp && !firebaseUid) {
        return res.status(400).json({
          success: false,
          message: 'OTP or Firebase UID is required',
        });
      }

      let user;
      if (phone && firebaseUid) {
        // Phone verification via Firebase
        user = await User.findOne({ phone });
        if (!user && isSignup) {
          // For signup, user may not exist yet
          user = new User({ phone, firebaseUid, role: 'jobseeker' });
        } else if (!user) {
          return res.status(400).json({
            success: false,
            message: 'User with this phone number does not exist',
          });
        }

        // Update Firebase UID and verification status
        user.firebaseUid = firebaseUid;
        user.isVerified = true;
        await user.save();

        // Generate JWT token
        const token = generateToken(user._id);

        return res.status(200).json({
          success: true,
          message: 'Phone verified successfully',
          data: { user: { id: user._id, email: user.email, phone: user.phone, role: user.role }, token },
        });
      } else if (email && otp) {
        // Email OTP verification
        const otpRecord = await OTP.findOne({ email, purpose: isSignup ? 'signup' : 'login' });
        if (!otpRecord) {
          return res.status(400).json({
            success: false,
            message: 'OTP not found or expired',
          });
        }

        if (otpRecord.otp !== otp || otpRecord.expiresAt < new Date()) {
          return res.status(400).json({
            success: false,
            message: 'Invalid or expired OTP',
          });
        }

        user = await User.findOne({ email });
        if (!user && isSignup) {
          // For signup, user may not exist yet
          user = new User({ email, role: 'jobseeker' });
        } else if (!user) {
          return res.status(400).json({
            success: false,
            message: 'User with this email does not exist',
          });
        }

        user.isVerified = true;
        await user.save();

        // Delete used OTP
        await OTP.deleteOne({ email, purpose: isSignup ? 'signup' : 'login' });

        // Generate JWT token
        const token = generateToken(user._id);

        return res.status(200).json({
          success: true,
          message: 'Email verified successfully',
          data: { user: { id: user._id, email: user.email, role: user.role }, token },
        });
      }

      return res.status(400).json({
        success: false,
        message: 'Invalid verification request',
      });
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error verifying OTP',
      });
    }
  },
};

export default authController;

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching user profile',
    });
  }
};