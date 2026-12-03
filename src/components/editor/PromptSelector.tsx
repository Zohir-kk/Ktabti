"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  FileEdit,
  FileText,
  LayoutList,
  ListChecks,
  Loader2,
  X,
} from "lucide-react";
import {
  LAYOUT_CHEAT_SHEET,
  type WritingPrompt,
} from "@/data/prompts";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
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
  const { messages } = useLocale();
  const { promptSelector: ps, layouts } = messages;
  const activePrompt = selectedPromptId
    ? prompts.find((p) => p.id === selectedPromptId)
    : undefined;

  const groupedPrompts = useMemo(() => {
    const groups = new Map<string, WritingPrompt[]>();
    for (const p of prompts) {
      const list = groups.get(p.unit) ?? [];
      list.push(p);
      groups.set(p.unit, list);
    }
    return Array.from(groups.entries());
  }, [prompts]);

  const activeLayout = activePrompt
    ? layouts[activePrompt.layoutType]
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
              {ps.heading}{" "}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {ps.optional}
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
                {ps.useCurriculumTopic}
              </Button>
            )}
            <PhotoUploadButton
              disabled={disabled}
              isTranscribing={isTranscribing}
              onSelectFile={(file) => void transcribeFile(file)}
              label={ps.scanTopic}
              loadingLabel={ps.readingTopic}
              title={ps.scanTopicTitle}
              ariaLabel={ps.scanTopicAria}
            />
            <Button
              variant="outline"
              size="sm"
              disabled={disabled || isTranscribing}
              onClick={openModal}
            >
              <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
              {useCustomPrompt ? ps.editCustomTopic : ps.pasteOwnTopic}
            </Button>
          </div>
        </div>

        {!useCustomPrompt && (
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              id="topic-select"
              name="topic"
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
                {formatMessage(ps.selectPlaceholder, { count: prompts.length })}
              </option>
              {groupedPrompts.map(([unit, unitPrompts]) => (
                <optgroup key={unit} label={unit} dir="ltr">
                  {unitPrompts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.genre})
                    </option>
                  ))}
                </optgroup>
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
            <span>{ps.readingTopicStatus}</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {(useCustomPrompt || activePrompt) &&
          (useCustomPrompt ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 dark:border-emerald-800/70 dark:bg-emerald-950/35">
              <div className="mb-1.5 flex items-center gap-2">
                <Badge variant="emerald">{ps.customTopicBadge}</Badge>
              </div>
              <p
                dir="auto"
                className="whitespace-pre-line text-sm md:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200"
              >
                {customPromptText}
              </p>
            </div>
          ) : activePrompt ? (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="default" dir="ltr">{activePrompt.unit}</Badge>
                <Badge variant="outline" dir="ltr">{activePrompt.genre}</Badge>
                <Badge variant="secondary">
                  {ps.targetPrefix}: <span dir="ltr">{activePrompt.targetWords}</span>
                </Badge>
              </div>
              <p
                dir="ltr"
                lang="en"
                className="text-left text-sm md:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200"
              >
                {activePrompt.promptText}
              </p>

              {activeLayout && (
                <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3 py-2 text-xs md:text-sm text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100">
                  <span className="font-bold text-[#0A382C] dark:text-emerald-300">
                    {ps.layoutTipPrefix} ({activeLayout.label}):{" "}
                  </span>
                  <span>{activeLayout.structure}</span>
                </div>
              )}

              {activePrompt.guidedNotes && activePrompt.guidedNotes.length > 0 && (
                <div className="border-t border-slate-200 pt-2.5 dark:border-slate-700">
                  <button
                    type="button"
                    aria-expanded={showNotes}
                    onClick={() => setShowNotes((v) => !v)}
                    className="inline-flex min-h-9 items-center gap-1.5 text-xs md:text-sm font-semibold text-[#0A382C] hover:underline cursor-pointer dark:text-emerald-400"
                  >
                    <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showNotes ? ps.hideNotes : ps.showNotes}</span>
                  </button>
                  {showNotes && (
                    <ul
                      dir="ltr"
                      lang="en"
                      className="mt-2 list-disc space-y-1.5 pl-5 text-left text-sm md:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300"
                    >
                      {activePrompt.guidedNotes.map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ) : null)}

        <details className="group rounded-xl border border-slate-200/90 bg-slate-50/50 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900/50">
          <summary className="flex min-h-9 list-none items-center justify-between gap-2 text-xs md:text-sm font-semibold text-slate-700 hover:text-[#0A382C] cursor-pointer dark:text-slate-300 dark:hover:text-emerald-300 [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1.5">
              <LayoutList
                className="h-3.5 w-3.5 text-[#0A382C] dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>{ps.cheatSheetHeading}</span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180 dark:text-slate-400"
              aria-hidden="true"
            />
          </summary>
          <ul className="mt-2.5 space-y-2 border-t border-slate-200 pt-2.5 text-xs md:text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
            {LAYOUT_CHEAT_SHEET.map((item) => {
              const localized = layouts[item.type];
              return (
                <li key={item.type}>
                  <span className="font-bold text-[#0F172A] dark:text-slate-100">
                    {localized.label}:{" "}
                  </span>
                  <span>{localized.structure}</span>
                </li>
              );
            })}
          </ul>
        </details>
      </CardContent>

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
                {ps.modalTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {ps.modalSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label={ps.closeModalAria}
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
                {ps.modalTextareaLabel}
              </label>
              <PhotoUploadButton
                disabled={disabled}
                isTranscribing={isTranscribing}
                onSelectFile={(file) => void transcribeFile(file)}
                label={ps.scanTopicInsideLabel}
                loadingLabel={ps.readingTopic}
                title={ps.scanTopicInsideTitle}
                ariaLabel={ps.scanTopicInsideAria}
              />
            </div>
            <textarea
              id="custom-prompt-textarea"
              name="customPrompt"
              dir="ltr"
              required
              minLength={10}
              maxLength={MAX_TOPIC_LENGTH}
              rows={5}
              autoFocus
              disabled={isTranscribing}
              value={draftCustomPrompt}
              onChange={(e) => setDraftCustomPrompt(e.target.value)}
              onPaste={handleModalPaste}
              placeholder={ps.modalPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal}>
              {ps.cancel}
            </Button>
            <Button
              type="submit"
              disabled={isTranscribing || draftCustomPrompt.trim().length < 10}
            >
              {ps.useThisPrompt}
            </Button>
          </div>
        </form>
      </dialog>
    </Card>
  );
}
