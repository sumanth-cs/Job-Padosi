import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

// API client for admin-related requests
const API = axios.create({
  baseURL: '/api/admin',
});

// Get all users
export const getUsers = async () => {
  const { token } = useAuth();
  const response = await API.get('/users', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Delete a user
export const deleteUser = async (userId) => {
  const { token } = useAuth();
  const response = await API.delete(`/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get all jobs
export const getJobs = async () => {
  const { token } = useAuth();
  const response = await API.get('/jobs', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Approve or reject a job
export const approveJob = async (jobId, approved) => {
  const { token } = useAuth();
  const response = await API.put(`/jobs/${jobId}`, { approved }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Delete a job
export const deleteJob = async (jobId) => {
  const { token } = useAuth();
  const response = await API.delete(`/jobs/${jobId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};