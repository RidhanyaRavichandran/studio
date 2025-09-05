
'use server';

import { generateStudentSummary, GenerateStudentSummaryInput } from '@/ai/flows/generate-student-summary';
import { markAbsentStudents, MarkAbsentStudentsInput } from '@/ai/flows/mark-absent-students';
import { generateAttendanceReport, GenerateAttendanceReportInput } from '@/ai/flows/generate-attendance-report';
import { z } from 'zod';
import { sendEmail } from '@/services/email';

const generateSummarySchema = z.object({
  studentName: z.string(),
  attendanceRecords: z.string(),
  performanceData: z.string(),
  additionalNotes: z.string().optional(),
});

export async function handleGenerateSummary(data: GenerateStudentSummaryInput) {
  const validatedData = generateSummarySchema.safeParse(data);
  if (!validatedData.success) {
    return { error: 'Invalid input.' };
  }
  try {
    const result = await generateStudentSummary(validatedData.data);
    return { summary: result.summary };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate summary.' };
  }
}

const absentStudentSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    avatarUrl: z.string(),
    phone: z.string(),
});

const markAbsentSchema = z.object({
  absentStudents: z.array(absentStudentSchema),
  date: z.string(),
});


export async function handleMarkAbsentees(data: MarkAbsentStudentsInput) {
  const validatedData = markAbsentSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: 'Invalid input.' };
  }
  try {
    const result = await markAbsentStudents(validatedData.data);
    return { ...result };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to mark absentees.' };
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

const sendTestEmailSchema = z.object({
  email: z.string().email(),
});

export async function handleSendTestEmail(data: { email: string }) {
  const validatedData = sendTestEmailSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: 'Invalid email address.' };
  }
  try {
    await sendEmail({
      to: validatedData.data.email,
      subject: 'AttendEase - Test Email',
      body: '<h1>Success!</h1><p>Your email configuration is working correctly.</p>',
    });
    return { success: true };
  } catch (e: unknown) {
    console.error("Caught error in handleSendTestEmail action:", e);
    // Ensure the error message is always a string.
    const message = e instanceof Error ? e.message : String(e);
    return { error: `Failed to send email: ${message}` };
  }
}
