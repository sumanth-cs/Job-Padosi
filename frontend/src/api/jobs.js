import axios from 'axios';

// API client for job-related requests
const API = axios.create({
  baseURL: '/api/jobs',
});

// Search jobs with filters
export const searchJobs = async (query) => {
  const response = await API.get(`/?${query}`);
  return response.data;
};

// Get job by ID
export const getJobById = async (id) => {
  const response = await API.get(`/${id}`);
  return response.data;
};

// Create a new job
export const createJob = async (data, token) => {
  const response = await API.post('/', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Update a job
export const updateJob = async (id, data, token) => {
  const response = await API.put(`/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};