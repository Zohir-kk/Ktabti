"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileEdit, FileText, ListChecks, Loader2, X } from "lucide-react";
import type { WritingPrompt } from "@/data/prompts";
import { getClipboardImageFile } from "@/lib/utils";
import { usePhotoTranscribe } from "@/hooks/usePhotoTranscribe";
import { PhotoUploadButton } from "@/components/editor/PhotoUploadButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface PromptSelectorProps {
  prompts: WritingPrompt[];
  selectedPromptId: string;
  onSelectPrompt: (id: string) => void;
  useCustomPrompt: boolean;
  onToggleCustomPrompt: (useCustom: boolean) => void;
  customPromptText: string;
  onCustomPromptChange: (text: string) => void;
  disabled?: boolean;
}

const MAX_TOPIC_LENGTH = 2000;

export function PromptSelector({
  prompts,
  selectedPromptId,
  onSelectPrompt,
  useCustomPrompt,
  onToggleCustomPrompt,
  customPromptText,
  onCustomPromptChange,
  disabled = false,
}: PromptSelectorProps) {
  const activePrompt = selectedPromptId
    ? prompts.find((p) => p.id === selectedPromptId)
    : undefined;

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [draftCustomPrompt, setDraftCustomPrompt] = useState(customPromptText);
  const [showNotes, setShowNotes] = useState(true);

  const handleTopicTranscribed = useCallback(
    (text: string) => {
      const normalized = text.trim().slice(0, MAX_TOPIC_LENGTH);
      setDraftCustomPrompt(normalized);

      if (dialogRef.current?.open) {
        return;
      }

      if (normalized.length >= 10) {
        onCustomPromptChange(normalized);
        onToggleCustomPrompt(true);
      } else {
        dialogRef.current?.showModal();
      }
    },
    [onCustomPromptChange, onToggleCustomPrompt]
  );

  const { isTranscribing, transcribeFile } = usePhotoTranscribe(
    handleTopicTranscribed,
    "topic"
  );

  const openModal = () => {
    setDraftCustomPrompt(customPromptText);
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleSaveCustomPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftCustomPrompt.trim();
    if (cleaned.length < 10) return;
    onCustomPromptChange(cleaned);
    onToggleCustomPrompt(true);
    closeModal();
  };

  const handleModalPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (disabled || isTranscribing) return;
    const imageFile = getClipboardImageFile(e.clipboardData);
    if (!imageFile) return;

    e.preventDefault();
    void transcribeFile(imageFile);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
            <label
              htmlFor="topic-select"
              className="text-sm md:text-base font-bold text-[#0F172A] dark:text-slate-100"
            >
              1. Exam Topic{" "}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                (Optional)
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {useCustomPrompt && (
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || isTranscribing}
                onClick={() => onToggleCustomPrompt(false)}
              >
                Use Curriculum Topic
              </Button>
            )}
            <PhotoUploadButton
              disabled={disabled}
              isTranscribing={isTranscribing}
              onSelectFile={(file) => void transcribeFile(file)}
              label="Scan Topic"
              loadingLabel="Reading Topic..."
              title="Snap or upload a photo of your Written Expression exam topic"
              ariaLabel="Take or upload a photo of your exam topic"
            />
            <Button
              variant="outline"
              size="sm"
              disabled={disabled || isTranscribing}
              onClick={openModal}
            >
              <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
              {useCustomPrompt ? "Edit Custom Topic" : "Paste Own Topic"}
            </Button>
          </div>
        </div>

        {!useCustomPrompt && (
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              id="topic-select"
              value={activePrompt?.id || ""}
              disabled={disabled || isTranscribing}
              onChange={(e) => onSelectPrompt(e.target.value)}
              className={`min-h-11 sm:min-h-10 w-full rounded-xl sm:rounded-lg border border-slate-200 bg-slate-50 px-3 text-base md:text-[15px] font-semibold dark:border-slate-700 dark:bg-slate-800 ${
                activePrompt
                  ? "text-[#0F172A] dark:text-slate-100"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <option value="">
                Optional: pick an exam topic (or paste / scan your own)...
              </option>
              {prompts.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.unit}] {p.title} ({p.genre})
                </option>
              ))}
            </select>
          </div>
        )}

        {isTranscribing && (
          <div
            role="status"
            aria-live="polite"
            className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs md:text-sm font-semibold text-[#0A382C] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            <span>Reading exam topic from your photo...</span>
          </div>
        )}
      </CardHeader>

      {(useCustomPrompt || activePrompt) && (
        <CardContent className="space-y-3">
          {useCustomPrompt ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 dark:border-emerald-800/70 dark:bg-emerald-950/35">
              <div className="mb-1.5 flex items-center gap-2">
                <Badge variant="emerald">Your Custom Topic</Badge>
              </div>
              <p className="whitespace-pre-line text-sm md:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                {customPromptText}
              </p>
            </div>
          ) : activePrompt ? (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="default">{activePrompt.unit}</Badge>
                <Badge variant="outline">{activePrompt.genre}</Badge>
                <Badge variant="secondary">Target: {activePrompt.targetWords}</Badge>
              </div>
              <p className="text-sm md:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                {activePrompt.promptText}
              </p>

              {activePrompt.guidedNotes && activePrompt.guidedNotes.length > 0 && (
                <div className="border-t border-slate-200 pt-2.5 dark:border-slate-700">
                  <button
                    type="button"
                    aria-expanded={showNotes}
                    onClick={() => setShowNotes((v) => !v)}
                    className="inline-flex min-h-9 items-center gap-1.5 text-xs md:text-sm font-semibold text-[#0A382C] hover:underline cursor-pointer dark:text-emerald-400"
                  >
                    <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {showNotes ? "Hide" : "Show"} Guided Notes
                    </span>
                  </button>
                  {showNotes && (
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm md:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {activePrompt.guidedNotes.map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </CardContent>
      )}

      {/* Native <dialog> modal without redundant role/aria-modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="custom-prompt-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,34rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <form onSubmit={handleSaveCustomPrompt} className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="custom-prompt-title"
                className="text-base font-bold text-[#0F172A] dark:text-slate-100"
              >
                Paste or Scan Your Exam Topic
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Type, paste (text or screenshot), or snap a photo of any Written Expression prompt.
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close modal"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="custom-prompt-textarea"
                className="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Topic Instructions
              </label>
              <PhotoUploadButton
                disabled={disabled}
                isTranscribing={isTranscribing}
                onSelectFile={(file) => void transcribeFile(file)}
                label="Scan Topic Photo"
                loadingLabel="Reading Topic..."
                title="Snap, upload, or Ctrl+V paste an exam topic image"
                ariaLabel="Take or upload a photo of your exam topic inside the editor"
              />
            </div>
            <textarea
              id="custom-prompt-textarea"
              name="customPrompt"
              required
              minLength={10}
              maxLength={MAX_TOPIC_LENGTH}
              rows={5}
              autoFocus
              disabled={isTranscribing}
              value={draftCustomPrompt}
              onChange={(e) => setDraftCustomPrompt(e.target.value)}
              onPaste={handleModalPaste}
              placeholder="e.g. Write an article of about 80 to 120 words explaining the role of youth in fighting corruption... (or paste/scan a photo)"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isTranscribing || draftCustomPrompt.trim().length < 10}
            >
              Use This Prompt
            </Button>
          </div>
        </form>
      </dialog>
    </Card>
  );
}
