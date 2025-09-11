
'use server';

/**
 * @fileOverview This file defines a Genkit flow for sending absentee notifications.
 *
 * - sendAbsenteeNotification - A function that sends an email notification to an absent student.
 * - SendAbsenteeNotificationInput - The input type for the sendAbsenteeNotification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import nodemailer from "nodemailer";


const SendAbsenteeNotificationInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  studentEmail: z.string().email().describe('The email address of the student.'),
  date: z.string().describe('The date of absence (YYYY-MM-DD).'),
});
export type SendAbsenteeNotificationInput = z.infer<typeof SendAbsenteeNotificationInputSchema>;

export async function sendAbsenteeNotification(input: SendAbsenteeNotificationInput): Promise<void> {
  return sendAbsenteeNotificationFlow(input);
}

const emailPrompt = ai.definePrompt({
    name: 'sendAbsenteeEmailPrompt',
    input: { schema: z.object({
        ...SendAbsenteeNotificationInputSchema.shape,
        fromEmail: z.string(),
    })},
    prompt: `
      You are an administrative assistant for gradtwin.
      Your task is to draft a professional and formal email to an intern regarding their absence.

      The email should be sent from {{fromEmail}}.
      The recipient is {{studentName}} at {{studentEmail}}.
      The subject must be: "Absence Notification for {{date}}".
      
      The body of the email must:
      1. Greet the intern formally (e.g., "Dear {{studentName}},").
      2. State clearly that our records indicate they were absent on the specified date.
      3. Instruct them to reply to this email if this is an error or to provide a reason for their absence.
      4. Conclude with a professional closing, such as "Sincerely," followed by "The gradtwin Team". Do not include a personal name.

      Generate only the body of the email, not the subject or other headers.
    `,
});

const sendAbsenteeNotificationFlow = ai.defineFlow(
  {
    name: "sendAbsenteeNotificationFlow",
    inputSchema: SendAbsenteeNotificationInputSchema,
    outputSchema: z.void(),
  },
  async (input) => {
    const fromEmail = process.env.GMAIL_USER;
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

    if (!fromEmail) {
        console.error("GMAIL_USER environment variable not set.");
        throw new Error("Sender email (GMAIL_USER) is not configured in .env.local.");
    }
    if (!gmailAppPassword) {
        console.error("GMAIL_APP_PASSWORD environment variable not set.");
        throw new Error("Sender email password (GMAIL_APP_PASSWORD) is not configured in .env.local.");
    }
    
    console.log(`Generating email body for ${input.studentName}...`);
    const { text } = await emailPrompt({...input, fromEmail });
    console.log(`Email body generated.`);

    // Setup Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: fromEmail,
        pass: gmailAppPassword,
      },
    });

    try {
        console.log(`Attempting to send email from ${fromEmail} to ${input.studentEmail}...`);
        await transporter.sendMail({
            from: `"GradTwin" <${fromEmail}>`,
            to: input.studentEmail,
            subject: `Absence Notification for ${input.date}`,
            text, // plain text
            html: `<pre style="font-family: sans-serif; font-size: 1rem;">${text.replace(/\n/g, '<br>')}</pre>`, // email body as HTML
        });

        console.log("✅ Email sent to:", input.studentEmail);
    } catch (error) {
        console.error("❌ Failed to send email to:", input.studentEmail, error);
        // We throw here to ensure the calling action knows about the failure.
        throw new Error(`Failed to send email to ${input.studentEmail}. Please check server logs for details.`);
    }
  }
);
