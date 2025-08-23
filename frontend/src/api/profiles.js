import { apiRequest } from '../utils/apiHelpers';

export const getProfile = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'profile',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const updateProfile = async (data, token) => {
  return apiRequest({
    method: 'PUT',
    url: 'profile',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Profile updated successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to update profile'
  });
};

export const getPublicProfile = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `profile/${id}`,
    showToastOnError: false
  });
};

export const generateResume = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'profile',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: true,
    customErrorMessage: 'Failed to generate resume'
  });
};