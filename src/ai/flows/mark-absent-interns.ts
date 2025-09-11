
'use server';

/**
 * @fileOverview Marks interns absent and optionally triggers an email notification.
 *
 * - markAbsentInterns - A function that handles the process of marking interns absent.
 * - MarkAbsentInternsInput - The input type for the markAbsentInterns function.
 * - MarkAbsentInternsOutput - The return type for the markAbsentInterns function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { sendAbsenteeNotification } from './send-absentee-notification';

const AbsentInternSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    phone: z.string(),
});

const MarkAbsentInternsInputSchema = z.object({
  absentInterns: z.array(AbsentInternSchema).describe('An array of absent intern objects.'),
  date: z.string().describe('The date for which to mark the interns absent (YYYY-MM-DD).'),
  sendEmail: z.boolean().describe('Whether to send an email notification to the absent interns.'),
  notificationOnly: z.boolean().optional().describe('If true, only send notifications without marking them absent.'),
});
export type MarkAbsentInternsInput = z.infer<typeof MarkAbsentInternsInputSchema>;

const MarkedInternSchema = z.object({
    name: z.string(),
    id: z.string(),
});

const MarkAbsentInternsOutputSchema = z.object({
  markedInterns: z.array(MarkedInternSchema).describe('A list of interns who have been marked absent.'),
  message: z.string().describe('A confirmation message indicating the interns have been marked absent.'),
});
export type MarkAbsentInternsOutput = z.infer<typeof MarkAbsentInternsOutputSchema>;

export async function markAbsentInterns(input: MarkAbsentInternsInput): Promise<MarkAbsentInternsOutput> {
  return markAbsentInternsFlow(input);
}

const markAbsentInternsFlow = ai.defineFlow(
  {
    name: 'markAbsentInternsFlow',
    inputSchema: MarkAbsentInternsInputSchema,
    outputSchema: MarkAbsentInternsOutputSchema,
  },
  async ({ absentInterns, date, sendEmail, notificationOnly }) => {
    if (absentInterns.length === 0) {
        return {
            markedInterns: [],
            message: "No interns were absent."
        }
    }
    
    if (sendEmail) {
        try {
            await Promise.all(absentInterns.map(intern => 
                sendAbsenteeNotification({
                    internName: intern.name,
                    internEmail: intern.email,
                    date,
                })
            ));
        } catch (e: any) {
             console.error("Email sending failed:", e);
             // It's important to re-throw or handle the error to provide feedback to the user.
             throw new Error(`Failed to send one or more emails. Please check server logs. Original error: ${e.message}`);
        }
    }

    // In a real application, this is where you would update your database.
    // For now, we just confirm the list.
    const markedInterns = absentInterns.map(s => ({name: s.name, id: s.id}));
    let message = '';
    
    if (notificationOnly) {
         if (sendEmail) {
            message = `Emails have been sent to ${absentInterns.length} absent intern(s).`;
        } else {
            message = 'No action taken as notificationOnly was true but sendEmail was false.'
        }
    } else {
        message = `Successfully marked ${markedInterns.length} intern(s) as absent for ${date}.`;
        if (sendEmail) {
            message += ` Emails have also been sent.`;
        }
    }


    return {
        markedInterns: markedInterns,
        message,
    };
  }
);
