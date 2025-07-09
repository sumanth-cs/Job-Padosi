import Message from '../models/message.model.js';
import User from '../models/user.model.js';
import { body, validationResult } from 'express-validator';
import { sendEmail } from '../utils/sendEmail.js';

// Validation middleware for sending messages
export const validateMessage = [
  body('receiverId').isMongoId().withMessage('Invalid receiver ID'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Message content is required')
    .isLength({ min: 1 })
    .withMessage('Message content cannot be empty'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Send a message and notify receiver via email
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user.id; // From auth middleware

    // Verify sender and receiver exist
    const [sender, receiver] = await Promise.all([
      User.findById(senderId),
      User.findById(receiverId),
    ]);
    if (!sender) {
      return res.status(404).json({ message: 'Sender not found' });
    }
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }
    if (senderId === receiverId) {
      return res.status(400).json({ message: 'Cannot send message to yourself' });
    }

    // Create message
    const message = new Message({
      senderId,
      receiverId,
      content,
    });
    await message.save();

    // Send email notification to receiver
    const emailContent = `
      You have received a new message on Job Padosi from ${sender.name}:
      
      "${content}"
      
      Log in to reply: http://localhost:5173/messages
    `;
    await sendEmail({
      to: receiver.email,
      subject: 'New Message on Job Padosi',
      text: emailContent,
    });

    res.status(201).json({ message: 'Message sent successfully', data: message });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get conversation between two users
export const getConversation = async (req, res) => {
  try {
    const { userId } = req.query;
    const currentUserId = req.user.id; // From auth middleware

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get messages between users
    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId },
      ],
    })
      .populate('senderId', 'name')
      .populate('receiverId', 'name')
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Mark a message as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id; // From auth middleware

    // Find message and verify receiver
    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    if (message.receiverId.toString() !== currentUserId) {
      return res.status(403).json({ message: 'Not authorized to mark this message as read' });
    }

    // Update read status
    message.read = true;
    await message.save();

    res.json({ message: 'Message marked as read', data: message });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};