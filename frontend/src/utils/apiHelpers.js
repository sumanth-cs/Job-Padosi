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
    if (token && config.url.includes('auth/profile')) {
      config.headers.Authorization = `Bearer ${token}`;
      //console.log('Attaching token to request:', token); // Debug log
    }
    //console.log('API Request:', config.method.toUpperCase(), config.url, config.data); // Debug log
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error); // Debug log
    return Promise.reject(error);
  }
);

export const handleApiError = (error) => {
  const responseData = error.response?.data;
  const message = responseData?.message || error.message || 'An unexpected error occurred';
  const errors = responseData?.errors ? JSON.stringify(responseData.errors) : null;
  console.error('API Error:', { message, errors, status: error.response?.status, data: responseData });
  sonnerToast.error(message, {
    description: errors || 'Please try again or contact support if the issue persists.',
    duration: 5000,
    action: { label: 'Close', onClick: () => {} },
  });
  throw error;
};

export const apiRequest = async ({ method, url, data, headers = {} }) => {
  try {
    const cleanUrl = url.replace(/^\/+/, '');
    //console.log('Sending API request:', { method, url: cleanUrl, data, headers }); // Debug log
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