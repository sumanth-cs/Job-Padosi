import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

// Create transporter with alternative configurations
const createTransporter = () => {
  console.log('Email configuration:', {
    host: config.emailHost,
    port: config.emailPort,
    user: config.emailUser,
    hasPassword: !!config.emailPass
  });

  // Try different configurations for Render
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465, // Use SSL port instead of 587
    secure: true, // Use SSL
    auth: {
      user: config.emailUser,
      pass: config.emailPass,
    },
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 30000,
    debug: true,
    logger: true
  });
};

export const sendEmail = async ({ to, subject, text, html }) => {
  let transporter;
  try {
    console.log(`Attempting to send email to: ${to}`);
    console.log(`Using email user: ${config.emailUser}`);
    
    transporter = createTransporter();
    
    // Verify connection configuration with longer timeout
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
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      throw new Error('Could not connect to email server. The hosting provider may block SMTP connections. Try using a different email service or port.');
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