import axios from 'axios';

// API client for application-related requests
const API = axios.create({
  baseURL: '/api/applications',
});

// Apply to a job
export const applyJob = async (data, token) => {
  const response = await API.post('/', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get applications (job seeker or employer)
export const getApplications = async (query) => {
  const response = await API.get(`/?${new URLSearchParams(query).toString()}`);
  return response.data;
};

// Update application status
export const updateApplicationStatus = async (id, data, token) => {
  const response = await API.put(`/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};