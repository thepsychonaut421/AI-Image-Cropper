'use server';

/**
 * @fileOverview Image enhancement flow that improves image quality by upscaling, denoising, and sharpening.
 *
 * - enhanceImageQuality - A function that enhances the quality of an image.
 * - EnhanceImageQualityInput - The input type for the enhanceImageQuality function.
 * - EnhanceImageQualityOutput - The return type for the enhanceImageQuality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const EnhanceImageQualityInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to enhance, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EnhanceImageQualityInput = z.infer<typeof EnhanceImageQualityInputSchema>;

const EnhanceImageQualityOutputSchema = z.object({
  enhancedPhotoDataUri: z
    .string()
    .describe('The enhanced photo, as a data URI.'),
});
export type EnhanceImageQualityOutput = z.infer<typeof EnhanceImageQualityOutputSchema>;

export async function enhanceImageQuality(input: EnhanceImageQualityInput): Promise<EnhanceImageQualityOutput> {
  return enhanceImageQualityFlow(input);
}

const enhanceImageQualityPrompt = ai.definePrompt({
  name: 'enhanceImageQualityPrompt',
  input: {schema: EnhanceImageQualityInputSchema},
  output: {schema: EnhanceImageQualityOutputSchema},
  prompt: `Enhance the quality of the following image by upscaling, denoising, and sharpening it. Return the enhanced image as a data URI.

Image: {{media url=photoDataUri}}`,
});

const enhanceImageQualityFlow = ai.defineFlow(
  {
    name: 'enhanceImageQualityFlow',
    inputSchema: EnhanceImageQualityInputSchema,
    outputSchema: EnhanceImageQualityOutputSchema,
  },
  async input => {
    const llm = googleAI.model('gemini-pro-vision');
    const {output} = await ai.generate({
      prompt: `Enhance the quality of the following image by upscaling, denoising, and sharpening it. Return the enhanced image as a data URI.

Image: {{media url="${input.photoDataUri}"}}`,
      model: llm,
      output: {
        schema: EnhanceImageQualityOutputSchema,
      },
    });
    return output!;
  }
);
