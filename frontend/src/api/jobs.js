import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Search jobs with filters
export const searchJobs = async (query) => {
  return apiRequest({
    method: 'GET',
    url: `/api/jobs/?${query}`,
    toast,
  });
};

// Get job by ID
export const getJobById = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `/api/jobs/${id}`,
    toast,
  });
};

// Create a new job
export const createJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: '/api/jobs',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Update a job
export const updateJob = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `/api/jobs/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};