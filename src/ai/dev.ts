
import { config } from 'dotenv';
config({ path: '.env.local' });
config();

import '@/ai/flows/generate-intern-summary.ts';
import '@/ai/flows/mark-absent-interns.ts';
import '@/ai/flows/recognize-intern-face.ts';
import '@/ai/flows/generate-attendance-report.ts';
import '@/ai/flows/send-absentee-notification.ts';
