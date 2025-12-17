"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ProcessedImage } from '@/lib/types';

import Header from '@/components/header';
import ImageUploader from '@/components/image-uploader';
import ImageCard from '@/components/image-card';
import { useToast } from '@/hooks/use-toast';

async function processImage(originalDataUri: string, enhance: boolean): Promise<{ finalDataUri: string }> {
  const response = await fetch('/api/process-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      photoDataUri: originalDataUri,
      enhance,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred.' }));
    throw new Error(errorData.message || 'Failed to process image.');
  }

  return response.json();
}


export default function Home() {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [enhanceQuality, setEnhanceQuality] = useState(true);
  const { toast } = useToast();

  const updateImageState = useCallback((id: string, updates: Partial<Omit<ProcessedImage, 'id'>>) => {
    setImages(currentImages =>
      currentImages.map(img => (img.id === id ? { ...img, ...updates } : img))
    );
  }, []);

  const handleUpload = (files: FileList) => {
    const newImages: ProcessedImage[] = Array.from(files).map(file => {
      if (!file.type.startsWith('image/')) {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: `${file.name} is not a valid image file.`,
        });
        return null;
      }
      return {
        id: `${file.name}-${Date.now()}`,
        originalFile: file,
        originalDataUri: '',
        status: 'pending',
      };
    }).filter((img): img is ProcessedImage => img !== null);

    newImages.forEach(image => {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateImageState(image.id, { originalDataUri: e.target?.result as string });
      };
      reader.onerror = () => {
        updateImageState(image.id, { status: 'error', error: 'Failed to read file.' });
      };
      reader.readAsDataURL(image.originalFile);
    });

    setImages(currentImages => [...currentImages, ...newImages]);
  };

  const handleRemoveImage = (id: string) => {
    setImages(currentImages => currentImages.filter(img => img.id !== id));
  };
  
  useEffect(() => {
    images.forEach(image => {
      if (image.status === 'pending' && image.originalDataUri) {
        updateImageState(image.id, { status: 'processing' });
        
        processImage(image.originalDataUri, enhanceQuality)
          .then(result => {
            updateImageState(image.id, {
              status: 'completed',
              processedDataUri: result.finalDataUri,
            });
          })
          .catch(error => {
            console.error(error);
            updateImageState(image.id, {
              status: 'error',
              error: error.message || 'An unknown error occurred.',
            });
            toast({
                variant: "destructive",
                title: `Processing Failed for ${image.originalFile.name}`,
                description: error.message || "Please try another image.",
            });
          });
      }
    });
  }, [images, enhanceQuality, updateImageState, toast]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header enhanceQuality={enhanceQuality} onEnhanceChange={setEnhanceQuality} />

      <main className="flex-1">
        <section className="container mx-auto px-4 py-8 md:px-6 md:py-12">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl font-headline">
              Revive Your Photos with AI
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Automatically crop screenshots and enhance image quality with a single click. Upload multiple images for batch processing.
            </p>
          </div>
          <div className="mt-8">
            <ImageUploader onUpload={handleUpload} />
          </div>
        </section>

        {images.length > 0 && (
          <section className="container mx-auto px-4 pb-12 md:px-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {images.map(image => (
                <ImageCard key={image.id} image={image} onRemove={handleRemoveImage} />
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t bg-background/50">
        <div className="container mx-auto flex h-14 items-center justify-center px-4 md:px-6">
          <p className="text-sm text-muted-foreground">
            Created with AI for Image Reviver.
          </p>
        </div>
      </footer>
    </div>
  );
}
