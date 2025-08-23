import { apiRequest } from '../utils/apiHelpers';

export const sendMessage = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'messages',
    data,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnSuccess: true,
    successMessage: 'Message sent',
    showToastOnError: true,
    customErrorMessage: 'Failed to send message'
  });
};

export const getConversation = async (userId, token, page = 1, limit = 20) => {
  return apiRequest({
    method: 'GET',
    url: `messages/?userId=${userId}&page=${page}&limit=${limit}`,
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const markAsRead = async (messageId, token) => {
  return apiRequest({
    method: 'PUT',
    url: `messages/${messageId}/read`,
    data: {},
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};

export const getConversations = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'messages/conversations',
    headers: { Authorization: `Bearer ${token}` },
    showToastOnError: false
  });
};