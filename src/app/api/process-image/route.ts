import { NextResponse } from 'next/server';
import { smartCropScreenshot } from '@/ai/flows/smart-crop-screenshots';
import { enhanceImageQuality } from '@/ai/flows/enhance-image-quality';

// Increase the body size limit for this specific API route
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '50mb',
    },
  },
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { photoDataUri, enhance } = body;

    if (!photoDataUri) {
      return NextResponse.json({ message: 'Missing photoDataUri' }, { status: 400 });
    }

    // Step 1: Smart Crop
    const cropResult = await smartCropScreenshot({ photoDataUri });
    let dataUriToProcess = cropResult.croppedPhotoDataUri;

    // Step 2: Optionally Enhance Quality
    if (enhance) {
      const enhanceResult = await enhanceImageQuality({ photoDataUri: dataUriToProcess });
      dataUriToProcess = enhanceResult.enhancedPhotoDataUri;
    }

    return NextResponse.json({ finalDataUri: dataUriToProcess });
  } catch (error) {
    console.error('Error processing image:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json(
      { message: `Failed to process image. The AI model may be overloaded or the image format is unsupported. Details: ${errorMessage}` }, 
      { status: 500 }
    );
  }
}
