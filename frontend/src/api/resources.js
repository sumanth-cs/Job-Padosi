import { apiRequest } from '../utils/apiHelpers';

// Get resources (optionally filtered by category)
export const getResources = async (category = '') => {
  return apiRequest({
    method: 'GET',
    url: category ? `resources?category=${category}` : 'resources',
  });
};