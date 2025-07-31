import Message from '../models/message.model.js';
     import User from '../models/user.model.js';
     import Application from '../models/application.model.js';
     import Job from '../models/job.model.js';
     import { body, validationResult } from 'express-validator';
     import { sendEmail } from '../utils/sendEmail.js';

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

     export const sendMessage = async (req, res) => {
       try {
         const { receiverId, content } = req.body;
         const senderId = req.user.id;
         console.log('sendMessage called with:', { senderId, receiverId, content });

         // Verify sender and receiver exist
         const [sender, receiver] = await Promise.all([
           User.findById(senderId),
           User.findById(receiverId),
         ]);
         if (!sender) {
           console.log('Sender not found:', senderId);
           return res.status(404).json({ message: 'Sender not found' });
         }
         if (!receiver) {
           console.log('Receiver not found:', receiverId);
           return res.status(404).json({ message: 'Receiver not found' });
         }
         if (senderId === receiverId) {
           return res.status(400).json({ message: 'Cannot send message to yourself' });
         }

         // Check if messaging is allowed
         const isEmployer = sender.role === 'employer';
         console.log('Checking application for:', { isEmployer, senderId, receiverId });
         const jobIds = await Job.find({ companyId: isEmployer ? senderId : receiverId }).distinct('_id');
         console.log('Found job IDs:', jobIds);
         const application = await Application.findOne({
           jobId: { $in: jobIds },
           applicantId: isEmployer ? receiverId : senderId,
         });
         if (!application) {
           console.log('No application found for:', { jobIds, applicantId: isEmployer ? receiverId : senderId });
           return res.status(403).json({ message: 'Messaging not allowed: No application relationship exists' });
         }

         // Create message
         const message = new Message({
           senderId,
           receiverId,
           content,
         });
         await message.save();
         console.log('Message saved:', message._id);

         // Send email notification (non-critical)
         try {
           const emailContent = `
             You have received a new message on Job Padosi from ${sender.name}:
             "${content}"
             Log in to reply: ${process.env.FRONTEND_URL}/messages
           `;
           await sendEmail({
             to: receiver.email,
             subject: 'New Message on Job Padosi',
             text: emailContent,
           });
           console.log('Email sent to:', receiver.email);
         } catch (emailError) {
           console.error('Failed to send email notification:', {
             message: emailError.message,
             to: receiver.email,
           });
           // Continue execution instead of throwing
         }

         res.status(201).json({ message: 'Message sent successfully', data: message });
       } catch (error) {
         console.error('Error in sendMessage:', {
           message: error.message,
           stack: error.stack,
           senderId: req.user?.id,
           receiverId: req.body?.receiverId,
         });
         res.status(500).json({ message: 'Server error', error: error.message });
       }
     };

     export const getConversation = async (req, res) => {
       try {
         const { userId } = req.query;
         const currentUserId = req.user.id;

         const user = await User.findById(userId);
         if (!user) {
           return res.status(404).json({ message: 'User not found' });
         }

         const isEmployer = req.user.role === 'employer';
         const application = await Application.findOne({
           jobId: { $in: await Job.find({ companyId: isEmployer ? currentUserId : userId }).distinct('_id') },
           applicantId: isEmployer ? userId : currentUserId,
         });
         if (!application) {
           return res.status(403).json({ message: 'Messaging not allowed: No application relationship exists' });
         }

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
         console.error('Error in getConversation:', error);
         res.status(500).json({ message: 'Server error', error: error.message });
       }
     };

     export const markAsRead = async (req, res) => {
       try {
         const { id } = req.params;
         const currentUserId = req.user.id;

         const message = await Message.findById(id);
         if (!message) {
           return res.status(404).json({ message: 'Message not found' });
         }
         if (message.receiverId.toString() !== currentUserId) {
           return res.status(403).json({ message: 'Not authorized to mark this message as read' });
         }

         message.read = true;
         await message.save();

         res.json({ message: 'Message marked as read', data: message });
       } catch (error) {
         console.error('Error in markAsRead:', error);
         res.status(500).json({ message: 'Server error', error: error.message });
       }
     };

     export const getConversations = async (req, res) => {
       try {
         const currentUserId = req.user.id;
         const isEmployer = req.user.role === 'employer';

         const applications = await Application.find({
           [isEmployer ? 'jobId' : 'applicantId']: {
             $in: isEmployer
               ? await Job.find({ companyId: currentUserId }).distinct('_id')
               : currentUserId,
           },
           applicantId: isEmployer ? { $ne: currentUserId } : currentUserId,
         })
           .populate('jobId', 'title companyId')
           .populate('applicantId', 'name');

         const userIds = [...new Set(
           applications.map(app => isEmployer ? app.applicantId._id : app.jobId.companyId)
         )];

         const conversations = await Promise.all(userIds.map(async (userId) => {
           const lastMessage = await Message.findOne({
             $or: [
               { senderId: currentUserId, receiverId: userId },
               { senderId: userId, receiverId: currentUserId },
             ],
           })
             .sort({ createdAt: -1 })
             .populate('senderId', 'name')
             .populate('receiverId', 'name');

           const unreadCount = await Message.countDocuments({
             senderId: userId,
             receiverId: currentUserId,
             read: false,
           });

           const user = await User.findById(userId).select('name');
           return {
             userId: userId.toString(),
             userName: user ? user.name : 'Unknown',
             lastMessage: lastMessage ? lastMessage.content : '',
             lastMessageTime: lastMessage ? lastMessage.createdAt : null,
             unreadCount,
           };
         }));

         conversations.sort((a, b) => {
           const timeA = a.lastMessageTime ? new Date(a.lastMessageTime) : new Date(0);
           const timeB = b.lastMessageTime ? new Date(b.lastMessageTime) : new Date(0);
           return timeB - timeA;
         });

         res.json({ conversations });
       } catch (error) {
         console.error('Error in getConversations:', error);
         res.status(500).json({ message: 'Server error', error: error.message });
       }
     };