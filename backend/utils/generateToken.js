import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

// Generate JWT for a user
export const generateToken = (id, role) => {
  return jwt.sign({ id, role }, config.jwtSecret, {
    expiresIn: '30d', // Token expires in 30 days
  });
};