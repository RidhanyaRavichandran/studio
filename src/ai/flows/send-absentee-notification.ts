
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
    input: { schema: SendAbsenteeNotificationInputSchema },
    prompt: `
      You are an administrative assistant for a tech company's internship program.
      Your task is to draft a professional and friendly email to an intern who was marked absent.

      The email should be sent from gradtwin.janavi@gmail.com.
      The recipient is {{studentName}} at {{studentEmail}}.
      The subject should be "Absence Notification for {{date}}".
      
      The body of the email should:
      1. Greet the intern by name.
      2. Inform them that they were marked as absent for the specified date.
      3. Ask them to reply to the email if this is a mistake or to provide a reason for their absence.
      4. End with a professional closing.

      Generate the full email content including "To", "From", "Subject", and "Body".
    `,
});

const sendAbsenteeNotificationFlow = ai.defineFlow(
  {
    name: "sendAbsenteeNotificationFlow",
    inputSchema: SendAbsenteeNotificationInputSchema,
    outputSchema: z.void(),
  },
  async (input) => {
    const { text } = await emailPrompt(input);

    // Setup Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "your-email@gmail.com",
        pass: "your-app-password", // ⚠️ Use App Password, not your real Gmail password
      },
    });

    await transporter.sendMail({
      from: "your-email@gmail.com",
      to: input.studentEmail,
      subject: `Absence Notification for ${input.date}`,
      text, // plain text
      html: `<pre>${text}</pre>`, // email body as HTML
    });

    console.log("✅ Email sent to:", input.studentEmail);
  }
);
