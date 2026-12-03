"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquarePlus, Star, X } from "lucide-react";
import { toast } from "sonner";
import type { FeedbackCategory } from "@/lib/feedback";
import type { StudyBranch, StudyYear } from "@/schemas/evaluation";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { Button } from "@/components/ui/button";

interface FeedbackModalProps {
  studyYear: StudyYear;
  studyBranch: StudyBranch;
  variant?: "icon" | "footer";
}

const CATEGORIES: FeedbackCategory[] = ["suggestion", "bug", "praise", "other"];

export function FeedbackModal({
  studyYear,
  studyBranch,
  variant = "icon",
}: FeedbackModalProps) {
  const { locale, messages } = useLocale();
  const { userFeedback: uf } = messages;
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [category, setCategory] = useState<FeedbackCategory>("suggestion");
  const [rating, setRating] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const openModal = () => {
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = message.trim();
    if (cleaned.length < 5) {
      toast.error(uf.minLengthHint);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          rating: rating > 0 ? rating : undefined,
          message: cleaned,
          name: name.trim() || undefined,
          contact: contact.trim() || undefined,
          studyYear,
          studyBranch,
          locale,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        toast.error(data?.error || uf.errorToast);
        return;
      }

      setMessage("");
      setRating(0);
      closeModal();
      toast.success(uf.successToast);
    } catch {
      toast.error(uf.networkErrorToast);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={openModal}
          aria-label={uf.navButtonLabel}
          title={uf.navButtonTitle}
          className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0A382C] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-300 cursor-pointer"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <Button variant="outline" size="sm" onClick={openModal}>
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>{uf.footerButton}</span>
        </Button>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="feedback-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,32rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <form onSubmit={handleSubmit} className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="feedback-modal-title"
                className="text-base font-bold text-[#0F172A] dark:text-slate-100"
              >
                {uf.modalTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {uf.modalSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label={uf.closeModalAria}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* Optional 1-5 Star Rating */}
            <div>
              <p className="mb-1.5 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                {uf.ratingLabel}{" "}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  {uf.ratingOptional}
                </span>
              </p>
              <div className="flex items-center gap-1.5" role="group" aria-label={uf.ratingLabel}>
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= rating;
                  return (
                    <button
                      key={star}
                      type="button"
                      aria-pressed={rating === star}
                      aria-label={formatMessage(uf.starAria, { star })}
                      onClick={() => setRating((prev) => (prev === star ? 0 : star))}
                      className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? "border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-400"
                          : "border-slate-200 bg-slate-50 text-slate-400 hover:text-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500 dark:hover:text-amber-400"
                      }`}
                    >
                      <Star
                        className={`h-4 w-4 ${active ? "fill-current" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category */}
            <div>
              <p className="mb-1.5 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                {uf.categoryLabel}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCategory(cat)}
                      className={`min-h-10 rounded-xl border px-2.5 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                        selected
                          ? "border-[#0A382C] bg-[#0A382C] text-white dark:border-emerald-500 dark:bg-emerald-600"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {uf.categories[cat]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor={`feedback-message-${variant}`}
                className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                {uf.messageLabel}
              </label>
              <textarea
                id={`feedback-message-${variant}`}
                name="message"
                dir="auto"
                required
                minLength={5}
                maxLength={1500}
                rows={4}
                autoFocus
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={uf.messagePlaceholder}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
              />
            </div>

            {/* Optional Name & Contact */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col">
                <label
                  htmlFor={`feedback-name-${variant}`}
                  className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  {uf.nameLabel}{" "}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    {uf.optionalHint}
                  </span>
                </label>
                <input
                  id={`feedback-name-${variant}`}
                  name="name"
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={uf.namePlaceholder}
                  className="mt-auto min-h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                />
              </div>

              <div className="flex flex-col">
                <label
                  htmlFor={`feedback-contact-${variant}`}
                  className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  {uf.contactLabel}{" "}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    {uf.optionalHint}
                  </span>
                </label>
                <input
                  id={`feedback-contact-${variant}`}
                  name="contact"
                  type="text"
                  dir="auto"
                  maxLength={120}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={uf.contactPlaceholder}
                  className="mt-auto min-h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={closeModal}>
              {uf.cancel}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || message.trim().length < 5}
            >
              {isSubmitting ? uf.submitting : uf.submit}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
