import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Apply to a job
export const applyJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: '/api/applications',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get applications (job seeker or employer)
export const getApplications = async (query, token) => {
  return apiRequest({
    method: 'GET',
    url: `/api/applications/?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Update application status
export const updateApplicationStatus = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `/api/applications/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};