import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Apply to a job
export const applyJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'applications',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get applications (job seeker or employer)
export const getApplications = async (query = {}, token) => {
  // Remove empty jobId to avoid unnecessary query parameter
  if (query.jobId === '') {
    delete query.jobId;
  }
  return apiRequest({
    method: 'GET',
    url: `applications?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Update application status
export const updateApplicationStatus = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `applications/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};