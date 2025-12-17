'use server';

import { smartCropScreenshot } from '@/ai/flows/smart-crop-screenshots';
import { enhanceImageQuality } from '@/ai/flows/enhance-image-quality';

export async function processImageAction(
  originalDataUri: string,
  enhance: boolean
): Promise<{ finalDataUri: string }> {
  try {
    // Step 1: Smart Crop
    const cropResult = await smartCropScreenshot({ photoDataUri: originalDataUri });

    let dataUriToProcess = cropResult.croppedPhotoDataUri;

    // Step 2: Optionally Enhance Quality
    if (enhance) {
      const enhanceResult = await enhanceImageQuality({ photoDataUri: dataUriToProcess });
      dataUriToProcess = enhanceResult.enhancedPhotoDataUri;
    }

    return { finalDataUri: dataUriToProcess };
  } catch (error) {
    console.error('Error processing image:', error);
    throw new Error('Failed to process image. The AI model may be overloaded or the image format is unsupported.');
  }
}
