
'use server';

/**
 * @fileOverview This file defines a Genkit flow for recognizing a intern's face from an image.
 *
 * - recognizeInternFace - A function that identifies a intern from a photo.
 * - RecognizeInternFaceInput - The input type for the recognizeInternFace function.
 * - RecognizeInternFaceOutput - The output type for the recognizeInternFace function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { INTERNS } from '@/lib/mock-data';
import { googleAI } from '@genkit-ai/googleai';

const RecognizeInternFaceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a intern's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RecognizeInternFaceInput = z.infer<typeof RecognizeInternFaceInputSchema>;

const RecognizeInternFaceOutputSchema = z.object({
  internId: z.string().optional().describe('The ID of the recognized intern, if any.'),
});
export type RecognizeInternFaceOutput = z.infer<typeof RecognizeInternFaceOutputSchema>;


export async function recognizeInternFace(input: RecognizeInternFaceInput): Promise<RecognizeInternFaceOutput> {
  return recognizeInternFaceFlow(input);
}

const internList = INTERNS.map(s => `${s.id}: ${s.name}`).join('\n');

const prompt = ai.definePrompt({
  name: 'recognizeInternFacePrompt',
  input: { schema: RecognizeInternFaceInputSchema },
  output: { schema: RecognizeInternFaceOutputSchema },
  prompt: `You are a highly accurate facial recognition system for a school. Your task is to identify a intern from the provided image.

  Here is the list of interns in your database:
  ${internList}

  Analyze the face in the following image and determine which intern it is.
  Photo: {{media url=photoDataUri}}

  If you recognize a intern from the list, return their intern ID in the 'internId' field. If the face is unclear, does not match anyone, or if there is no face, return an empty 'internId'. Only return the ID of a intern from the provided list.`,
});

const recognizeInternFaceFlow = ai.defineFlow(
  {
    name: 'recognizeInternFaceFlow',
    inputSchema: RecognizeInternFaceInputSchema,
    outputSchema: RecognizeInternFaceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input, { model: googleAI.model('gemini-pro-vision') });
    return output!;
  }
);
