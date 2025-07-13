import axios from 'axios';

// API client for authentication-related requests
const API = axios.create({
  baseURL: '/api/auth',
});

// Signup: Register a new user
export const signup = async (data) => {
  try {
    const response = await API.post('/signup', data);
    return response.data;
  } catch (error) {
    // Pass detailed error information from backend
    throw new Error(JSON.stringify(error.response?.data || { message: 'Signup failed' }));
  }
};

// Login: Authenticate user and get token
export const login = async (data) => {
  try {
    const response = await API.post('/login', data);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

// Get Profile: Fetch authenticated user's profile
export const getProfile = async (token) => {
  const response = await API.get('/profile', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};