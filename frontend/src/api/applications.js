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

// Delete an application
export const deleteApplication = async (applicationId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `applications/${applicationId}`,
    headers: { Authorization: `Bearer ${token}` },
  });
};