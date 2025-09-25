import axios from 'axios';

// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_URL = import.meta.env.VITE_API_URL || 'https://jobpadosi.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Remove the global toast interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    return Promise.reject(error);
  },
);

export const signup = async (data) => {
  return api.post('/auth/signup', data);
};

export const login = async (data) => {
  return api.post('/auth/login', data);
};

export const googleLogin = async (data) => {
  return api.post('/auth/google', data);
};

export const requestSignupOtp = async (data) => {
  return api.post('/auth/request-signup-otp', data);
};

export const requestLoginOtp = async (data) => {
  return api.post('/auth/request-login-otp', data);
};

export const verifyOtp = async (data) => {
  return api.post('/auth/otp/verify', data);
};

export const getProfile = async (token) => {
  return api.get('/auth/profile', {
    headers: { Authorization: `Bearer ${token}` },
  });
};