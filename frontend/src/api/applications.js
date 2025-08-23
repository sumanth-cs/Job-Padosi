import { apiRequest } from '../utils/apiHelpers';

export const applyJob = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'applications',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Application submitted successfully!',
    showToastOnError: true,
    customErrorMessage: 'Failed to submit application'
  });
};

export const getApplications = async (query = {}, token) => {
  return apiRequest({
    method: 'GET',
    url: `applications?${new URLSearchParams(query).toString()}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const updateApplicationStatus = async (id, data, token) => {
  return apiRequest({
    method: 'PUT',
    url: `applications/${id}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Status updated successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to update status'
  });
};

export const deleteApplication = async (applicationId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `applications/${applicationId}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Application deleted',
    showToastOnError: true,
    customErrorMessage: 'Failed to delete application'
  });
};