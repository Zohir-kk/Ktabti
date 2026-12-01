"use client";

import { useRef } from "react";
import { Camera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PhotoUploadButtonProps {
  disabled?: boolean;
  isTranscribing: boolean;
  onSelectFile: (file: File) => void;
}

export function PhotoUploadButton({
  disabled,
  isTranscribing,
  onSelectFile,
}: PhotoUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    onSelectFile(file);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload photo of handwritten essay"
      />
      <Button
        variant="outline"
        size="sm"
        disabled={disabled || isTranscribing}
        onClick={() => fileInputRef.current?.click()}
        title="Snap, upload, or paste (Ctrl+V) a photo of your essay"
      >
        {isTranscribing ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Reading Image...</span>
          </>
        ) : (
          <>
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Photo</span>
          </>
        )}
      </Button>
    </>
  );
}
