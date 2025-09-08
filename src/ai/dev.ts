
import { config } from 'dotenv';
config({ path: '.env.local' });
config();

import '@/ai/flows/generate-student-summary.ts';
import '@/ai/flows/mark-absent-students.ts';
import '@/ai/flows/recognize-student-face.ts';
import '@/ai/flows/generate-attendance-report.ts';
import '@/ai/flows/send-absentee-notification.ts';

