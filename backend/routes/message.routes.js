import express from 'express';
import { sendMessage, getConversation, markAsRead, getConversations, validateMessage } from '../controllers/message.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Send a message
router.post('/', validateMessage, sendMessage);

// Get conversation with a user
router.get('/', getConversation);

// Get all conversations
router.get('/conversations', getConversations);

// Mark a message as read
router.put('/:id/read', markAsRead);

export default router;