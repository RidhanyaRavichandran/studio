
'use server';

/**
 * @fileOverview Marks students absent and prepares email notifications.
 *
 * - markAbsentStudents - A function that handles the process of marking students absent.
 * - MarkAbsentStudentsInput - The input type for the markAbsentStudents function.
 * - MarkAbsentStudentsOutput - The return type for the markAbsentStudents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
});
export type MarkAbsentStudentsInput = z.infer<typeof MarkAbsentStudentsInputSchema>;

const EmailedStudentSchema = z.object({
    name: z.string(),
    emailBody: z.string(),
});

const MarkAbsentStudentsOutputSchema = z.object({
  emailedStudents: z.array(EmailedStudentSchema).describe('A list of student names and the email body that would be sent to them.'),
  message: z.string().describe('A confirmation message indicating the students have been marked absent and notifications have been prepared.'),
});
export type MarkAbsentStudentsOutput = z.infer<typeof MarkAbsentStudentsOutputSchema>;

export async function markAbsentStudents(input: MarkAbsentStudentsInput): Promise<MarkAbsentStudentsOutput> {
  return markAbsentStudentsFlow(input);
}


const markAbsentStudentsPrompt = ai.definePrompt({
  name: 'markAbsentStudentsPrompt',
  input: {
    schema: MarkAbsentStudentsInputSchema,
  },
  output: {
    schema: MarkAbsentStudentsOutputSchema,
  },
  prompt: `You are an AI assistant for a school's administrative system.

Your task is to generate email notifications for absent students. For each student in the provided list, you must:
1.  Compose a friendly but official email informing them of their absence for the class on {{date}}.
2.  The subject of the email should be "Absence Notification for {{date}}".
3.  The body should address the student by name.
4.  Do not actually send the email. Instead, generate the content for it.
5.  After generating all emails, respond with a confirmation message and a list of the students and their email bodies.

Here is the list of absent students:
{{#each absentStudents}}
- Name: {{this.name}}, Email: {{this.email}}
{{/each}}
`,
});

const markAbsentStudentsFlow = ai.defineFlow(
  {
    name: 'markAbsentStudentsFlow',
    inputSchema: MarkAbsentStudentsInputSchema,
    outputSchema: MarkAbsentStudentsOutputSchema,
  },
  async input => {
    if (input.absentStudents.length === 0) {
        return {
            emailedStudents: [],
            message: "No students were absent, so no notifications were generated."
        }
    }
    const {output} = await markAbsentStudentsPrompt(input);
    return output!;
  }
);
