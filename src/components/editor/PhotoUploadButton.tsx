"use client";

import { useRef } from "react";
import { Camera, Loader2 } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleContext";
import { Button } from "@/components/ui/button";

interface PhotoUploadButtonProps {
  disabled?: boolean;
  isTranscribing: boolean;
  onSelectFile: (file: File) => void;
  label?: string;
  loadingLabel?: string;
  title?: string;
  ariaLabel?: string;
}

export function PhotoUploadButton({
  disabled,
  isTranscribing,
  onSelectFile,
  label,
  loadingLabel,
  title,
  ariaLabel,
}: PhotoUploadButtonProps) {
  const { messages } = useLocale();
  const { photoUpload } = messages;
  const resolvedLabel = label ?? photoUpload.defaultLabel;
  const resolvedLoadingLabel = loadingLabel ?? photoUpload.defaultLoadingLabel;
  const resolvedTitle = title ?? photoUpload.defaultTitle;
  const resolvedAriaLabel = ariaLabel ?? photoUpload.defaultAriaLabel;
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
        aria-label={resolvedAriaLabel}
      />
      <Button
        variant="outline"
        size="sm"
        disabled={disabled || isTranscribing}
        onClick={() => fileInputRef.current?.click()}
        title={resolvedTitle}
      >
        {isTranscribing ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>{resolvedLoadingLabel}</span>
          </>
        ) : (
          <>
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{resolvedLabel}</span>
          </>
        )}
      </Button>
    </>
  );
}
