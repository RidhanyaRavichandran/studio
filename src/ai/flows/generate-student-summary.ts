'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating student summaries.
 *
 * - generateStudentSummary -  A function that generates a student summary based on attendance and performance data.
 * - GenerateStudentSummaryInput - The input type for the generateStudentSummary function.
 * - GenerateStudentSummaryOutput - The output type for the generateStudentSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStudentSummaryInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  attendanceRecords: z.string().describe('A summary of the student attendance records.'),
  performanceData: z.string().describe('A summary of the student performance data (e.g., grades, test scores).'),
  additionalNotes: z.string().optional().describe('Any additional notes or observations about the student.'),
});
export type GenerateStudentSummaryInput = z.infer<typeof GenerateStudentSummaryInputSchema>;

const GenerateStudentSummaryOutputSchema = z.object({
  summary: z.string().describe('A comprehensive summary of the student attendance and performance.'),
});
export type GenerateStudentSummaryOutput = z.infer<typeof GenerateStudentSummaryOutputSchema>;

export async function generateStudentSummary(input: GenerateStudentSummaryInput): Promise<GenerateStudentSummaryOutput> {
  return generateStudentSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudentSummaryPrompt',
  input: {schema: GenerateStudentSummaryInputSchema},
  output: {schema: GenerateStudentSummaryOutputSchema},
  prompt: `You are an AI assistant designed to generate student summaries for teachers.

  Based on the provided attendance records, performance data, and any additional notes, create a concise yet comprehensive summary of the student's progress and any potential issues.

  Student Name: {{{studentName}}}
  Attendance Records: {{{attendanceRecords}}}
  Performance Data: {{{performanceData}}}
  Additional Notes: {{{additionalNotes}}}

  Summary:`, // The prompt should generate a student summary.
});

const generateStudentSummaryFlow = ai.defineFlow(
  {
    name: 'generateStudentSummaryFlow',
    inputSchema: GenerateStudentSummaryInputSchema,
    outputSchema: GenerateStudentSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
