'use server';

/**
 * @fileOverview This file defines a Genkit flow for automatically identifying the main content in screenshots.
 *
 * - smartCropScreenshot - A function that returns cropping coordinates for a screenshot.
 * - SmartCropScreenshotInput - The input type for the smartCropScreenshot function.
 * - SmartCropScreenshotOutput - The return type for the smartCropScreenshot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartCropScreenshotInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type SmartCropScreenshotInput = z.infer<typeof SmartCropScreenshotInputSchema>;

const SmartCropScreenshotOutputSchema = z.object({
  isScreenshot: z.boolean().describe('Whether or not the input is a screenshot that needs cropping.'),
  cropBox: z.object({
    x: z.number().describe("The top-left x-coordinate of the crop box as a fraction of the image's width (0 to 1)."),
    y: z.number().describe("The top-left y-coordinate of the crop box as a fraction of the image's height (0 to 1)."),
    width: z.number().describe("The width of the crop box as a fraction of the image's width (0 to 1)."),
    height: z.number().describe("The height of the crop box as a fraction of the image's height (0 to 1)."),
  }).describe("The bounding box to crop the main content. Coordinates are relative (0 to 1).")
});
export type SmartCropScreenshotOutput = z.infer<typeof SmartCropScreenshotOutputSchema>;

export async function smartCropScreenshot(input: SmartCropScreenshotInput): Promise<SmartCropScreenshotOutput> {
  const {output} = await ai.generate({
    prompt: `You are an AI image processing expert. Your task is to analyze an image and determine if it is a screenshot containing extraneous UI elements (like browser chrome, mobile status bars, or window borders).

If it is a screenshot that needs cropping, identify the main content and provide a bounding box to isolate it.
- Set isScreenshot to true.
- Provide the cropBox with relative coordinates (from 0.0 to 1.0) for x, y, width, and height.

If the image is NOT a screenshot or is already well-cropped, do not crop it.
- Set isScreenshot to false.
- Return a cropBox of { x: 0, y: 0, width: 1, height: 1 }.

Analyze the following image:
{{media url="${input.photoDataUri}"}}
`,
    // Use the latest stable Gemini Flash model to avoid deprecated API versions.
    model: 'googleai/gemini-1.5-flash-latest',
    output: {
      schema: SmartCropScreenshotOutputSchema,
    },
  });
  return output!;
}
