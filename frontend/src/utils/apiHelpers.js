import axios from 'axios';
import { toast } from '../components/ui/sonner';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Handle API errors with toast notifications
export const handleApiError = (error, toast) => {
  const message = error.response?.data?.message || error.message || 'An error occurred';
  toast({
    title: 'Error',
    description: message,
    variant: 'destructive',
  });
  throw error;
};

// Generic API request function
export const apiRequest = async ({ method, url, data, headers = {}, toast }) => {
  try {
    const response = await apiClient.request({
      method,
      url,
      data,
      headers,
    });
    return response.data;
  } catch (error) {
    handleApiError(error, toast);
  }
};