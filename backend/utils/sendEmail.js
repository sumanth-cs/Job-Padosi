import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

// Create transporter with better error handling
const createTransporter = () => {
  return nodemailer.createTransport({
    host: config.emailHost || 'smtp.gmail.com',
    port: config.emailPort || 587,
    secure: false,
    auth: {
      user: config.emailUser,
      pass: config.emailPass,
    },
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });
};

export const sendEmail = async ({ to, subject, text, html }) => {
  let transporter;
  try {
    transporter = createTransporter();
    
    // Verify connection configuration
    await transporter.verify();
    console.log('Email server connection verified');

    const mailOptions = {
      from: `"Job Padosi" <${config.emailUser}>`,
      to,
      subject,
      text,
      html,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}, Message ID: ${result.messageId}`);
    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    
    // More specific error messages
    if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Check your email credentials.');
    } else if (error.code === 'ECONNECTION') {
      throw new Error('Could not connect to email server. Check your network connection.');
    } else {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  } finally {
    if (transporter) {
      transporter.close();
    }
  }
};