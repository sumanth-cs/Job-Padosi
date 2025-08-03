import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Create a checkout session
export const createCheckoutSession = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'payments/checkout',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get payment history
export const getPayments = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'payments',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};