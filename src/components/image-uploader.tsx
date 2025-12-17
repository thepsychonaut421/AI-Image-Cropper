"use client";

import { useRef, type DragEvent, useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface ImageUploaderProps {
  onUpload: (files: FileList) => void;
}

export default function ImageUploader({ onUpload }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
    // Reset input value to allow re-uploading the same file
    e.target.value = '';
  };
  
  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`relative flex aspect-[16/7] max-h-64 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300
      ${isDragging ? 'border-primary bg-accent/20 scale-105' : 'border-border hover:border-primary/50'}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png, image/jpeg, image/webp, image/gif"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="flex flex-col items-center gap-4 transition-transform duration-300" style={{ transform: isDragging ? 'translateY(-8px)' : 'translateY(0)' }}>
        <div className={`rounded-full border-8 p-4 transition-colors ${isDragging ? 'border-accent/30 bg-accent/20' : 'bg-secondary'}`}>
          <UploadCloud className={`h-12 w-12 transition-colors ${isDragging ? 'text-primary' : 'text-muted-foreground'}`} />
        </div>
        <div className="flex flex-col">
          <p className="text-lg font-semibold">Drag & drop files or click to upload</p>
          <p className="text-sm text-muted-foreground">Supports batch processing for multiple images.</p>
        </div>
      </div>
    </div>
  );
}
