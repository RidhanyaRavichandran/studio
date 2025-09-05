
'use server';

/**
 * @fileOverview Marks students absent.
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


const markAbsentStudentsPrompt = ai.definePrompt({
  name: 'markAbsentStudentsPrompt',
  input: {
    schema: MarkAbsentStudentsInputSchema,
  },
  output: {
    schema: MarkAbsentStudentsOutputSchema,
  },
  prompt: `You are an AI assistant for a school's administrative system.

Your task is to process a list of absent students for a given date.

Here is the list of absent students for {{date}}:
{{#each absentStudents}}
- Name: {{this.name}}, ID: {{this.id}}
{{/each}}

Acknowledge that these students have been marked as absent and return a confirmation message.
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
            markedStudents: [],
            message: "No students were absent."
        }
    }
    
    // In a real application, this is where you would update your database.
    // For now, we just confirm the list.
    const markedStudents = input.absentStudents.map(s => ({name: s.name, id: s.id}));

    return {
        markedStudents,
        message: `Successfully marked ${markedStudents.length} student(s) as absent for ${input.date}.`
    };
  }
);
