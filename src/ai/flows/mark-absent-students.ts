
'use server';

/**
 * @fileOverview Marks students absent and optionally triggers an email notification.
 *
 * - markAbsentStudents - A function that handles the process of marking students absent.
 * - MarkAbsentStudentsInput - The input type for the markAbsentstudents function.
 * - MarkAbsentStudentsOutput - The return type for the markAbsentStudents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { sendAbsenteeNotification } from './send-absentee-notification';

const AbsentStudentSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    avatarUrl: z.string(),
    phone: z.string(),
});

const MarkAbsentStudentsInputSchema = z.object({
  absentStudents: z.array(AbsentStudentSchema).describe('An array of absent student objects.'),
  date: z.string().describe('The date for which to mark the students absent (YYYY-MM-DD).'),
  sendEmail: z.boolean().describe('Whether to send an email notification to the absent students.'),
  notificationOnly: z.boolean().optional().describe('If true, only send notifications without marking them absent.'),
});
export type MarkAbsentStudentsInput = z.infer<typeof MarkAbsentStudentsInputSchema>;

const MarkedStudentSchema = z.object({
    name: z.string(),
    id: z.string(),
});

const MarkAbsentStudentsOutputSchema = z.object({
  markedStudents: z.array(MarkedStudentSchema).describe('A list of students who have been marked absent.'),
  message: z.string().describe('A confirmation message indicating the students have been marked absent.'),
});
export type MarkAbsentStudentsOutput = z.infer<typeof MarkAbsentStudentsOutputSchema>;

export async function markAbsentStudents(input: MarkAbsentStudentsInput): Promise<MarkAbsentStudentsOutput> {
  return markAbsentStudentsFlow(input);
}

const markAbsentStudentsFlow = ai.defineFlow(
  {
    name: 'markAbsentStudentsFlow',
    inputSchema: MarkAbsentStudentsInputSchema,
    outputSchema: MarkAbsentStudentsOutputSchema,
  },
  async ({ absentStudents, date, sendEmail, notificationOnly }) => {
    if (absentStudents.length === 0) {
        return {
            markedStudents: [],
            message: "No students were absent."
        }
    }
    
    if (sendEmail) {
        try {
            await Promise.all(absentStudents.map(student => 
                sendAbsenteeNotification({
                    studentName: student.name,
                    studentEmail: student.email,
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
    const markedStudents = absentStudents.map(s => ({name: s.name, id: s.id}));
    let message = '';
    
    if (notificationOnly) {
         if (sendEmail) {
            message = `Emails have been sent to ${absentStudents.length} absent intern(s).`;
        } else {
            message = 'No action taken as notificationOnly was true but sendEmail was false.'
        }
    } else {
        message = `Successfully marked ${markedStudents.length} student(s) as absent for ${date}.`;
        if (sendEmail) {
            message += ` Emails have also been sent.`;
        }
    }


    return {
        markedStudents,
        message,
    };
  }
);
