import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

// Create transporter with better error handling
const createTransporter = () => {
  console.log('Email configuration:', {
    host: config.emailHost,
    port: config.emailPort,
    user: config.emailUser,
    hasPassword: !!config.emailPass // Don't log actual password
  });

  return nodemailer.createTransport({
    host: config.emailHost || 'smtp.gmail.com',
    port: config.emailPort || 587,
    secure: false,
    auth: {
      user: config.emailUser,
      pass: config.emailPass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });
};

export const sendEmail = async ({ to, subject, text, html }) => {
  let transporter;
  try {
    console.log(`Attempting to send email to: ${to}`);
    console.log(`Using email user: ${config.emailUser}`);
    
    transporter = createTransporter();
    
    // Verify connection configuration
    console.log('Verifying email connection...');
    await transporter.verify();
    console.log('Email server connection verified successfully');

    const mailOptions = {
      from: `"Job Padosi" <${config.emailUser}>`,
      to,
      subject,
      text,
      html,
    };

    console.log('Sending email...');
    const result = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}, Message ID: ${result.messageId}`);
    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    console.error('Error details:', {
      code: error.code,
      command: error.command,
      response: error.response
    });
    
    // More specific error messages
    if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Check your email credentials.');
    } else if (error.code === 'ECONNECTION') {
      throw new Error('Could not connect to email server. Check your network connection.');
    } else if (error.code === 'EMESSAGE') {
      throw new Error('Message processing failed. Check email content.');
    } else {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  } finally {
    if (transporter) {
      transporter.close();
    }
  }
};