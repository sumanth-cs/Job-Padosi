import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Signup: Register a new user
export const signup = async (data) => {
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
    if (error.response?.data?.errors) {
      throw new Error(JSON.stringify(error.response.data));
    }
    throw error;
  }
};

// Request Signup OTP
export const requestSignupOtp = async (email) => {
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/signup/otp',
      data: { email },
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Signup OTP endpoint not found. Please check the API configuration.');
    }
    if (error.response?.data?.errors) {
      throw new Error(JSON.stringify(error.response.data));
    }
    throw error;
  }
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
    if (error.response?.status === 404) {
      throw new Error('Login endpoint not found. Please check the API configuration.');
    }
    if (error.response?.status === 401) {
      throw new Error('Invalid email or password. Please try again.');
    }
    if (error.response?.status === 403) {
      throw new Error('Email not verified. Please verify your email to log in.');
    }
    if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    }
    throw error;
  }
};

// Google Login
export const googleLogin = async (token) => {
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/google',
      data: { token },
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Google login endpoint not found. Please check the API configuration.');
    }
    if (error.response?.status === 401) {
      throw new Error('Google authentication failed. Please try again.');
    }
    throw error;
  }
};

// Request OTP
export const requestOtp = async (email) => {
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/otp/request',
      data: { email },
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('OTP request endpoint not found. Please check the API configuration.');
    }
    if (error.response?.data?.errors) {
      throw new Error(JSON.stringify(error.response.data));
    }
    throw error;
  }
};

// Verify OTP
export const verifyOtp = async (data) => {
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/otp/verify',
      data,
      toast,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('OTP verify endpoint not found. Please check the API configuration.');
    }
    if (error.response?.data?.errors) {
      throw new Error(JSON.stringify(error.response.data));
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
    if (error.response?.status === 404) {
      throw new Error('Profile endpoint not found. Please check the API configuration.');
    }
    if (error.response?.status === 401) {
      throw new Error('Session expired. Please log in again.');
    }
    if (error.response?.status === 403) {
      throw new Error('Email not verified. Please verify your email to access your profile.');
    }
    throw error;
  }
};