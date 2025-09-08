
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a student attendance report.
 *
 * - generateAttendanceReport - A function that generates a mock attendance report for a batch of students over a date range.
 * - GenerateAttendanceReportInput - The input type for the generateAttendanceReport function.
 * - GenerateAttendanceReportOutput - The output type for the generateAttendanceReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { STUDENTS_DATA } from '@/lib/mock-data';

const GenerateAttendanceReportInputSchema = z.object({
  batchId: z.string().describe('The ID of the student batch.'),
  startDate: z.string().describe('The start date for the report (YYYY-MM-DD).'),
  endDate: z.string().describe('The end date for the report (YYYY-MM-DD).'),
});
export type GenerateAttendanceReportInput = z.infer<typeof GenerateAttendanceReportInputSchema>;

const ReportDataItemSchema = z.object({
    'Student Name': z.string(),
    'Student ID': z.string(),
    'Date': z.string(),
    'Status': z.enum(['Present', 'Absent']),
});

const GenerateAttendanceReportOutputSchema = z.object({
  reportData: z.array(ReportDataItemSchema).describe('The generated attendance report data.'),
});
export type GenerateAttendanceReportOutput = z.infer<typeof GenerateAttendanceReportOutputSchema>;


export async function generateAttendanceReport(input: GenerateAttendanceReportInput): Promise<GenerateAttendanceReportOutput> {
  return generateAttendanceReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAttendanceReportPrompt',
  input: { schema: GenerateAttendanceReportInputSchema },
  output: { schema: GenerateAttendanceReportOutputSchema },
  prompt: `You are an AI assistant for a school's administrative system. Your task is to generate a mock attendance report for a batch of students over a specified date range.

  Batch ID: {{{batchId}}}
  Start Date: {{{startDate}}}
  End Date: {{{endDate}}}

  For each student in the batch, and for each day in the date range (excluding weekends), generate an attendance status ('Present' or 'Absent').

  Return the data in the format specified by the output schema.
  `,
});


const generateAttendanceReportFlow = ai.defineFlow(
  {
    name: 'generateAttendanceReportFlow',
    inputSchema: GenerateAttendanceReportInputSchema,
    outputSchema: GenerateAttendanceReportOutputSchema,
  },
  async ({ batchId, startDate, endDate }) => {
    // This is a mock implementation. In a real-world scenario, you would fetch this data from a database.
    
    const batch = STUDENTS_DATA.find(b => b.id === batchId);
    if (!batch) {
      throw new Error("Batch not found");
    }

    const reportData: z.infer<typeof ReportDataItemSchema>[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Correctly loop through dates without mutating the loop variable's reference.
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const currentDate = new Date(d);
        const dayOfWeek = currentDate.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Skip Sunday and Saturday
            for (const student of batch.students) {
                // Simulate random attendance
                const status = Math.random() > 0.1 ? 'Present' : 'Absent'; // 90% present rate
                reportData.push({
                    'Student Name': student.name,
                    'Student ID': student.id,
                    'Date': format(currentDate, 'yyyy-MM-dd'),
                    'Status': status,
                });
            }
        }
    }
    
    // We can use a prompt to format this, but for mock data, direct generation is more reliable.
    // For a real-world use case with complex logic, a prompt would be better.
    return { reportData };
  }
);

// Helper to format date
function format(date: Date, formatString: string): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return formatString.replace('yyyy', year.toString()).replace('MM', month).replace('dd', day);
}

