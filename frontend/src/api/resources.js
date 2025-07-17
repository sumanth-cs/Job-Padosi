import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Get resources (optionally filtered by category)
export const getResources = async (category = '') => {
  return apiRequest({
    method: 'GET',
    url: category ? `/api/resources/?category=${category}` : '/api/resources',
    toast,
  });
};