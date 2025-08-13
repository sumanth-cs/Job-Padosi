import { apiRequest } from '../utils/apiHelpers';

// Get analytics data
export const getAnalytics = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'admin/analytics',
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get all users with pagination and filtering
export const getUsers = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/users?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Update user status
export const updateUserStatus = async (userId, status, token) => {
  return apiRequest({
    method: 'PUT',
    url: `admin/users/${userId}/status`,
    data: { status },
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

// Get all jobs with pagination
export const getJobs = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/jobs?${new URLSearchParams(query).toString()}`,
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

// Get reviews
export const getReviews = async (query = {}, token) => {
  return apiRequest({
    method: 'GET',
    url: `admin/reviews?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Delete a review
export const deleteReview = async (reviewId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `admin/reviews/${reviewId}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get payment configuration
export const getPaymentConfig = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'admin/payment-config',
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Update payment configuration
export const updatePaymentConfig = async (data, token) => {
  return apiRequest({
    method: 'PUT',
    url: 'admin/payment-config',
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const getApplications = async (query = {}, token) => {
  return apiRequest({
    method: 'GET',
    url: `applications?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};