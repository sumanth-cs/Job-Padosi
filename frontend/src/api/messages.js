import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

// API client for message-related requests
const API = axios.create({
  baseURL: '/api/messages',
});

// Send a message
export const sendMessage = async (data) => {
  const { token } = useAuth();
  const response = await API.post('/', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get conversation with a user
export const getConversation = async (userId) => {
  const { token } = useAuth();
  const response = await API.get(`/?userId=${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Mark a message as read
export const markAsRead = async (messageId) => {
  const { token } = useAuth();
  const response = await API.put(`/${messageId}/read`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Get all conversations (simplified for demo, assumes backend aggregates)
export const getConversations = async () => {
  const { token } = useAuth();
  const response = await API.get('/', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};