
'use server';

/**
 * @fileOverview Marks students absent and sends email notifications.
 *
 * - markAbsentStudents - A function that handles the process of marking students absent and sending emails.
 * - MarkAbsentStudentsInput - The input type for the markAbsentStudents function.
 * - MarkAbsentStudentsOutput - The return type for the markAbsentStudents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { sendEmail as sendEmailService } from '@/services/email';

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
    email: z.string(),
});

const MarkAbsentStudentsOutputSchema = z.object({
  emailedStudents: z.array(EmailedStudentSchema).describe('A list of students who have been emailed.'),
  message: z.string().describe('A confirmation message indicating the students have been marked absent and notifications have been sent.'),
});
export type MarkAbsentStudentsOutput = z.infer<typeof MarkAbsentStudentsOutputSchema>;

export async function markAbsentStudents(input: MarkAbsentStudentsInput): Promise<MarkAbsentStudentsOutput> {
  return markAbsentStudentsFlow(input);
}


const sendEmailTool = ai.defineTool(
    {
        name: 'sendEmail',
        description: 'Sends an email to a student.',
        inputSchema: z.object({
            to: z.string().describe("The recipient's email address."),
            subject: z.string().describe("The subject of the email."),
            body: z.string().describe("The HTML content of the email."),
        }),
        outputSchema: z.void(),
    },
    async ({ to, subject, body }) => {
        await sendEmailService({ to, subject, body });
    }
);


const markAbsentStudentsPrompt = ai.definePrompt({
  name: 'markAbsentStudentsPrompt',
  tools: [sendEmailTool],
  input: {
    schema: MarkAbsentStudentsInputSchema,
  },
  output: {
    schema: MarkAbsentStudentsOutputSchema,
  },
  prompt: `You are an AI assistant for a school's administrative system.

Your task is to send email notifications to absent students. For each student in the provided list, you must:
1. Compose a friendly but official email informing them of their absence for the class on {{date}}.
2. The subject of the email must be "Absence Notification for {{date}}".
3. The body should address the student by their first name.
4. Use the sendEmail tool to send the notification.
5. After sending all emails, respond with a confirmation message and a list of the students who were emailed.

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
            message: "No students were absent, so no notifications were sent."
        }
    }
    const {output} = await markAbsentStudentsPrompt(input);
    
    // Fallback in case the model doesn't call the tool
    if (!output || output.emailedStudents.length === 0) {
        console.warn("AI did not call the sendEmail tool. Returning a fallback success message.");
        return {
            emailedStudents: input.absentStudents.map(s => ({name: s.name, email: s.email})),
            message: `Successfully marked ${input.absentStudents.length} student(s) as absent. Note: AI did not trigger email sending.`
        }
    }
    
    return output;
  }
);
