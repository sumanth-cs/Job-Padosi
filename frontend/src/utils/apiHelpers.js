import axios from 'axios';
import { toast as sonnerToast } from '../components/ui/sonner';

// Use the exact same domain as the frontend
const getApiBaseURL = () => {
  if (window.location.hostname === 'www.jobpadosi.com') {
    return 'https://www.jobpadosi.com/api';
  }
  if (window.location.hostname === 'jobpadosi.com') {
    return 'https://jobpadosi.com/api';
  }
  return 'http://localhost:5000/api';
};

const apiClient = axios.create({
  baseURL: getApiBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for CORS with credentials
  timeout: 15000,
});

// apiClient.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
    
//     // Add origin header to help with CORS debugging
//     config.headers['X-Requested-With'] = 'XMLHttpRequest';
//     config.headers['X-Origin'] = window.location.origin;
    
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

// frontend/src/utils/apiHelpers.js - Update request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Remove X-Origin header as it's causing CORS issues
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    // Remove this line: config.headers['X-Origin'] = window.location.origin;
    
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
    // Handle validation errors specifically
    if (responseData.message.includes('validation failed')) {
      const fieldErrors = responseData.message.match(/Path `([^`]+)`[^.]+\.([^.]+)/g);
      if (fieldErrors) {
        const formattedErrors = fieldErrors.map((err) => {
          const [, field, errorMsg] = err.match(/Path `([^`]+)`[^.]+\.([^.]+)/);
          return `${field.charAt(0).toUpperCase() + field.slice(1)}: ${errorMsg}`;
        });
        message = 'Validation error';
        description = formattedErrors.join('; ');
      } else {
        message = responseData.message.replace(/Error: /g, '').replace(/validation failed: /g, '');
      }
    } else {
      message = responseData.message.replace(/Error: /g, '');
    }
  }

  sonnerToast.error(message, {
    description,
    duration: 4000,
    action: { label: 'Close', onClick: () => {} },
  });

  // Return error details for frontend validation
  return { message, description, status };
};

export const apiRequest = async ({
  method,
  url,
  data,
  headers = {},
  showToastOnSuccess = false,
  successMessage = null,
  showToastOnError = true,
  customErrorMessage = null,
}) => {
  try {
    const cleanUrl = url.replace(/^\/+/, '');
    
    // Check if data is FormData and adjust headers
    const finalHeaders = { ...headers };
    if (data instanceof FormData) {
      finalHeaders['Content-Type'] = 'multipart/form-data';
    }

    const response = await apiClient.request({
      method,
      url: cleanUrl,
      data,
      headers: finalHeaders,
    });
    if (showToastOnSuccess && successMessage) {
      sonnerToast.success(successMessage, {
        duration: 3000,
        action: { label: 'Close', onClick: () => {} },
      });
    }
    return response.data;
  } catch (error) {
    if (showToastOnError) {
      const errorDetails = handleApiError(error, customErrorMessage);
      throw { ...error, details: errorDetails };
    }
    throw error;
  }
};