"use client";

import { useCallback, useEffect } from "react";
import {
  Eye,
  Loader2,
  PenLine,
  RotateCcw,
  Sparkles,
  Square,
  Wand2,
} from "lucide-react";
import {
  BRANCH_RUBRIC_CONFIG,
  type IssueType,
  type StudyBranch,
  type StudyYear,
} from "@/schemas/evaluation";
import { countSentences, countWords, getClipboardImageFile } from "@/lib/utils";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { usePhotoTranscribe } from "@/hooks/usePhotoTranscribe";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PhotoUploadButton } from "@/components/editor/PhotoUploadButton";
import { InteractiveText } from "@/components/editor/InteractiveText";

interface WritingCanvasProps {
  studyYear: StudyYear;
  studyBranch: StudyBranch;
  draftText: string;
  onDraftChange: (text: string) => void;
  editorMode: "edit" | "review";
  onModeChange: (mode: "edit" | "review") => void;
  sampleDraft?: string;
  onLoadSample?: () => void;
  upgrades:
    | Array<{ originalPhrase?: string; issueType?: IssueType } | undefined>
    | undefined;
  resolvedIndices: Set<number>;
  activeUpgradeIndex: number | null;
  onSelectUpgrade: (index: number) => void;
  hasEvaluation: boolean;
  isLoading: boolean;
  onEvaluate: () => void;
  onStop: () => void;
  onClearDraft: () => void;
}

