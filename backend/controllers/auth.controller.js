import bcrypt from 'bcrypt';
import User from '../models/user.model.js';
import { generateToken } from '../utils/generateToken.js';
import { config } from '../config/env.js';

export const signup = async (req, res, next) => {
  try {
    const {
      name,
      email,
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

    //console.log(`Signup attempt: Email=${email}, Role=${role}`);

    // Explicit validation
    const errors = [];

    // Validate required fields for all users
    if (!name || name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Name is required and must be at least 2 characters' });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      errors.push({ field: 'email', message: 'A valid email is required' });
    }
    if (!password || password.length < 6) {
      errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }
    if (!['jobseeker', 'employer'].includes(role)) {
      errors.push({ field: 'role', message: 'Role must be either "jobseeker" or "employer"' });
    }

    // Validate employer-specific fields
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

    // Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      errors.push({ field: 'email', message: 'Email already in use' });
    }

    if (errors.length > 0) {
      //console.log(`Signup failed: Validation errors`, errors);
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      companyName: role === 'employer' ? companyName : undefined,
      companyLogoUrl: role === 'employer' ? companyLogoUrl : undefined,
      description: role === 'employer' ? description : undefined,
      industry: role === 'employer' ? industry : undefined,
      size: role === 'employer' ? size : undefined,
      website: website || undefined,
      socialLinks: socialLinks || { linkedin: undefined, twitter: undefined },
    });

    await user.save();
    const token = generateToken(user._id, user.role);

    //console.log(`Signup successful: Email=${email}, Role=${role}, ID=${user._id}`);
    res.status(201).json({ message: 'User created successfully', token });
  } catch (error) {
    console.error(`Signup error for email ${email}:`, error.message);
    next(error);
  }
};

// Login: Authenticate user and return JWT
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    //console.log(`Login attempt: Email=${email}`);

    // Validate input
    if (!email || !password) {
      //console.log(`Login failed: Missing email or password - Email=${email}`);
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      //console.log(`Login failed: User not found - Email=${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      //console.log(`Login failed: Invalid password for email=${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = generateToken(user._id, user.role);

    //console.log(`Login successful: Email=${email}, Role=${user.role}, ID=${user._id}`);
    res.json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
      token,
    });
  } catch (error) {
    console.error(`Login error for email ${email}:`, error.message);
    next(error);
  }
};

// Get Profile: Return authenticated user's profile
export const getProfile = async (req, res, next) => {
  try {
    //console.log(`Profile fetch attempt: User ID=${req.user.id}`);
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      //console.log(`Profile fetch failed: User not found - ID=${req.user.id}`);
      return res.status(400).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error(`Profile fetch error for user ID ${req.user.id}:`, error.message);
    next(error);
  }
};