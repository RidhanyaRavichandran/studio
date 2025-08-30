
'use server';

/**
 * @fileOverview This file defines a Genkit flow for recognizing a student's face from an image.
 *
 * - recognizeStudentFace - A function that identifies a student from a photo.
 * - RecognizeStudentFaceInput - The input type for the recognizeStudentFace function.
 * - RecognizeStudentFaceOutput - The output type for the recognizeStudentFace function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { STUDENTS } from '@/lib/mock-data';
import { googleAI } from '@genkit-ai/googleai';

const RecognizeStudentFaceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a student's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RecognizeStudentFaceInput = z.infer<typeof RecognizeStudentFaceInputSchema>;

const RecognizeStudentFaceOutputSchema = z.object({
  studentId: z.string().optional().describe('The ID of the recognized student, if any.'),
});
export type RecognizeStudentFaceOutput = z.infer<typeof RecognizeStudentFaceOutputSchema>;


export async function recognizeStudentFace(input: RecognizeStudentFaceInput): Promise<RecognizeStudentFaceOutput> {
  return recognizeStudentFaceFlow(input);
}

const studentList = STUDENTS.map(s => `${s.id}: ${s.name}`).join('\n');

const prompt = ai.definePrompt({
  name: 'recognizeStudentFacePrompt',
  input: { schema: RecognizeStudentFaceInputSchema },
  output: { schema: RecognizeStudentFaceOutputSchema },
  prompt: `You are a highly accurate facial recognition system for a school. Your task is to identify a student from the provided image.

  Here is the list of students in your database:
  ${studentList}

  Analyze the face in the following image and determine which student it is.
  Photo: {{media url=photoDataUri}}

  If you recognize a student from the list, return their student ID in the 'studentId' field. If the face is unclear, does not match anyone, or if there is no face, return an empty 'studentId'. Only return the ID of a student from the provided list.`,
});

const recognizeStudentFaceFlow = ai.defineFlow(
  {
    name: 'recognizeStudentFaceFlow',
    inputSchema: RecognizeStudentFaceInputSchema,
    outputSchema: RecognizeStudentFaceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input, { model: googleAI.model('gemini-2.5-flash-preview') });
    return output!;
  }
);
