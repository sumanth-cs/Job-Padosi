import bcrypt from 'bcrypt';
import User from '../models/user.model.js';
import { generateToken } from '../utils/generateToken.js';

export const signup = async (req, res) => {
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

    res.status(201).json({ message: 'User created successfully', token });
  } catch (error) {
    // Handle unexpected errors (e.g., database issues)
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login: Authenticate user and return JWT
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = generateToken(user._id, user.role);

    // Return user data and token
    res.json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Profile: Return authenticated user's profile
export const getProfile = async (req, res) => {
  try {
    // req.user is set by auth middleware
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};