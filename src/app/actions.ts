
'use server';

import { generateStudentSummary, GenerateStudentSummaryInput } from '@/ai/flows/generate-student-summary';
import { markAbsentStudents, MarkAbsentStudentsInput } from '@/ai/flows/mark-absent-students';
import { recognizeStudentFace, RecognizeStudentFaceInput } from '@/ai/flows/recognize-student-face';
import { generateAttendanceReport, GenerateAttendanceReportInput } from '@/ai/flows/generate-attendance-report';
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

const markAbsentSchema = z.object({
  studentIds: z.array(z.string()),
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

const recognizeFaceSchema = z.object({
    photoDataUri: z.string(),
});

export async function handleRecognizeFace(data: RecognizeStudentFaceInput) {
    const validatedData = recognizeFaceSchema.safeParse(data);
    if (!validatedData.success) {
        return { error: 'Invalid input.' };
    }
    try {
        const result = await recognizeStudentFace(validatedData.data);
        return { studentId: result.studentId };
    } catch (e) {
        console.error(e);
        return { error: 'Failed to recognize face.' };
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
