import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

export const getProfile = async (token) => {
  return apiRequest({
    method: 'GET',
    url: '/api/profile',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

export const updateProfile = async (data, token) => {
  return apiRequest({
    method: 'PUT',
    url: '/api/profile',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

export const getPublicProfile = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `/api/profile/${id}`,
    toast,
  });
};

export const generateResume = async (token) => {
  return apiRequest({
    method: 'GET',
    url: '/api/resume/generate',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};