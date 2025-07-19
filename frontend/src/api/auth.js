import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Signup: Register a new user
export const signup = async (data) => {
  //console.log('Sending signup request:', data);
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/signup',
      data,
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Signup endpoint not found. Please check the API configuration.');
    }
    throw error;
  }
};

// Login: Authenticate user and get token
export const login = async (data) => {
  //console.log('Sending login request:', data);
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/login',
      data,
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Login endpoint not found. Please check the API configuration.');
    }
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
  //console.log('Fetching profile with token:', token);
  try {
    return await apiRequest({
      method: 'GET',
      url: 'auth/profile',
      headers: { Authorization: `Bearer ${token}` },
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Profile endpoint not found. Please check the API configuration.');
    }
    if (error.response?.status === 401) {
      throw new Error('Session expired. Please log in again.');
    }
    throw error;
  }
};