import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

// API client for review-related requests
const API = axios.create({
  baseURL: '/api/reviews',
});

// Create a review
export const createReview = async (data) => {
  const { token } = useAuth();
  const response = await API.post('/', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get reviews for a company
export const getReviews = async (companyId) => {
  const { token } = useAuth();
  const response = await API.get(`/?companyId=${companyId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Delete a review (admin only)
export const deleteReview = async (reviewId) => {
  const { token } = useAuth();
  const response = await API.delete(`/${reviewId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};