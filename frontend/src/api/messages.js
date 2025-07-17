import { apiRequest } from '../utils/apiHelpers';
import { toast } from '../components/ui/sonner';

// Send a message
export const sendMessage = async (data, token) => {
  return apiRequest({
    method: 'POST',
    url: '/api/messages',
    data,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get conversation with a user
export const getConversation = async (userId, token) => {
  return apiRequest({
    method: 'GET',
    url: `/api/messages/?userId=${userId}`,
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Mark a message as read
export const markAsRead = async (messageId, token) => {
  return apiRequest({
    method: 'PUT',
    url: `/api/messages/${messageId}/read`,
    data: {},
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};

// Get all conversations
export const getConversations = async (token) => {
  return apiRequest({
    method: 'GET',
    url: '/api/messages',
    headers: { Authorization: `Bearer ${token}` },
    toast,
  });
};