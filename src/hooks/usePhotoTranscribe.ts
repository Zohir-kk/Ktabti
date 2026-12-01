"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { compressImageToDataUrl } from "@/lib/utils";
import type { TranscribeResult } from "@/schemas/evaluation";

/**
 * Shared client hook for compressing an image file (uploaded or pasted)
 * and transcribing handwritten/printed English essays via /api/transcribe.
 */
export function usePhotoTranscribe(onTranscribed: (text: string) => void) {
  const [isTranscribing, setIsTranscribing] = useState(false);

  const transcribeFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Please use an image file (JPG, PNG, or WebP).");
        return;
      }

      setIsTranscribing(true);
      try {
        let imageDataUrl: string;
        try {
          imageDataUrl = await compressImageToDataUrl(file);
        } catch {
          toast.error(
            "Could not decode this image file. Please try a JPG or PNG photo."
          );
          return;
        }

        const res = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageDataUrl }),
        });

        const rawText = await res.text();
        let data: (Partial<TranscribeResult> & { error?: string }) | null =
          null;
        try {
          data = rawText ? JSON.parse(rawText) : null;
        } catch {
          data = null;
        }

        if (!res.ok) {
          toast.error(
            data?.error ||
              `Photo upload failed (HTTP ${res.status}). Check server logs for details.`
          );
          return;
        }

        if (!data || data.status !== "ok" || !data.text?.trim()) {
          toast.warning(
            data?.confidenceNote ||
              "Could not read an English essay from this image. Try better lighting or a closer shot."
          );
          return;
        }

        onTranscribed(data.text.trim());
        toast.success(
          "Image transcribed! Review the text for any misreads, then click Evaluate."
        );
      } catch {
        toast.error(
          "Could not reach /api/transcribe. Make sure the Next.js server is running and retry."
        );
      } finally {
        setIsTranscribing(false);
      }
    },
    [onTranscribed]
  );

  return { isTranscribing, transcribeFile };
}
