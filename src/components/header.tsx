"use client";

import { Logo } from '@/components/icons';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface HeaderProps {
  enhanceQuality: boolean;
  onEnhanceChange: (checked: boolean) => void;
}

export default function Header({ enhanceQuality, onEnhanceChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Logo className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold tracking-tighter text-primary">Image Reviver</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="enhance-quality"
            checked={enhanceQuality}
            onCheckedChange={onEnhanceChange}
            aria-label="Enhance image quality"
          />
          <Label htmlFor="enhance-quality" className="cursor-pointer select-none">
            Enhance Quality
          </Label>
        </div>
      </div>
    </header>
  );
}
