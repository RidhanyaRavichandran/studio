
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
// If you have a verified domain, you can use your own email address.
// For development and testing without a verified domain, use "onboarding@resend.dev".
const SENDER_EMAIL = "onboarding@resend.dev"; 

/**
 * Sends an email using the configured email service provider.
 * If the service is not configured, it logs a mock email to the console.
 * @param {Email} email The email object containing to, subject, and body.
 */
export async function sendEmail({ to, subject, body }: Email) {
  // If Resend is not configured, run in "mock" mode.
  if (!resend || !process.env.RESEND_API_KEY) {
    const errorMessage = "Email service is not configured. The RESEND_API_KEY is missing or invalid. Please add it to your .env file to send real emails.";
    console.error(errorMessage);
    
    // Log a detailed mock email to the console for debugging purposes.
    console.log(`
      --------------------
      📧 MOCK EMAIL (NOT SENT) 📧
      Reason: ${errorMessage}

      To: ${to}
      From: ${SENDER_EMAIL}
      Subject: ${subject}
      
      Body:
      ${body}
      --------------------
    `);
    
    // Throw a clear error to be caught by the UI.
    throw new Error(errorMessage);
  }
  
  // Try sending a real email with Resend.
  try {
    const { data, error } = await resend.emails.send({
      from: SENDER_EMAIL,
      to: to,
      subject: subject,
      html: body,
    });

    if (error) {
      // If Resend's API returns an error, log it and throw a detailed message.
      console.error("Failed to send email via Resend:", error);
      throw new Error(`[${error.name}] ${error.message}`);
    }

    console.log(`Email sent successfully to ${to}`, data);
    return data;
  } catch (e: unknown) {
     // Catch any other unexpected errors during the process.
     console.error("An unexpected error occurred while sending email:", e);
    const message = e instanceof Error ? e.message : "An unknown error occurred in the email service.";
    throw new Error(message);
  }
}
