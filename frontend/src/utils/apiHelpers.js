import axios from 'axios';
import { toast as sonnerToast } from '../components/ui/sonner';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://job-padosi-website-91cb.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Handle API errors with toast notifications
export const handleApiError = (error) => {
  const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
  sonnerToast.error(message, {
    description: 'Please try again or contact support if the issue persists.',
    duration: 5000,
    action: { label: 'Close', onClick: () => {} },
  });
  throw error;
};

// Generic API request function
export const apiRequest = async ({ method, url, data, headers = {} }) => {
  try {
    // Ensure URL doesn't start with a slash to avoid double /api/
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
    const response = await apiClient.request({
      method,
      url: cleanUrl,
      data,
      headers,
    });
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};