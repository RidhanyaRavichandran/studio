
'use server';

/**
 * @fileOverview This file defines a Genkit flow for sending a support request.
 *
 * - sendSupportRequest - A function that handles sending a support request.
 * - SendSupportRequestInput - The input type for the sendSupportRequest function.
 * - SendSupportRequestOutput - The output type for the sendSupportRequest function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SendSupportRequestInputSchema = z.object({
  name: z.string().describe('The name of the person sending the request.'),
  email: z.string().email().describe('The email address of the person.'),
  message: z.string().describe('The support message content.'),
});
export type SendSupportRequestInput = z.infer<typeof SendSupportRequestInputSchema>;


const SendSupportRequestOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type SendSupportRequestOutput = z.infer<typeof SendSupportRequestOutputSchema>;


export async function sendSupportRequest(input: SendSupportRequestInput): Promise<SendSupportRequestOutput> {
  return sendSupportRequestFlow(input);
}


const sendSupportRequestFlow = ai.defineFlow(
  {
    name: 'sendSupportRequestFlow',
    inputSchema: SendSupportRequestInputSchema,
    outputSchema: SendSupportRequestOutputSchema,
  },
  async (input) => {
    console.log(`Support Request Received:
    Name: ${input.name}
    Email: ${input.email}
    Message: ${input.message}
    `);

    // In a real application, you would integrate with an email service (e.g., SendGrid)
    // or a ticketing system (e.g., Zendesk) here.
    // For this demo, we'll just simulate a successful submission.
    
    return {
      success: true,
      message: 'Your support request has been received. We will get back to you shortly.',
    };
  }
);
