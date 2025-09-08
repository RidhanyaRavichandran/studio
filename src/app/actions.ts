
'use server';

import { generateStudentSummary, GenerateStudentSummaryInput } from '@/ai/flows/generate-student-summary';
import { markAbsentStudents, MarkAbsentStudentsInput } from '@/ai/flows/mark-absent-students';
import { generateAttendanceReport, GenerateAttendanceReportInput } from '@/ai/flows/generate-attendance-report';
import { sendSupportRequest, SendSupportRequestInput } from '@/ai/flows/send-support-request';
import { z } from 'zod';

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

const sendSupportRequestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export async function handleSupportRequest(data: SendSupportRequestInput) {
    const validatedData = sendSupportRequestSchema.safeParse(data);
    if (!validatedData.success) {
        return { error: 'Invalid input.' };
    }
    try {
        const result = await sendSupportRequest(validatedData.data);
        return result;
    } catch (e) {
        console.error(e);
        return { error: 'Failed to send support request.' };
    }
}
