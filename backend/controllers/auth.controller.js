import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import nodemailer from 'nodemailer';
import admin from 'firebase-admin';
import User from '../models/user.model.js';
import OTP from '../models/otp.model.js';
import { generateToken } from '../utils/generateToken.js';
import { config } from '../config/env.js';
import { sendEmail } from '../utils/sendEmail.js';
import { sendEmailViaResend } from '../utils/resendEmail.js';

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

// Phone normalization function - MOVED OUTSIDE THE CONTROLLER
const normalizePhone = (phone) => {
  if (!phone) return undefined;
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If it's a 10-digit number, assume it's Indian and add +91
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }
  
  // If it starts with 91 and is 12 digits, add +
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned}`;
  }
  
  // If it already has +, return as is
  if (phone.startsWith('+')) {
    return phone;
  }
  
  // For other cases, add + (fallback)
  return `+${cleaned}`;
};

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
      const normalizedPhone = normalizePhone(phone);

      // Validate inputs
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format',
        });
      }

      if (!normalizedPhone || !/^\+\d{9,15}$/.test(normalizedPhone)) {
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
      const existingUser = await User.findOne({
        $or: [
          { email: normalizedEmail },
          { phone: normalizedPhone }
        ]
      });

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
        email: normalizedEmail,
        phone: normalizedPhone,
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
        message: 'User registered successfully. Please verify your email.',
        data: { user: { id: user._id, email: user.email, phone: user.phone, role: user.role }, token },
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
      const { email, phone, password } = req.body;

      // Validate input
      if ((!email && !phone) || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email/phone and password are required',
        });
      }

      // Build query based on provided identifier
      let query = {};
      if (email) {
        query.email = email.toLowerCase().trim();
      } else if (phone) {
        const normalizedPhone = normalizePhone(phone);
        query.phone = normalizedPhone;
      }

      // Find user by email or phone
      const user = await User.findOne(query).select('+password');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email/phone or password',
        });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email/phone or password',
        });
      }

      // Check if user is verified
      if (!user.isVerified) {
        return res.status(403).json({
          success: false,
          message: 'Please verify your email before logging in',
        });
      }

      // Generate JWT token
      const token = generateToken(user._id, user.role);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user._id,
            email: user.email,
            phone: user.phone,
            role: user.role
          },
          token
        },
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
      const normalizedPhone = normalizePhone(phone);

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
      if (normalizedPhone && !/^\+\d{9,15}$/.test(normalizedPhone)) {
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
          return res.status(400).json({
            success: false,
            message: 'User with this email or phone already exists',
          });
        }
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

      // Send OTP via email (for both email and phone verification)
      if (normalizedEmail) {
        try {
          await sendEmailViaResend({
            to: normalizedEmail,
            subject: 'Your Verification OTP for Job Padosi',
            text: `Your OTP for verification is ${otp}. It is valid for 10 minutes. This OTP verifies both your email and phone number.`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Job Padosi Verification</h2>
          <p>Your OTP for verification is: <strong style="font-size: 24px; color: #fec02d;">${otp}</strong></p>
          <p>This OTP is valid for 10 minutes and verifies both your email address and phone number.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">Job Padosi Team</p>
        </div>
      `,
          });
        } catch (error) {
          console.error('Email sending failed:', error);
          // Fall back to regular email if Resend fails
          try {
            await sendEmail({ to: normalizedEmail, subject: 'Your OTP', text: `Your OTP is ${otp}` });
          } catch (fallbackError) {
            console.error('Fallback email also failed:', fallbackError);
          }
        }
      }

      res.status(200).json({
        success: true,
        message: `OTP sent to ${normalizedEmail ? 'email' : 'phone'}`,
        data: {
          verificationMethod: normalizedEmail ? 'email' : 'phone',
          identifier: normalizedEmail || normalizedPhone
        }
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
      const normalizedPhone = normalizePhone(phone);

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
      if (normalizedPhone && !/^\+\d{9,15}$/.test(normalizedPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be in E.164 format (e.g., +919876543210)',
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
        try {
          await sendEmailViaResend({
            to: normalizedEmail,
            subject: 'Your Verification OTP for Job Padosi',
            text: `Your OTP for verification is ${otp}. It is valid for 10 minutes. This OTP verifies both your email and phone number.`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Job Padosi Verification</h2>
          <p>Your OTP for verification is: <strong style="font-size: 24px; color: #fec02d;">${otp}</strong></p>
          <p>This OTP is valid for 10 minutes and verifies both your email address and phone number.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">Job Padosi Team</p>
        </div>
      `,
          });
        } catch (error) {
          console.error('Email sending failed:', error);
          // Fall back to regular email if Resend fails
          try {
            await sendEmail({ to: normalizedEmail, subject: 'Your OTP', text: `Your OTP is ${otp}` });
          } catch (fallbackError) {
            console.error('Fallback email also failed:', fallbackError);
          }
        }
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
      const normalizedPhone = normalizePhone(phone);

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