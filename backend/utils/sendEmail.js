import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

// Create nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.emailUser,
    pass: config.emailPass,
  },
});

// Send email notification
export const sendEmail = async ({ to, subject, text }) => {
  try {
    const mailOptions = {
      from: `"Job Padosi" <${config.emailUser}>`,
      to,
      subject,
      text,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Failed to send email notification');
  }
};