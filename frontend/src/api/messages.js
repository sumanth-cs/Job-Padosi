import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Send a message
export const sendMessage = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: 'messages',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get conversation with a user
export const getConversation = async (userId, token, page = 1, limit = 20) => {
  return apiRequest({
    method: 'GET',
    url: `messages/?userId=${userId}&page=${page}&limit=${limit}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Mark a message as read
export const markAsRead = async (messageId, token) => {
  return apiRequest({
    method: 'PUT',
    url: `messages/${messageId}/read`,
    data: {},
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get all conversations
export const getConversations = async (token) => {
  return apiRequest({
    method: 'GET',
    url: 'messages/conversations',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};