"use client";

import Image from 'next/image';
import { Download, Loader2, Trash2, AlertTriangle } from 'lucide-react';
import type { ProcessedImage } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ImageCardProps {
  image: ProcessedImage;
  onRemove: (id: string) => void;
}

export default function ImageCard({ image, onRemove }: ImageCardProps) {
  const handleDownload = () => {
    if (!image.processedDataUri) return;
    const link = document.createElement('a');
    link.href = image.processedDataUri;
    const nameParts = image.originalFile.name.split('.');
    const extension = nameParts.pop() || 'png';
    const name = nameParts.join('.');
    link.download = `${name}-revived.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderStatus = () => {
    switch (image.status) {
      case 'processing':
        return (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-background/80 backdrop-blur-sm">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Processing...</p>
          </div>
        );
      case 'completed':
        return image.processedDataUri ? (
          <Image
            src={image.processedDataUri}
            alt="Processed image"
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="rounded-lg object-contain"
          />
        ) : null;
      case 'error':
        return (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-destructive/10 p-4 text-center">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <p className="text-sm font-semibold text-destructive">Processing Failed</p>
            <p className="text-xs text-destructive/80 max-w-full truncate" title={image.error}>{image.error}</p>
          </div>
        );
      default:
        return <Skeleton className="h-full w-full rounded-lg" />;
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden shadow-md transition-all hover:shadow-xl hover:-translate-y-1">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="flex-1 overflow-hidden">
          <CardTitle className="truncate text-base" title={image.originalFile.name}>{image.originalFile.name}</CardTitle>
          <CardDescription>
            {Math.round(image.originalFile.size / 1024)} KB
          </CardDescription>
        </div>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0"
                        onClick={() => onRemove(image.id)}
                        aria-label="Remove image"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Remove</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="grid grid-cols-2 gap-4">
          <div className="relative aspect-square">
            <p className="absolute -top-5 left-0 text-xs font-medium text-muted-foreground">Original</p>
            {image.originalDataUri ? (
              <Image
                src={image.originalDataUri}
                alt="Original image"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="rounded-lg object-contain"
              />
            ) : (
              <Skeleton className="h-full w-full rounded-lg" />
            )}
          </div>
          <div className="relative aspect-square">
            <p className="absolute -top-5 left-0 text-xs font-medium text-muted-foreground">Result</p>
            {renderStatus()}
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
          disabled={image.status !== 'completed'}
          onClick={handleDownload}
        >
          <Download className="mr-2 h-4 w-4" />
          Download
        </Button>
      </CardFooter>
    </Card>
  );
}
