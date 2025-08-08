import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

export const getProfile = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'profile',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

export const updateProfile = async (data, token) => {
  return apiRequest({
    method: 'PUT',
    url: 'profile',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

export const getPublicProfile = async (id) => {
  return apiRequest({
    method: 'GET',
    url: `profile/${id}`,
    toast,
  });
};

export const generateResume = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'profile',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};