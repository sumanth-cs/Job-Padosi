import axios from 'axios';

// API client for profile-related requests
const API = axios.create({
  baseURL: '/api/profile',
});

// Get authenticated user's profile
export const getProfile = async () => {
  const response = await API.get('/');
  return response.data;
};

// Update authenticated user's profile
export const updateProfile = async (data, token) => {
  const response = await API.put('/', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get public profile by ID
export const getPublicProfile = async (id) => {
  const response = await API.get(`/${id}`);
  return response.data;
};