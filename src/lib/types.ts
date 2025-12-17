export type ImageStatus = 'pending' | 'processing' | 'completed' | 'error';

export interface ProcessedImage {
  id: string;
  originalFile: File;
  originalDataUri: string;
  processedDataUri?: string;
  status: ImageStatus;
  error?: string;
}
