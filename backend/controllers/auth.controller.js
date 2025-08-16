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
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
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
      const rawEmail = req.body.email;
      if (!rawEmail) {
        return res.status(400).json({ success: false, message: 'Email is required' });
      }
      const email = rawEmail.trim().toLowerCase();

      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User with this email already exists' });
      }

      // Generate + upsert OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await OTP.findOneAndUpdate(
        { email, purpose: 'signup' },
        { email, otp, expiresAt, purpose: 'signup', verified: false },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      // Send OTP email
      await transporter.sendMail({
        from: `"Job Padosi" <${config.emailUser}>`,
        to: email,
        subject: 'Your Signup OTP for Job Padosi',
        text: `Your OTP for signup is ${otp}. It is valid for 10 minutes.`,
        html: `<p>Your OTP for signup is <strong>${otp}</strong>. It is valid for 10 minutes.</p>`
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

  // async verifyOtp(req, res) {
  //   try {
  //     let { email, phone, otp, firebaseUid, isSignup } = req.body;
  //     console.log("VerifyOtp request body:", req.body);

  //     if (email) {
  //       email = email.toLowerCase().trim();  // 👈 normalize email
  //     }

  //     console.log("Normalized email:", email);

  //     if (!email && !phone) {
  //       return res.status(400).json({
  //         success: false,
  //         message: 'Email or phone is required',
  //       });
  //     }

  //     if (!otp && !firebaseUid) {
  //       return res.status(400).json({
  //         success: false,
  //         message: 'OTP or Firebase UID is required',
  //       });
  //     }

  //     const allOtps = await OTP.find({ email: email });
  //     console.log("All OTPs for email:", allOtps);


  //     if (email && otp) {
  //       let otpRecord = await OTP.findOne({
  //         email,
  //         purpose: isSignup ? 'signup' : 'login',
  //         verified: false
  //       });
  //       console.log("First query result:", otpRecord);

  //       if (!otpRecord) {
  //         otpRecord = await OTP.findOne({
  //           email,
  //           purpose: isSignup ? 'signup' : 'login'
  //         });
  //         console.log("Second query result:", otpRecord);
  //       }

  //       // if (!otpRecord) {
  //       //   return res.status(400).json({
  //       //     success: false,
  //       //     message: 'OTP not found. Please request a new OTP.',
  //       //   });
  //       // }

  //       if (otpRecord.otp !== otp) {
  //         return res.status(400).json({ success: false, message: 'Invalid OTP' });
  //       }

  //       if (otpRecord.expiresAt < new Date()) {
  //         return res.status(400).json({ success: false, message: 'OTP expired' });
  //       }

  //       otpRecord.verified = true;
  //       await otpRecord.save();

  //       return res.status(200).json({
  //         success: true,
  //         message: 'OTP verified successfully',
  //         data: { verified: true }
  //       });
  //     }

  //     return res.status(400).json({ success: false, message: 'Invalid verification request' });
  //   } catch (error) {
  //     console.error('Verify OTP error:', error);
  //     res.status(500).json({ success: false, message: error.message || 'Error verifying OTP' });
  //   }
  // }
  async verifyOtp(req, res) {
    try {
      let { email, phone, otp, firebaseUid, isSignup, purpose } = req.body;
      console.log("VerifyOtp request body:", req.body);

      email = email?.toLowerCase().trim();
      if (!email && !phone) {
        return res.status(400).json({ success: false, message: 'Email or phone is required' });
      }

      // PHONE + Firebase branch
      if (phone && firebaseUid) {
        try {
          const userRecord = await admin.auth().getUser(firebaseUid);
          if (!userRecord || userRecord.phoneNumber !== phone) {
            return res.status(400).json({ success: false, message: 'Invalid Firebase phone verification' });
          }
          await User.updateOne({ phone }, { $set: { isPhoneVerified: true } });
          return res.status(200).json({
            success: true,
            message: 'Phone verified successfully',
            data: { verified: true }
          });
        } catch (err) {
          console.error('Firebase verify error:', err);
          return res.status(400).json({ success: false, message: 'Invalid Firebase UID' });
        }
      }

      // EMAIL + code branch
      if (!otp) {
        return res.status(400).json({ success: false, message: 'OTP is required' });
      }

      const purposes = purpose
        ? [purpose]
        : (typeof isSignup === 'boolean' ? [isSignup ? 'signup' : 'login'] : ['signup', 'login']);

      // look for the newest unverified OTP first
      let otpRecord = await OTP.findOne({
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        purpose: { $in: purposes },
        verified: false,
      }).sort({ createdAt: -1 });

      console.log("Query result (unverified):", otpRecord);

      // fallback: any matching purpose (in case verified flag was toggled oddly)
      if (!otpRecord) {
        otpRecord = await OTP.findOne({
          ...(email ? { email } : {}),
          ...(phone ? { phone } : {}),
          purpose: { $in: purposes },
        }).sort({ createdAt: -1 });
        console.log("Query result (any):", otpRecord);
      }

      if (!otpRecord) {
        return res.status(400).json({
          success: false,
          message: 'OTP not found. Please request a new OTP.',
        });
      }

      if (otpRecord.expiresAt <= new Date()) {
        return res.status(400).json({ success: false, message: 'OTP expired' });
      }

      if (otpRecord.otp !== otp) {
        return res.status(400).json({ success: false, message: 'Invalid OTP' });
      }

      otpRecord.verified = true;
      await otpRecord.save();

      // mark user email verified on success (optional, but common)
      if (email) {
        await User.updateOne({ email }, { $set: { isVerified: true } });
      }

      return res.status(200).json({
        success: true,
        message: 'OTP verified successfully',
        data: { verified: true },
      });
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({ success: false, message: error.message || 'Error verifying OTP' });
    }
  }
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