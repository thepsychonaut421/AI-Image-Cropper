import { NextResponse } from 'next/server';
import { smartCropScreenshot } from '@/ai/flows/smart-crop-screenshots';
import { enhanceImageQuality } from '@/ai/flows/enhance-image-quality';
import sharp from 'sharp';

export const runtime = 'nodejs';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '50mb',
    },
  },
};

async function processWithSharp(
  buffer: Buffer,
  cropBox: { x: number, y: number, width: number, height: number },
  isScreenshot: boolean,
  enhancePlan?: { upscaleFactor: number, sharpenStrength: number, denoiseStrength: number }
): Promise<Buffer> {
  let image = sharp(buffer);
  const metadata = await image.metadata();
  const { width: originalWidth = 0, height: originalHeight = 0 } = metadata;

  if (isScreenshot) {
    image = image.extract({
      left: Math.round(cropBox.x * originalWidth),
      top: Math.round(cropBox.y * originalHeight),
      width: Math.round(cropBox.width * originalWidth),
      height: Math.round(cropBox.height * originalHeight),
    });
  }
  
  if (enhancePlan) {
    const { upscaleFactor, sharpenStrength, denoiseStrength } = enhancePlan;
    const currentMetadata = await image.metadata();
    const { width: currentWidth = 0, height: currentHeight = 0 } = currentMetadata;

    if (upscaleFactor > 1) {
        image = image.resize(Math.round(currentWidth * upscaleFactor), Math.round(currentHeight * upscaleFactor));
    }

    if (sharpenStrength > 0) {
      // Sharp's sharpen sigma is sensitive. Let's map 0-10 to a reasonable 0.1-3 range.
      const sigma = 0.1 + (sharpenStrength / 10) * 2.9;
      image = image.sharpen({ sigma });
    }
    
    if (denoiseStrength > 0) {
        // Sharp's denoise sigma is also sensitive. Map 0-10 to a 0.5-5 range.
        const sigma = 0.5 + (denoiseStrength / 10) * 4.5;
        image = image.normalise().sharpen({ sigma: sigma }); // A common technique for denoising
    }
  }

  return image.toBuffer();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { photoDataUri, enhance } = body;

    if (!photoDataUri) {
      return NextResponse.json({ message: 'Missing photoDataUri' }, { status: 400 });
    }

    const [header, base64Data] = photoDataUri.split(',');
    if (!header || !base64Data) {
        return NextResponse.json({ message: 'Invalid data URI format' }, { status: 400 });
    }
    const mimeType = header.split(';')[0].split(':')[1];
    const buffer = Buffer.from(base64Data, 'base64');

    // Step 1: Get crop instructions from AI
    const cropResult = await smartCropScreenshot({ photoDataUri });
    const { isScreenshot, cropBox } = cropResult;

    // Step 2: Get enhancement plan from AI (if requested)
    let enhancePlan;
    if (enhance) {
      enhancePlan = await enhanceImageQuality({ photoDataUri });
    }

    // Step 3: Process image using Sharp
    const processedBuffer = await processWithSharp(buffer, cropBox, isScreenshot, enhancePlan);

    // Step 4: Return final image as data URI
    const finalDataUri = `data:${mimeType};base64,${processedBuffer.toString('base64')}`;

    return NextResponse.json({ finalDataUri });
  } catch (error) {
    console.error('Error processing image:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json(
      { message: `Failed to process image. Details: ${errorMessage}` }, 
      { status: 500 }
    );
  }
}
