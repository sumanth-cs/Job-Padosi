import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Create a review
export const createReview = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: '/api/reviews',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get reviews for a company
export const getReviews = async (companyId, token) => {
  return apiRequest({
    method: 'GET',
    url: `/api/reviews/?companyId=${companyId}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Delete a review (admin only)
export const deleteReview = async (reviewId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `/api/reviews/${reviewId}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};