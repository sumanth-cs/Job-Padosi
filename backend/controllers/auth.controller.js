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
// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert({
//       projectId: process.env.FIREBASE_PROJECT_ID || '',
//       privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
//       clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
//     }),
//   });
// }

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
        emailVerified = false,
      } = req.body;

      // Normalize inputs
      const normalizedEmail = email?.toLowerCase().trim();
      const normalizedPhone = phone?.startsWith('+') ? phone : phone ? `+${phone}` : undefined;

      // Validate inputs
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format',
        });
      }
      if (normalizedPhone && !/^\+\d{10,15}$/.test(normalizedPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be in E.164 format (e.g., +919876543210)',
        });
      }
      if (!password || password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters',
        });
      }

      // Check for existing user
      const existingUserConditions = [];
      if (normalizedEmail) existingUserConditions.push({ email: normalizedEmail });
      if (normalizedPhone) existingUserConditions.push({ phone: normalizedPhone });

      if (existingUserConditions.length > 0) {
        const existingUser = await User.findOne({ $or: existingUserConditions });
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: 'User with this email or phone already exists',
          });
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Prepare user data
      const userData = {
        name,
        email: normalizedEmail,
        phone: normalizedPhone || undefined,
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
        isVerified: emailVerified,
      };

      // Create user
      const user = new User(userData);
      await user.save();

      // Generate JWT token
      const token = generateToken(user._id, user.role);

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

      // Normalize email
      const normalizedEmail = email?.toLowerCase().trim();
      if (!normalizedEmail || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required',
        });
      }

      // Find user by email
      const user = await User.findOne({ email: normalizedEmail }).select('+password');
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

      // Check if user is verified
      if (!user.isVerified) {
        return res.status(403).json({
          success: false,
          message: 'Please verify your email or phone before logging in',
        });
      }

      // Generate JWT token
      const token = generateToken(user._id, user.role);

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
      if (!credential) {
        return res.status(400).json({
          success: false,
          message: 'Google credential is required',
        });
      }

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
          email: email.toLowerCase().trim(),
          googleId,
          role: 'jobseeker',
          isVerified: true,
        });
        await user.save();
      } else if (!user.googleId) {
        // Link Google ID to existing user
        user.googleId = googleId;
        user.isVerified = true;
        await user.save();
      }

      // Generate JWT token
      const token = generateToken(user._id, user.role);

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
      const { email, phone } = req.body;
      const normalizedEmail = email?.toLowerCase().trim();
      const normalizedPhone = phone?.startsWith('+') ? phone : phone ? `+${phone}` : undefined;

      if (!normalizedEmail && !normalizedPhone) {
        return res.status(400).json({
          success: false,
          message: 'Email or phone is required',
        });
      }

      // Validate email if provided
      if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format',
        });
      }

      // Validate phone if provided
      if (normalizedPhone && !/^\+\d{10,15}$/.test(normalizedPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be in E.164 format (e.g., +919876543210)',
        });
      }

      // Check for existing user
      const existingUserConditions = [];
      if (normalizedEmail) existingUserConditions.push({ email: normalizedEmail });
      if (normalizedPhone) existingUserConditions.push({ phone: normalizedPhone });

      if (existingUserConditions.length > 0) {
        const existingUser = await User.findOne({ $or: existingUserConditions });
        if (existingUser) {
          //console.log('Existing user found:', { email: normalizedEmail, phone: normalizedPhone, user: existingUser });
          return res.status(400).json({
            success: false,
            message: 'User with this email or phone already exists',
          });
        }
      } else {
        console.warn('No valid email or phone provided for OTP request');
        return res.status(400).json({
          success: false,
          message: 'Email or phone is required',
        });
      }

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store OTP
      await OTP.findOneAndUpdate(
        normalizedEmail
          ? { email: normalizedEmail, purpose: 'signup' }
          : { phone: normalizedPhone, purpose: 'signup' },
        {
          email: normalizedEmail || undefined,
          phone: normalizedPhone || undefined,
          otp,
          expiresAt,
          purpose: 'signup',
          verified: false,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );

      // Send OTP
      if (normalizedEmail) {
        await transporter.sendMail({
          from: `"Job Padosi" <${config.emailUser}>`,
          to: normalizedEmail,
          subject: 'Your Signup OTP for Job Padosi',
          text: `Your OTP for signup is ${otp}. It is valid for 10 minutes.`,
          html: `<p>Your OTP for signup is <strong>${otp}</strong>. It is valid for 10 minutes.</p>`,
        });
      }

      res.status(200).json({
        success: true,
        message: `OTP sent to ${normalizedEmail ? 'email' : 'phone'}`,
      });
    } catch (error) {
      console.error('Request signup OTP error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error sending OTP',
      });
    }
  },

  async requestLoginOtp(req, res) {
    try {
      const { email, phone } = req.body;
      const normalizedEmail = email?.toLowerCase().trim();
      const normalizedPhone = phone?.startsWith('+') ? phone : phone ? `+${phone}` : undefined;

      if (!normalizedEmail && !normalizedPhone) {
        return res.status(400).json({
          success: false,
          message: 'Email or phone is required',
        });
      }

      // Validate email if provided
      if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format',
        });
      }

      // Validate phone if provided
      if (normalizedPhone && !/^\+\d{10,15}$/.test(normalizedPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid phone number format',
        });
      }

      // Check if user exists
      const userConditions = [];
      if (normalizedEmail) userConditions.push({ email: normalizedEmail });
      if (normalizedPhone) userConditions.push({ phone: normalizedPhone });

      if (userConditions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Email or phone is required',
        });
      }

      const user = await User.findOne({ $or: userConditions });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store OTP
      await OTP.findOneAndUpdate(
        normalizedEmail
          ? { email: normalizedEmail, purpose: 'login' }
          : { phone: normalizedPhone, purpose: 'login' },
        {
          email: normalizedEmail || undefined,
          phone: normalizedPhone || undefined,
          otp,
          expiresAt,
          purpose: 'login',
          verified: false,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );

      // Send OTP
      if (normalizedEmail) {
        await transporter.sendMail({
          from: `"Job Padosi" <${config.emailUser}>`,
          to: normalizedEmail,
          subject: 'Your Login OTP for Job Padosi',
          text: `Your OTP for login is ${otp}. It is valid for 10 minutes.`,
          html: `<p>Your OTP for login is <strong>${otp}</strong>. It is valid for 10 minutes.</p>`,
        });
      }

      res.status(200).json({
        success: true,
        message: `OTP sent to ${normalizedEmail ? 'email' : 'phone'}`,
      });
    } catch (error) {
      console.error('Request login OTP error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error sending OTP',
      });
    }
  },

  async verifyOtp(req, res) {
    try {
      const { email, phone, otp, firebaseUid, purpose } = req.body;
      const normalizedEmail = email?.toLowerCase().trim();
      const normalizedPhone = phone?.startsWith('+') ? phone : phone ? `+${phone}` : undefined;

      if (!normalizedEmail && !normalizedPhone) {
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

      // Handle phone OTP with Firebase
      // if (normalizedPhone && firebaseUid) {
      //   try {
      //     const userRecord = await admin.auth().getUser(firebaseUid);
      //     if (!userRecord || userRecord.phoneNumber !== normalizedPhone) {
      //       return res.status(400).json({
      //         success: false,
      //         message: 'Invalid Firebase phone verification',
      //       });
      //     }

      //     // Update user verification status
      //     const user = await User.findOneAndUpdate(
      //       { phone: normalizedPhone },
      //       { $set: { isVerified: true, firebaseUid } },
      //       { new: true },
      //     );
      //     if (!user) {
      //       return res.status(404).json({
      //         success: false,
      //         message: 'User not found',
      //       });
      //     }

      //     // Generate token for login purpose
      //     if (purpose === 'login') {
      //       const token = generateToken(user._id, user.role);
      //       return res.status(200).json({
      //         success: true,
      //         message: 'Phone verified and logged in successfully',
      //         data: {
      //           user: { id: user._id, email: user.email, role: user.role },
      //           token,
      //         },
      //       });
      //     }

      //     return res.status(200).json({
      //       success: true,
      //       message: 'Phone verified successfully',
      //       data: { verified: true },
      //     });
      //   } catch (error) {
      //     console.error('Firebase verify error:', error);
      //     return res.status(400).json({
      //       success: false,
      //       message: error.message || 'Invalid Firebase UID',
      //     });
      //   }
      // }

      // Handle email OTP
      if (!otp) {
        return res.status(400).json({
          success: false,
          message: 'OTP is required for email verification',
        });
      }

      // Find OTP record
      const otpRecord = await OTP.findOne({
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        purpose: purpose || { $in: ['signup', 'login'] },
        verified: false,
      }).sort({ createdAt: -1 });

      if (!otpRecord) {
        return res.status(400).json({
          success: false,
          message: 'OTP not found. Please request a new OTP.',
        });
      }

      if (otpRecord.otp !== otp) {
        return res.status(400).json({
          success: false,
          message: 'Invalid OTP',
        });
      }

      if (otpRecord.expiresAt <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'OTP expired',
        });
      }

      // Mark OTP as verified
      otpRecord.verified = true;
      await otpRecord.save();

      // Update user verification status
      const user = await User.findOneAndUpdate(
        normalizedEmail ? { email: normalizedEmail } : { phone: normalizedPhone },
        { $set: { isVerified: true } },
        { new: true },
      );

      if (!user && purpose === 'login') {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Generate token for login purpose
      if (purpose === 'login' && user) {
        const token = generateToken(user._id, user.role);
        return res.status(200).json({
          success: true,
          message: 'OTP verified and logged in successfully',
          data: {
            user: { id: user._id, email: user.email, role: user.role },
            token,
          },
        });
      }

      return res.status(200).json({
        success: true,
        message: 'OTP verified successfully',
        data: { verified: true },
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
      return res.status(400).json({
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