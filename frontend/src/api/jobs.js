import { apiRequest } from '../utils/apiHelpers';

export const searchJobs = async (filters = {}) => {
  return apiRequest({
    method: 'GET',
    url: `jobs?${new URLSearchParams(filters).toString()}`,
    showToastOnError: false
  });
};

export const getJobById = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `jobs/${id}`,
    showToastOnError: false
  });
};

export const getFeaturedJobs = async () => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/featured',
    showToastOnError: false
  });
};

export const createJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'jobs',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Job posted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to post job'
  });
};

export const updateJob = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `jobs/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Job updated successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to update job'
  });
};

export const deleteJob = async (id, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `jobs/${id}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Job deleted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to delete job'
  });
};

export const getEmployerJobs = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/employer/jobs',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const getSimilarJobs = async (jobId, token) => {
  return apiRequest({
    method: 'GET',
    url: `jobs/${jobId}/similar`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const saveJob = async (jobId, token) => {
  return apiRequest({
    method: 'POST',
    url: `jobs/${jobId}/save`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Job saved successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to save job'
  });
};

export const submitReport = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'jobs/report',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Report submitted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to submit report'
  });
};

export const getSavedJobs = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/saved',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const removeSavedJob = async (jobId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `jobs/${jobId}/unsave`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Job removed from saved list',
    showToastOnError: true,
    customErrorMessage: 'Failed to remove saved job'
  });
};

export const applyForJob = async (jobId, data, token) => {
  return apiRequest({
    method: 'POST',
    url: `jobs/${jobId}/apply`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Application submitted successfully!',
    showToastOnError: true,
    customErrorMessage: 'Failed to submit application'
  });
};