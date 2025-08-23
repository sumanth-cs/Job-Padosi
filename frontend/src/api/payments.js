import { apiRequest } from '../utils/apiHelpers';

export const createCheckoutSession = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'payments/checkout',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: true,
    customErrorMessage: 'Failed to create payment session'
  });
};

export const getPayments = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'payments',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const getPaymentConfig = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'payments/config',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const updatePaymentConfig = async (data, token) => {
  return apiRequest({
    method: 'PUT',
    url: 'payments/config',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Payment settings updated',
    showToastOnError: true,
    customErrorMessage: 'Failed to update payment settings'
  });
};