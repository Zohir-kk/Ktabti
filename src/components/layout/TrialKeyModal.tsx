"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut, Ticket, X } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/components/providers/LocaleContext";
import { Button } from "@/components/ui/button";

export interface ActiveTrialInfo {
  code: string;
  email: string | null;
  usedEvaluations: number;
  maxEvaluations: number | null;
  expiresAt: number;
}

interface TrialKeyModalProps {
  trial: ActiveTrialInfo | null;
  onTrialChanged: (next: ActiveTrialInfo | null) => void;
}

export function TrialKeyModal({ trial, onTrialChanged }: TrialKeyModalProps) {
  const { locale, messages } = useLocale();
  const { trial: t } = messages;
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-open modal if URL has ?trial=BAC-XXXX (and optional &email=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTrial = params.get("trial")?.trim();
    const urlEmail = params.get("email")?.trim();
    if (urlTrial && !trial) {
      setCode(urlTrial.toUpperCase());
      if (urlEmail) setEmail(urlEmail);
      dialogRef.current?.showModal();
    }
  }, [trial]);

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
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), email: email.trim() }),
      });
      const data = (await res.json().catch(() => null)) as {
        active?: boolean;
        trial?: ActiveTrialInfo;
        error?: string;
      } | null;

      if (!res.ok || !data?.active || !data.trial) {
        toast.error(data?.error || t.activateError);
        return;
      }

      onTrialChanged(data.trial);
      dialogRef.current?.close();
      toast.success(t.activateSuccess);
    } catch {
      toast.error(t.networkError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    setIsSubmitting(true);
    try {
      await fetch("/api/trial", { method: "DELETE" });
      onTrialChanged(null);
      dialogRef.current?.close();
      toast.info(t.deactivateSuccess);
    } catch {
      toast.error(t.deactivateError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const remainingLabel = trial
    ? trial.maxEvaluations === null
      ? t.unlimited
      : `${Math.max(0, trial.maxEvaluations - trial.usedEvaluations)}/${trial.maxEvaluations}`
    : null;

  return (
    <>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className={`inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl sm:rounded-lg border px-2.5 sm:px-3 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
            trial
              ? "border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-700/70 dark:bg-indigo-950/60 dark:text-indigo-200"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          }`}
        >
          <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{trial ? `${t.activePrefix}: ${remainingLabel}` : t.buttonLabel}</span>
        </button>

        {trial && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDeactivate}
            title={t.logOffTitle}
            aria-label={t.logOffTitle}
            className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1 rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.logOff}</span>
          </button>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="trial-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,28rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="trial-modal-title"
                className="text-base font-bold text-[#0F172A] dark:text-slate-100"
              >
                {trial ? t.activeTitle : t.activateTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {trial ? t.activeSubtitle : t.activateSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={t.closeModalAria}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {trial ? (
            <div className="mt-4 space-y-4">
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-700 dark:bg-slate-800/70">
                <p>
                  <span className="font-semibold text-slate-500 dark:text-slate-400">{t.keyLabel}: </span>
                  <span dir="ltr" className="font-bold text-[#0F172A] dark:text-slate-100">{trial.code}</span>
                </p>
                <p>
                  <span className="font-semibold text-slate-500 dark:text-slate-400">{t.emailLabel}: </span>
                  <span dir="ltr" className="font-semibold text-slate-800 dark:text-slate-200">
                    {trial.email}
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    {t.remainingLabel}:{" "}
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {remainingLabel} {t.evaluationsUnit}
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-slate-500 dark:text-slate-400">{t.expiresLabel}: </span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {new Date(trial.expiresAt).toLocaleDateString(
                      locale === "ar" ? "ar-DZ" : undefined
                    )}
                  </span>
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => dialogRef.current?.close()}
                >
                  {t.close}
                </Button>
                <Button
                  variant="secondary"
                  disabled={isSubmitting}
                  onClick={handleDeactivate}
                >
                  {t.logOff}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="trial-code-input"
                  className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t.trialKeyInputLabel}
                </label>
                <input
                  id="trial-code-input"
                  name="code"
                  type="text"
                  dir="ltr"
                  required
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="BAC-7K9M"
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base md:text-[15px] font-semibold uppercase tracking-wide text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                />
              </div>

              <div>
                <label
                  htmlFor="trial-email-input"
                  className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t.emailInputLabel}
                </label>
                <input
                  id="trial-email-input"
                  name="email"
                  type="email"
                  dir="ltr"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@gmail.com"
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  variant="outline"
                  onClick={() => dialogRef.current?.close()}
                >
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !code.trim() || !email.trim()}
                >
                  {isSubmitting ? t.activating : t.activate}
                </Button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
