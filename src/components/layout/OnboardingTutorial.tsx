"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  FileText,
  GraduationCap,
  HelpCircle,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { useLocale } from "@/components/providers/LocaleContext";
import { Button } from "@/components/ui/button";
import { DarjaText } from "@/components/feedback/DarjaText";

const TUTORIAL_STORAGE_KEY = "ktabti:tutorial:seen:v1";

const STEP_ICONS = [GraduationCap, FileText, Camera, Sparkles] as const;

interface OnboardingTutorialProps {
  showDarja: boolean;
  onTrySample?: () => void;
}

export function OnboardingTutorial({
  showDarja,
  onTrySample,
}: OnboardingTutorialProps) {
  const { messages } = useLocale();
  const { tutorial } = messages;
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const markSeen = useCallback(() => {
    try {
      window.localStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const openTutorial = useCallback(() => {
    setStepIndex(0);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, []);

  const closeTutorial = useCallback(() => {
    markSeen();
    dialogRef.current?.close();
  }, [markSeen]);

  // Show once automatically for first-time visitors (skip if activating a ?trial= invite link)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (window.location.search.includes("trial=")) return;
        if (window.localStorage.getItem(TUTORIAL_STORAGE_KEY) === "1") return;
      } catch {
        return;
      }
      if (document.querySelector("dialog[open]")) return;
      if (dialogRef.current && !dialogRef.current.open) {
        setStepIndex(0);
        dialogRef.current.showModal();
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist "seen" however the modal is dismissed (Esc, backdrop, X, or button)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => markSeen();
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [markSeen]);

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

  const currentStep = tutorial.steps[stepIndex];
  const StepIcon = STEP_ICONS[stepIndex] ?? GraduationCap;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === tutorial.steps.length - 1;

  const handleTrySample = () => {
    closeTutorial();
    onTrySample?.();
  };

  return (
    <>
      <button
        type="button"
        onClick={openTutorial}
        aria-label={tutorial.openAriaLabel}
        title={tutorial.openTitle}
        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="tutorial-dialog-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,34rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0A382C] border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-400 dark:border-emerald-800/70">
                <StepIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#0A382C] dark:text-emerald-400">
                  {tutorial.quickGuidePrefix} · {currentStep.badge}
                </p>
                <h1
                  id="tutorial-dialog-title"
                  className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-100"
                >
                  {currentStep.title}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={closeTutorial}
              aria-label={tutorial.closeAriaLabel}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label={tutorial.stepsAriaLabel}
            className="mt-4 grid grid-cols-4 gap-2"
          >
            {tutorial.steps.map((s, idx) => {
              const active = idx === stepIndex;
              const completed = idx < stepIndex;
              return (
                <button
                  key={s.badge}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={s.badge}
                  onClick={() => setStepIndex(idx)}
                  className={`h-2 rounded-full transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0A382C] dark:bg-emerald-400"
                      : completed
                        ? "bg-emerald-300 dark:bg-emerald-700"
                        : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              );
            })}
          </div>

          <div className="mt-4 space-y-3">
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
              {currentStep.english}
            </p>

            {showDarja && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5 dark:border-emerald-800/70 dark:bg-emerald-950/35">
                <DarjaText
                  text={currentStep.darja}
                  className="text-[15px] sm:text-base leading-7 text-[#0F172A] dark:text-slate-100"
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {isFirst ? (
                <Button
                  variant="ghost"
                  className="w-full sm:w-auto"
                  onClick={closeTutorial}
                >
                  {tutorial.skip}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  <span>{tutorial.back}</span>
                </Button>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              {isLast ? (
                <>
                  {onTrySample && (
                    <Button
                      variant="outline"
                      className="w-full sm:w-auto"
                      onClick={handleTrySample}
                    >
                      <Wand2 className="h-4 w-4" aria-hidden="true" />
                      <span>{tutorial.trySample}</span>
                    </Button>
                  )}
                  <Button
                    autoFocus
                    className="w-full sm:w-auto"
                    onClick={closeTutorial}
                  >
                    <span>{tutorial.startWriting}</span>
                  </Button>
                </>
              ) : (
                <Button
                  autoFocus
                  className="w-full sm:w-auto"
                  onClick={() =>
                    setStepIndex((i) => Math.min(tutorial.steps.length - 1, i + 1))
                  }
                >
                  <span>{tutorial.next}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
