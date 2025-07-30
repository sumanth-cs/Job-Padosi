import { apiRequest } from '../utils/apiHelpers';

// Search jobs with filters
export const searchJobs = async ({ keywords, location, jobType, jobTypes, experienceLevels, page = 1, limit = 10 }) => {
  const queryParams = new URLSearchParams();
  if (keywords) queryParams.set('keywords', keywords);
  if (location) queryParams.set('location', location);
  if (jobType) queryParams.set('jobType', jobType);
  if (jobTypes) queryParams.set('jobTypes', jobTypes.join(','));
  if (experienceLevels) queryParams.set('experienceLevels', experienceLevels.join(','));
  queryParams.set('page', page);
  queryParams.set('limit', limit);
  return apiRequest({
    method: 'GET',
    url: `jobs?${queryParams.toString()}`,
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
    url: `applications`, // Use applications endpoint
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

// Get employer's jobs
export const getEmployerJobs = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'jobs/employer/jobs',
    headers: { Authorization: `Bearer ${token}` },
  });
};