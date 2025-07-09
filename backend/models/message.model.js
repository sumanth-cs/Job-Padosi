import mongoose from 'mongoose';

// Define the Message schema
const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender ID is required'],
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Receiver ID is required'],
  },
  content: {
    type: String,
    trim: true,
    required: [true, 'Message content is required'],
    minlength: [1, 'Message content cannot be empty'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  read: {
    type: Boolean,
    default: false,
  },
});

// Create and export the Message model
export default mongoose.model('Message', messageSchema);