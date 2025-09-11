
'use server';

import { generateInternSummary, GenerateInternSummaryInput } from '@/ai/flows/generate-intern-summary';
import { markAbsentInterns, MarkAbsentInternsInput } from '@/ai/flows/mark-absent-interns';
import { generateAttendanceReport, GenerateAttendanceReportInput } from '@/ai/flows/generate-attendance-report';
import { z } from 'zod';

const generateSummarySchema = z.object({
  internName: z.string(),
  attendanceRecords: z.string(),
  performanceData: z.string(),
  additionalNotes: z.string().optional(),
});

export async function handleGenerateSummary(data: GenerateInternSummaryInput) {
  const validatedData = generateSummarySchema.safeParse(data);
  if (!validatedData.success) {
    return { error: 'Invalid input.' };
  }
  try {
    const result = await generateInternSummary(validatedData.data);
    return { summary: result.summary };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate summary.' };
  }
}

const absentInternSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
});

const markAbsentSchema = z.object({
  absentInterns: z.array(absentInternSchema),
  date: z.string(),
  sendEmail: z.boolean(),
  notificationOnly: z.boolean().optional(),
});

export async function handleMarkAbsentees(data: MarkAbsentInternsInput) {
  const validatedData = markAbsentSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: 'Invalid input.' };
  }

  try {
    const result = await markAbsentInterns(validatedData.data);
    return { ...result };
  } catch (e: any) {
    console.error(e);
    // Pass the specific error message back to the client
    return { error: e.message || 'Failed to mark absentees or send emails.' };
  }
}

const generateAttendanceReportSchema = z.object({
  batchId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
});

export async function handleGenerateAttendanceReport(data: GenerateAttendanceReportInput) {
  const validatedData = generateAttendanceReportSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: 'Invalid input.' };
  }
  try {
    const result = await generateAttendanceReport(validatedData.data);
    return { reportData: result.reportData };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate attendance report.' };
  }
}
