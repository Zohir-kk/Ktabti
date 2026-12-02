"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { compressImageToDataUrl, getOrCreateVisitorId } from "@/lib/utils";
import type { TranscribeMode, TranscribeResult } from "@/schemas/evaluation";

const TRANSCRIBE_COPY: Record<
  TranscribeMode,
  { success: string; unreadable: string }
> = {
  essay: {
    success:
      "Image transcribed! Review the text for any misreads, then click Evaluate.",
    unreadable:
      "Could not read an English essay from this image. Try better lighting or a closer shot.",
  },
  topic: {
    success:
      "Topic scanned! Review the prompt text and trim if needed before writing.",
    unreadable:
      "Could not read an English exam topic from this image. Try better lighting or a closer shot.",
  },
};

/**
 * Shared client hook for compressing an image file (uploaded, captured, or pasted)
 * and transcribing handwritten/printed English essays or exam topics via /api/transcribe.
 */
export function usePhotoTranscribe(
  onTranscribed: (text: string) => void,
  mode: TranscribeMode = "essay"
) {
  const [isTranscribing, setIsTranscribing] = useState(false);
  const copy = TRANSCRIBE_COPY[mode];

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

        const visitorId = getOrCreateVisitorId();
        const res = await fetch("/api/transcribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(visitorId ? { "x-ktabti-visitor": visitorId } : {}),
          },
          body: JSON.stringify({ imageDataUrl, mode }),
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
          toast.warning(data?.confidenceNote || copy.unreadable);
          return;
        }

        onTranscribed(data.text.trim());
        toast.success(copy.success);
      } catch {
        toast.error(
          "Could not reach /api/transcribe. Make sure the Next.js server is running and retry."
        );
      } finally {
        setIsTranscribing(false);
      }
    },
    [copy.success, copy.unreadable, mode, onTranscribed]
  );

  return { isTranscribing, transcribeFile };
}
