import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Signup: Register a new user
export const signup = async (data) => {
  return apiRequest({
    method: 'POST',
    url: 'auth/signup',
    data,
    toast,
  });
};

// Login: Authenticate user and get token
export const login = async (data) => {
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/login',
      data,
      toast,
    });
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Invalid email or password. Please try again.');
    }
    if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    }
    throw error;
  }
};

// Get Profile: Fetch authenticated user's profile
export const getProfile = async (token) => {
  try {
    return await apiRequest({
      method: 'GET',
      url: 'auth/profile',
      headers: { Authorization: `Bearer ${token}` },
      toast,
    });
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Session expired. Please log in again.');
    }
    throw error;
  }
};