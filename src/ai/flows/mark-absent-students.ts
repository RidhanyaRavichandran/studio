// This is a server-side file.
'use server';

/**
 * @fileOverview Marks students absent automatically if their ID isn't scanned on a given day.
 *
 * - markAbsentStudents - A function that handles the process of marking students absent.
 * - MarkAbsentStudentsInput - The input type for the markAbsentStudents function.
 * - MarkAbsentStudentsOutput - The return type for the markAbsentStudents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MarkAbsentStudentsInputSchema = z.object({
  studentIds: z.array(z.string()).describe('An array of student IDs that were not scanned on a given day.'),
  date: z.string().describe('The date for which to mark the students absent (YYYY-MM-DD).'),
});
export type MarkAbsentStudentsInput = z.infer<typeof MarkAbsentStudentsInputSchema>;

const MarkAbsentStudentsOutputSchema = z.object({
  absentStudents: z.array(z.string()).describe('A list of student IDs that have been marked as absent.'),
  message: z.string().describe('A confirmation message indicating the students have been marked absent.'),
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
  prompt: `You are an AI assistant designed to help teachers manage student attendance.

Given the following list of student IDs who were not scanned on {{date}}, mark them as absent in the system.

Student IDs: {{studentIds}}

Please confirm that these students have been marked as absent and return their IDs in the absentStudents field and a confirmation message.
`,
});

const markAbsentStudentsFlow = ai.defineFlow(
  {
    name: 'markAbsentStudentsFlow',
    inputSchema: MarkAbsentStudentsInputSchema,
    outputSchema: MarkAbsentStudentsOutputSchema,
  },
  async input => {
    const {output} = await markAbsentStudentsPrompt(input);
    return output!;
  }
);
