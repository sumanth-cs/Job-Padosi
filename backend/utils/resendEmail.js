import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmailViaResend = async ({ to, subject, text, html }) => {
  try {
    console.log(`Sending email via Resend to: ${to}`);
    
    const { data, error } = await resend.emails.send({
      // Use your verified domain instead of resend.dev
      from: 'Job Padosi <noreply@jobpadosi.com>',
      // Alternative if the above doesn't work:
      // from: 'Job Padosi <onboarding@jobpadosi.com>',
      to: [to],
      subject: subject,
      text: text,
      html: html,
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error(`Resend API error: ${error.message}`);
    }

    console.log('Email sent successfully via Resend:', data);
    return data;
  } catch (error) {
    console.error('Error sending email via Resend:', error);
    throw new Error(`Failed to send email via Resend: ${error.message}`);
  }
};