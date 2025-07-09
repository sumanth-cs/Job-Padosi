import axios from 'axios';

// API client for resource-related requests
const API = axios.create({
  baseURL: '/api/resources',
});

// Get resources (optionally filtered by category)
export const getResources = async (category = '') => {
  const response = await API.get(category ? `/?category=${category}` : '/');
  return response.data;
};