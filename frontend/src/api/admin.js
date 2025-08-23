import { apiRequest } from '../utils/apiHelpers';

export const getAnalytics = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'admin/analytics',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const getUsers = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/users?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const updateUserStatus = async (userId, status, token) => {
  return apiRequest({
    method: 'PUT',
    url: `admin/users/${userId}/status`,
    data: { status },
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'User status updated',
    showToastOnError: true,
    customErrorMessage: 'Failed to update user status'
  });
};

export const deleteUser = async (userId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `admin/users/${userId}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'User deleted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to delete user'
  });
};

export const getJobs = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/jobs?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const approveJob = async (jobId, approved, token) => {
  return apiRequest({
    method: 'PUT',
    url: `admin/jobs/${jobId}/approve`,
    data: { approved },
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: `Job ${approved ? 'approved' : 'rejected'} successfully`,
    showToastOnError: true,
    customErrorMessage: 'Failed to update job status'
  });
};

export const deleteJob = async (jobId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `admin/jobs/${jobId}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Job deleted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to delete job'
  });
};

export const getReports = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/reports?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const resolveReport = async (reportId, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `admin/reports/${reportId}/resolve`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Report resolved successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to resolve report'
  });
};

export const blacklistCompany = async (companyId, token) => {
  return apiRequest({
    method: 'POST',
    url: `admin/companies/${companyId}/blacklist`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Company blacklisted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to blacklist company'
  });
};

export const getReviews = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/reviews?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const deleteReview = async (reviewId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `admin/reviews/${reviewId}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Review deleted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to delete review'
  });
};

export const getApplications = async (token, query = {}) => {
  return apiRequest({
    method: 'GET',
    url: `admin/applications?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};