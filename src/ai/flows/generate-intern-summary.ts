
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating intern summaries.
 *
 * - generateInternSummary -  A function that generates a intern summary based on attendance and performance data.
 * - GenerateInternSummaryInput - The input type for the generateInternSummary function.
 * - GenerateInternSummaryOutput - The output type for the generateInternSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInternSummaryInputSchema = z.object({
  internName: z.string().describe('The name of the intern.'),
  attendanceRecords: z.string().describe('A summary of the intern attendance records.'),
  performanceData: z.string().describe('A summary of the intern performance data (e.g., grades, test scores).'),
  additionalNotes: z.string().optional().describe('Any additional notes or observations about the intern.'),
});
export type GenerateInternSummaryInput = z.infer<typeof GenerateInternSummaryInputSchema>;

const GenerateInternSummaryOutputSchema = z.object({
  summary: z.string().describe('A comprehensive summary of the intern attendance and performance.'),
});
export type GenerateInternSummaryOutput = z.infer<typeof GenerateInternSummaryOutputSchema>;

export async function generateInternSummary(input: GenerateInternSummaryInput): Promise<GenerateInternSummaryOutput> {
  return generateInternSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInternSummaryPrompt',
  input: {schema: GenerateInternSummaryInputSchema},
  output: {schema: GenerateInternSummaryOutputSchema},
  prompt: `You are an AI assistant designed to generate intern summaries for teachers.

  Based on the provided attendance records, performance data, and any additional notes, create a concise yet comprehensive summary of the intern's progress and any potential issues.

  Intern Name: {{{internName}}}
  Attendance Records: {{{attendanceRecords}}}
  Performance Data: {{{performanceData}}}
  Additional Notes: {{{additionalNotes}}}

  Summary:`, // The prompt should generate a intern summary.
});

const generateInternSummaryFlow = ai.defineFlow(
  {
    name: 'generateInternSummaryFlow',
    inputSchema: GenerateInternSummaryInputSchema,
    outputSchema: GenerateInternSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
