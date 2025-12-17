'use server';

/**
 * @fileOverview This file defines a Genkit flow for automatically cropping screenshots to extract the main image content.
 *
 * - smartCropScreenshot - A function that handles the screenshot cropping process.
 * - SmartCropScreenshotInput - The input type for the smartCropScreenshot function.
 * - SmartCropScreenshotOutput - The return type for the smartCropScreenshot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const SmartCropScreenshotInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type SmartCropScreenshotInput = z.infer<typeof SmartCropScreenshotInputSchema>;

const SmartCropScreenshotOutputSchema = z.object({
  croppedPhotoDataUri: z
    .string()
    .describe("The cropped photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  isScreenshot: z.boolean().describe('Whether or not the input is a screenshot.'),
});
export type SmartCropScreenshotOutput = z.infer<typeof SmartCropScreenshotOutputSchema>;

export async function smartCropScreenshot(input: SmartCropScreenshotInput): Promise<SmartCropScreenshotOutput> {
  return smartCropScreenshotFlow(input);
}

const smartCropScreenshotFlow = ai.defineFlow(
  {
    name: 'smartCropScreenshotFlow',
    inputSchema: SmartCropScreenshotInputSchema,
    outputSchema: SmartCropScreenshotOutputSchema,
  },
  async input => {
    const llm = googleAI.model('gemini-pro-vision');

    const {output} = await ai.generate({
      prompt: `You are an AI image processing expert. Your task is to analyze an image and determine if it is a screenshot. If it is a screenshot, identify the main image within the screenshot and crop the image to only include the main image content, removing any UI elements, borders, or text overlays.

Analyze the following image:
{{media url="${input.photoDataUri}"}}

Output the cropped image as a data URI and indicate whether the input was a screenshot.

If the image is not a screenshot, return the original image as the cropped image.

Important: if the image is already cropped, set isScreenshot to false.
`,
      model: llm,
      output: {
        schema: SmartCropScreenshotOutputSchema,
      },
    });
    return output!;
  }
);