export function WritingCanvas({
  studyYear,
  studyBranch,
  draftText,
  onDraftChange,
  editorMode,
  onModeChange,
  sampleDraft,
  onLoadSample,
  upgrades,
  resolvedIndices,
  activeUpgradeIndex,
  onSelectUpgrade,
  hasEvaluation,
  isLoading,
  onEvaluate,
  onStop,
  onClearDraft,
}: WritingCanvasProps) {
  const { messages } = useLocale();
  const { writingCanvas: wc } = messages;
  const handleTranscribed = useCallback(
    (text: string) => {
      onDraftChange(text);
      onModeChange("edit");
    },
    [onDraftChange, onModeChange]
  );

  const { isTranscribing, transcribeFile } =
    usePhotoTranscribe(handleTranscribed);

  useEffect(() => {
    const handleWindowPaste = (e: ClipboardEvent) => {
      if (isLoading || isTranscribing) return;
      if (document.querySelector("dialog[open]")) return;

      const imageFile = getClipboardImageFile(e.clipboardData);
      if (!imageFile) return;

      e.preventDefault();
      void transcribeFile(imageFile);
    };

    window.addEventListener("paste", handleWindowPaste);
    return () => window.removeEventListener("paste", handleWindowPaste);
  }, [isLoading, isTranscribing, transcribeFile]);

  const words = countWords(draftText);
  const sentences = countSentences(draftText);
  const [minTarget, maxTarget] =
    BRANCH_RUBRIC_CONFIG[studyBranch].targetWordsByYear[studyYear];

  const isInRange = words >= minTarget && words <= maxTarget;
  const wordBadgeStyle =
    words === 0
      ? "text-slate-500 dark:text-slate-400"
      : isInRange
        ? "text-emerald-700 font-semibold dark:text-emerald-400"
        : words < minTarget
          ? "text-amber-700 font-semibold dark:text-amber-400"
          : "text-indigo-700 font-semibold dark:text-indigo-400";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-slate-100 bg-slate-50/60 pb-3 dark:border-slate-800 dark:bg-slate-800/50">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label={wc.viewModeAria}
            className="grid grid-cols-2 rounded-xl sm:rounded-lg border border-slate-200 bg-white p-1 sm:inline-flex sm:p-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              aria-pressed={editorMode === "edit"}
              onClick={() => onModeChange("edit")}
              className={`inline-flex min-h-10 sm:min-h-8 items-center justify-center gap-1.5 rounded-lg sm:rounded-md px-3 py-1.5 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                editorMode === "edit"
                  ? "bg-[#0A382C] text-white dark:bg-emerald-600"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
              }`}
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{wc.writeEditTab}</span>
            </button>
            <button
              type="button"
              aria-pressed={editorMode === "review"}
              disabled={!hasEvaluation}
              onClick={() => onModeChange("review")}
              className={`inline-flex min-h-10 sm:min-h-8 items-center justify-center gap-1.5 rounded-lg sm:rounded-md px-3 py-1.5 text-xs md:text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                editorMode === "review"
                  ? "bg-[#0A382C] text-white dark:bg-emerald-600"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{wc.highlightsTab}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(sampleDraft || onLoadSample) && (
              <Button
                variant="outline"
                size="sm"
                disabled={isLoading || isTranscribing}
                title={
                  sampleDraft && draftText.trim() !== sampleDraft.trim()
                    ? wc.loadSampleForTopicTitle
                    : wc.loadSampleCycleTitle
                }
                onClick={() => {
                  if (sampleDraft && draftText.trim() !== sampleDraft.trim()) {
                    onDraftChange(sampleDraft);
                    onModeChange("edit");
                  } else {
                    onLoadSample?.();
                  }
                }}
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{wc.loadSample}</span>
              </Button>
            )}

            <PhotoUploadButton
              disabled={isLoading}
              isTranscribing={isTranscribing}
              onSelectFile={(file) => void transcribeFile(file)}
            />

            {draftText.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                disabled={isLoading || isTranscribing}
                onClick={onClearDraft}
                aria-label={wc.clearAria}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{wc.clear}</span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-3.5 sm:p-5 lg:p-6">
        {isTranscribing && (
          <div
            role="status"
            aria-live="polite"
            className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs md:text-sm font-semibold text-[#0A382C] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            <span>{wc.readingHandwriting}</span>
          </div>
        )}

        {editorMode === "edit" ? (
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="essay-draft-textarea"
                className="block text-sm md:text-base font-bold text-[#0F172A] dark:text-slate-100"
              >
                {wc.editorLabel}
              </label>
              <span className="hidden lg:inline text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400">
                {wc.pasteTip}
              </span>
            </div>
            <textarea
              id="essay-draft-textarea"
              name="essayText"
              dir="ltr"
              lang="en"
              rows={10}
              maxLength={4000}
              disabled={isTranscribing}
              value={draftText}
              onChange={(e) => onDraftChange(e.target.value)}
              placeholder={wc.placeholder}
              className="min-h-[210px] sm:min-h-[270px] md:min-h-[300px] xl:min-h-[340px] w-full resize-y rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 text-left text-base leading-7 text-[#0F172A] placeholder:text-slate-400 disabled:bg-slate-50 disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900"
            />
          </div>
        ) : (
          <InteractiveText
            text={draftText}
            upgrades={upgrades}
            resolvedIndices={resolvedIndices}
            activeIndex={activeUpgradeIndex}
            onSelectUpgrade={onSelectUpgrade}
          />
        )}

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5 text-xs md:text-sm">
            <span className={wordBadgeStyle}>
              {words} {words === 1 ? wc.wordSingular : wc.wordPlural} ·{" "}
              {formatMessage(wc.targetRange, {
                min: minTarget,
                max: maxTarget,
              })}
            </span>
            <span className="text-slate-400 dark:text-slate-600">·</span>
            <span className="text-slate-600 dark:text-slate-400">
              {sentences}{" "}
              {sentences === 1 ? wc.sentenceSingular : wc.sentencePlural}
            </span>
          </div>

          <div className="flex w-full sm:w-auto items-center gap-2">
            {isLoading ? (
              <Button variant="secondary" size="lg" className="w-full sm:w-auto" onClick={onStop}>
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{wc.stopGrading}</span>
              </Button>
            ) : (
              <Button
                size="lg"
                className="w-full sm:w-auto"
                onClick={onEvaluate}
                disabled={isTranscribing || draftText.trim().length < 30}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {hasEvaluation ? wc.reevaluateDraft : wc.evaluateEssay}
                </span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
