import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Get all users
export const getUsers = async (token) => {
  return apiRequest({
    method: 'GET',
    url: '/api/admin/users',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Delete a user
export const deleteUser = async (userId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `/api/admin/users/${userId}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get all jobs
export const getJobs = async (token) => {
  return apiRequest({
    method: 'GET',
    url: '/api/admin/jobs',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Approve or reject a job
export const approveJob = async (jobId, approved, token) => {
  return apiRequest({
    method: 'PUT',
    url: `/api/admin/jobs/${jobId}`,
    data: { approved },
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Delete a job
export const deleteJob = async (jobId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `/api/admin/jobs/${jobId}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};