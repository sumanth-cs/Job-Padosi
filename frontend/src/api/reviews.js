import { apiRequest } from '../utils/apiHelpers';

export const createReview = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'reviews',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Review submitted successfully',
    showToastOnError: true,
    customErrorMessage: 'Failed to submit review'
  });
};

export const getReviews = async (companyId, token) => {
  return apiRequest({
    method: 'GET',
    url: `reviews/?companyId=${companyId}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const deleteReview = async (reviewId, token) => {
  return apiRequest({
    method: 'DELETE',
    url: `reviews/${reviewId}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Review deleted',
    showToastOnError: true,
    customErrorMessage: 'Failed to delete review'
  });
};