import { apiRequest } from '../utils/apiHelpers';

// Search jobs with filters
export const searchJobs = async (query) => {
  return apiRequest({
    method: 'GET',
    url: `jobs?${query}`,
  });
};

// Get job by ID
export const getJobById = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `jobs/${id}`,
  });
};

// Create a new job
export const createJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'jobs',
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Update a job
export const updateJob = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `jobs/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Delete a job
export const deleteJob = async (id, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `jobs/${id}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Apply for a job
export const applyForJob = async (jobId, applicationData, token) => {
  return apiRequest({
    method: 'POST',
    url: `jobs/${jobId}/apply`,
    data: applicationData,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get featured jobs
export const getFeaturedJobs = async () => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/featured',
  });
};
