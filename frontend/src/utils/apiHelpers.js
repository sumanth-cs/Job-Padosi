// baseURL: import.meta.env.VITE_API_URL || 'https://job-padosi-website-91cb.onrender.com/api',
import axios from 'axios';
import { toast as sonnerToast } from '../components/ui/sonner';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const handleApiError = (error, customMessage = null) => {
  const responseData = error.response?.data;
  const status = error.response?.status;
  let message = customMessage || 'Something went wrong';
  let description = 'Please try again.';

  if (status === 401) {
    message = 'Session expired';
    description = 'Please log in again to continue.';
  } else if (status === 403) {
    message = 'Access denied';
    description = 'You don\'t have permission to perform this action.';
  } else if (status === 404) {
    message = 'Not found';
    description = 'The requested item could not be found.';
  } else if (status === 500) {
    message = 'Server error';
    description = 'Please try again later.';
  } else if (responseData?.message) {
    message = responseData.message
      .replace(/Error: /g, '')
      .replace(/validation failed: /g, '')
      .replace(/Path.*/g, 'Please check your input.');
  }

  sonnerToast.error(message, {
    description,
    duration: 4000,
    action: { label: 'Close', onClick: () => { } } 
  });

  throw error;
};

export const apiRequest = async ({
  method,
  url,
  data,
  headers = {},
  showToastOnSuccess = false,
  successMessage = null,
  showToastOnError = true,
  customErrorMessage = null
}) => {
  try {
    const cleanUrl = url.replace(/^\/+/, '');
    const response = await apiClient.request({
      method,
      url: cleanUrl,
      data,
      headers,
    });
    if (showToastOnSuccess && successMessage) {
      sonnerToast.success(successMessage, {
        duration: 3000,
        action: { label: 'Close', onClick: () => { } } 
      });
    }
    return response.data;
  } catch (error) {
    if (showToastOnError) {
      handleApiError(error, customErrorMessage);
    }
    throw error;
  }
};