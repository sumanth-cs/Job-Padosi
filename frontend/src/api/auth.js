import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Signup: Register a new user
export const signup = async (data) => {
  return apiRequest({
    method: 'POST',
    url: '/api/auth/signup',
    data,
    toast,
  });
};

// Login: Authenticate user and get token
export const login = async (data) => {
  return apiRequest({
    method: 'POST',
    url: '/api/auth/login',
    data,
    toast,
  });
};

// Get Profile: Fetch authenticated user's profile
export const getProfile = async (token) => {
  return apiRequest({
    method: 'GET',
    url: '/api/auth/profile',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};