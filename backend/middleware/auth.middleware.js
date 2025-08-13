import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/user.model.js';

// In backend/middleware/auth.middleware.js
export const protect = async (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }
  const authHeader = req.headers.authorization;
  console.log('Authorization header received:', authHeader); // Debug log
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) {
    console.log('No token provided in request'); // Debug log
    return res.status(401).json({ message: 'No token provided', error: 'Missing or invalid Authorization header' });
  }
  try {
    console.log('Verifying token:', token); // Debug log
    const decoded = jwt.verify(token, config.jwtSecret);
    console.log('Decoded JWT:', decoded); // Debug log
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      console.log('User not found for ID:', decoded.id); // Debug log
      return res.status(401).json({ message: 'User not found', error: 'Invalid user ID in token' });
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    console.error('Token verification error:', error.message, error.stack);
    return res.status(401).json({ message: 'Invalid token', error: error.message });
  }
};

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};