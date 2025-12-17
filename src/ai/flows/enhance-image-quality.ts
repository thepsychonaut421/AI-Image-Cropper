'use server';

/**
 * @fileOverview Image enhancement flow that decides on an enhancement plan.
 *
 * - enhanceImageQuality - A function that returns an enhancement plan for an image.
 * - EnhanceImageQualityInput - The input type for the enhanceImageQuality function.
 * - EnhanceImageQualityOutput - The return type for the enhanceImageQuality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceImageQualityInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to enhance, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EnhanceImageQualityInput = z.infer<typeof EnhanceImageQualityInputSchema>;

const EnhanceImageQualityOutputSchema = z.object({
  upscaleFactor: z.number().min(1).max(4).describe("The factor by which to upscale the image (e.g., 2 for 2x)."),
  sharpenStrength: z.number().min(0).max(10).describe("The strength of the sharpening to apply, from 0 to 10."),
  denoiseStrength: z.number().min(0).max(10).describe("The strength of the denoising to apply, from 0 to 10."),
});
export type EnhanceImageQualityOutput = z.infer<typeof EnhanceImageQualityOutputSchema>;

export async function enhanceImageQuality(input: EnhanceImageQualityInput): Promise<EnhanceImageQualityOutput> {
  const {output} = await ai.generate({
    prompt: `You are an expert image processor. Analyze the provided image and determine the optimal enhancement plan. The image may be low-resolution, pixelated, or noisy. Your goal is to suggest parameters to improve its quality.

Provide an upscale factor, a sharpen strength, and a denoise strength.
- upscaleFactor should be between 1 (no change) and 4.
- sharpenStrength should be between 0 (no change) and 10.
- denoiseStrength should be between 0 (no change) and 10.

<<<<<<< HEAD
Image: {{media url="${input.photoDataUri}"}}`,
    // Use the latest stable Gemini Flash model to avoid deprecated API versions.
    model: 'googleai/gemini-1.5-flash-latest',
=======
Analyze the following image:
{{media url="${input.photoDataUri}"}}`,
    model: 'googleai/gemini-1.5-flash',
>>>>>>> d346dc6 (Try fixing this error: `Console Error: Failed to process image. Details:)
    output: {
      schema: EnhanceImageQualityOutputSchema,
    },
  });
  return output!;
}
