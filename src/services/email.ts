
'use server';

/**
 * @fileOverview Email service for sending notifications.
 */

import { Resend } from 'resend';
import { z } from 'zod';

const EmailSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  body: z.string(),
});
export type Email = z.infer<typeof EmailSchema>;

// Initialize Resend with the API key from environment variables.
// The `if` condition is to prevent Resend from throwing an error during `next build`
// when the environment variable might not be available.
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// On the free tier, Resend requires emails to be sent from a verified domain.
const SENDER_EMAIL = "gradtwin.janavi@gmail.com"; 

/**
 * Sends an email using the configured email service provider.
 * @param {Email} email The email object containing to, subject, and body.
 */
export async function sendEmail({ to, subject, body }: Email) {
  if (!resend || !process.env.RESEND_API_KEY) {
    const errorMessage = "Email service is not configured. The RESEND_API_KEY is missing from your environment variables. Please add it to your .env file.";
    console.error(errorMessage);
    // In a real app, you might not want to show a mock email, but for debugging this is useful.
     console.log(`
      --------------------
      📧 MOCK EMAIL (NOT SENT) 📧
      To: ${to}
      From: ${SENDER_EMAIL}
      Subject: ${subject}
      Body:
      ${body}
      --------------------
    `);
    // Throwing an error here so the UI can catch it.
    throw new Error(errorMessage);
  }
  
  try {
    const { data, error } = await resend.emails.send({
      from: SENDER_EMAIL,
      to: to,
      subject: subject,
      html: body,
    });

    if (error) {
      console.error("Failed to send email:", error);
      // Throw a new error with the specific message from the email provider.
      throw new Error(`[${error.name}] ${error.message}`);
    }

    console.log(`Email sent successfully to ${to}`, data);
    return data;
  } catch (e: unknown) {
     console.error("An unexpected error occurred while sending email:", e);
     // Ensure a clear message is thrown if an error occurs.
    const message = e instanceof Error ? e.message : "An unknown error occurred in the email service.";
    throw new Error(message);
  }
}
