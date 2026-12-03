"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { compressImageToDataUrl, getOrCreateVisitorId } from "@/lib/utils";
import type { TranscribeMode, TranscribeResult } from "@/schemas/evaluation";

/**
 * Shared client hook for compressing an image file (uploaded, captured, or pasted)
 * and transcribing handwritten/printed English essays or exam topics via /api/transcribe.
 */
export function usePhotoTranscribe(
  onTranscribed: (text: string) => void,
  mode: TranscribeMode = "essay"
) {
  const { messages } = useLocale();
  const { photoUpload } = messages;
  const [isTranscribing, setIsTranscribing] = useState(false);
  const successCopy =
    mode === "essay" ? photoUpload.essaySuccess : photoUpload.topicSuccess;
  const unreadableCopy =
    mode === "essay"
      ? photoUpload.essayUnreadable
      : photoUpload.topicUnreadable;

  const transcribeFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error(photoUpload.invalidImageType);
        return;
      }

      setIsTranscribing(true);
      try {
        let imageDataUrl: string;
        try {
          imageDataUrl = await compressImageToDataUrl(file);
        } catch {
          toast.error(photoUpload.decodeError);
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
              formatMessage(photoUpload.uploadFailed, { status: res.status })
          );
          return;
        }

        if (!data || data.status !== "ok" || !data.text?.trim()) {
          toast.warning(data?.confidenceNote || unreadableCopy);
          return;
        }

        onTranscribed(data.text.trim());
        toast.success(successCopy);
      } catch {
        toast.error(photoUpload.networkError);
      } finally {
        setIsTranscribing(false);
      }
    },
    [mode, onTranscribed, photoUpload, successCopy, unreadableCopy]
  );

  return { isTranscribing, transcribeFile };
}
