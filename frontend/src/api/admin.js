import { apiRequest } from '../utils/apiHelpers';

// Get analytics data
export const getAnalytics = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'admin/analytics',
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get all users
export const getUsers = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'admin/users',
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Delete a user
export const deleteUser = async (userId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `admin/users/${userId}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get all jobs
export const getJobs = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'admin/jobs',
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Approve or reject a job
export const approveJob = async (jobId, approved, token) => {
  return apiRequest({
    method: 'PUT',
    url: `admin/jobs/${jobId}`,
    data: { approved },
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Delete a job
export const deleteJob = async (jobId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `admin/jobs/${jobId}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};