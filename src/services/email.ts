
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
    // Forcing a clear error when not configured is better than silent failure.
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
      // This is the critical part. We need to throw an error with the specific message from Resend.
      console.error("Failed to send email:", error);
      throw new Error(`[${error.name}] ${error.message}`);
    }

    console.log(`Email sent successfully to ${to}`, data);
    return data;
  } catch (error) {
    console.error("An unexpected error occurred while sending email:", error);
    // This will catch the error thrown above or any other network/unexpected errors.
    const message = error instanceof Error ? error.message : "An unknown error occurred in the email service.";
    throw new Error(message);
  }
}
