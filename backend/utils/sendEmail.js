import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

const transporter = nodemailer.createTransport({
  host: config.emailHost || 'smtp.gmail.com',
  port: config.emailPort || 587,
  secure: false,
  auth: {
    user: config.emailUser,
    pass: config.emailPass,
  },
});

export const sendEmail = async ({ to, subject, text }) => {
  try {
    const mailOptions = {
      from: config.emailUser,
      to,
      subject,
      text,
    };
    await transporter.sendMail(mailOptions);
    //////console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};