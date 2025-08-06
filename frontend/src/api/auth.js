import { apiRequest } from '../utils/apiHelpers';

export const signup = async (data) => {
  //console.log('Signup request payload:', data); // Debug log
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/signup',
      data,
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

export const requestSignupOtp = async (data) => {
  //console.log('Request signup OTP payload:', data); // Debug log
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/signup/otp',
      data,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Failed to send OTP');
    }
    if (error.response?.data?.errors) {
      throw new Error(JSON.stringify(error.response.data));
    }
    throw error;
  }
};

export const login = async (data) => {
  //console.log('Login request payload:', data); // Debug log
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/login',
      data,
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

export const googleLogin = async (token) => {
  //console.log('Google login token:', token); // Debug log
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/google',
      data: { token },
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

export const requestOtp = async (data) => {
  //console.log('Request OTP payload:', data); // Debug log
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/otp/request',
      data,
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

export const verifyOtp = async (data) => {
  //console.log('Verify OTP payload:', data); // Debug log
  try {
    return await apiRequest({
      method: 'POST',
      url: 'auth/otp/verify',
      data,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Invalid OTP or user not found');
    }
    throw error;
  }
};

export const getProfile = async (token) => {
  //console.log('Token sent to /api/auth/profile:', token); // Debug log
  try {
    return await apiRequest({
      method: 'GET',
      url: 'auth/profile',
      headers: { Authorization: `Bearer ${token}` },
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