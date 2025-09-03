
'use server';

/**
 * @fileOverview Marks students absent and sends them an email notification.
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

const MarkAbsentStudentsOutputSchema = z.object({
  emailedStudents: z.array(z.string()).describe('A list of student names who have been emailed.'),
  message: z.string().describe('A confirmation message indicating the students have been marked absent and notified.'),
});
export type MarkAbsentStudentsOutput = z.infer<typeof MarkAbsentStudentsOutputSchema>;

export async function markAbsentStudents(input: MarkAbsentStudentsInput): Promise<MarkAbsentStudentsOutput> {
  return markAbsentStudentsFlow(input);
}

// Mock tool for sending an email. In a real app, this would use a service like SendGrid or Nodemailer.
const sendEmail = ai.defineTool(
    {
        name: 'sendEmail',
        description: 'Sends an email to a student.',
        inputSchema: z.object({
            to: z.string().describe('The email address of the recipient.'),
            subject: z.string().describe('The subject of the email.'),
            body: z.string().describe('The HTML body of the email.'),
        }),
        outputSchema: z.object({
            success: z.boolean(),
        }),
    },
    async ({ to, subject, body }) => {
        console.log(`--- SENDING EMAIL (MOCK) ---
TO: ${to}
SUBJECT: ${subject}
BODY:
${body}
-----------------------------`);
        // In a real implementation, you would integrate with an email service here.
        return { success: true };
    }
);

const markAbsentStudentsPrompt = ai.definePrompt({
  name: 'markAbsentStudentsPrompt',
  tools: [sendEmail],
  input: {
    schema: MarkAbsentStudentsInputSchema,
  },
  output: {
    schema: MarkAbsentStudentsOutputSchema,
  },
  prompt: `You are an AI assistant for a school's administrative system.

Your task is to notify absent students via email. For each student in the provided list, you must:
1.  Compose a friendly but official email informing them of their absence for the class on {{date}}.
2.  The subject of the email should be "Absence Notification for {{date}}".
3.  The body should address the student by name.
4.  Use the 'sendEmail' tool to send the composed email to each student.
5.  After sending all emails, respond with a confirmation message and a list of the students who were emailed.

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
            message: "No students were absent, so no emails were sent."
        }
    }
    const {output} = await markAbsentStudentsPrompt(input);
    return output!;
  }
);
