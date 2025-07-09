import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

// API client for payment-related requests
const API = axios.create({
  baseURL: '/api/payments',
});

// Create a checkout session
export const createCheckoutSession = async (data) => {
  const { token } = useAuth();
  const response = await API.post('/checkout', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get payment history
export const getPayments = async () => {
  const { token } = useAuth();
  const response = await API.get('/', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};