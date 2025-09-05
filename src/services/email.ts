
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

const SENDER_EMAIL = "onboarding@resend.dev"; // Resend's default sending email for free tier

/**
 * Sends an email using the configured email service provider.
 * @param {Email} email The email object containing to, subject, and body.
 */
export async function sendEmail({ to, subject, body }: Email) {
  if (!resend || !process.env.RESEND_API_KEY) {
    const errorMessage = "Email service is not configured. The RESEND_API_KEY is missing from your environment variables. Please add it to your .env file.";
    console.error(errorMessage);
    // In a development environment, you might just log the email to the console.
    console.log(`
      --------------------
      📧 MOCK EMAIL (NOT SENT) 📧
      To: ${to}
      Subject: ${subject}
      Body:
      ${body}
      --------------------
    `);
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
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log(`Email sent successfully to ${to}`, data);
  } catch (error) {
    console.error("An unexpected error occurred while sending email:", error);
    // Depending on the desired behavior, you might want to throw the error
    // to let the calling function know that the email failed to send.
    const message = error instanceof Error ? error.message : 'An unknown error occurred.';
    throw new Error(`Failed to send email. ${message}`);
  }
}
