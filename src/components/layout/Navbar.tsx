"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  KeyRound,
  Languages,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  BRANCH_RUBRIC_CONFIG,
  getBranchDisplayLabel,
  VALID_BRANCHES_BY_YEAR,
  type StudyBranch,
  type StudyYear,
} from "@/schemas/evaluation";
import { Button } from "@/components/ui/button";
import {
  TrialKeyModal,
  type ActiveTrialInfo,
} from "@/components/layout/TrialKeyModal";

interface NavbarProps {
  studyYear: StudyYear;
  onYearChange: (year: StudyYear) => void;
  studyBranch: StudyBranch;
  onBranchChange: (branch: StudyBranch) => void;
  showDarja: boolean;
  onToggleDarja: () => void;
  trialRefreshSignal?: number;
}

const YEARS: StudyYear[] = ["1AS", "2AS", "3AS"];

export function Navbar({
  studyYear,
  onYearChange,
  studyBranch,
  onBranchChange,
  showDarja,
  onToggleDarja,
  trialRefreshSignal = 0,
}: NavbarProps) {
  const validBranches = VALID_BRANCHES_BY_YEAR[studyYear];
  const rubricMax = BRANCH_RUBRIC_CONFIG[studyBranch].maxTotal;

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [activeTrial, setActiveTrial] = useState<ActiveTrialInfo | null>(null);
  const [passcode, setPasscode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/admin")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isUnlimited?: boolean; configured?: boolean } | null) => {
        if (!data) return;
        setIsUnlimited(Boolean(data.isUnlimited));
        setAdminConfigured(Boolean(data.configured));
        if (data.isUnlimited) {
          fetch("/api/admin/notifications")
            .then((r) => (r.ok ? r.json() : null))
            .then((n: { unreadCount?: number } | null) => {
              if (typeof n?.unreadCount === "number") {
                setUnreadAlerts(n.unreadCount);
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        // Ignore network error on initial check
      });
  }, []);

  useEffect(() => {
    fetch("/api/trial")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { active?: boolean; trial?: ActiveTrialInfo } | null) => {
        if (data?.active && data.trial) {
          setActiveTrial(data.trial);
        } else {
          setActiveTrial(null);
        }
      })
      .catch(() => {
        // Ignore network error
      });
  }, [trialRefreshSignal]);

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

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json().catch(() => null)) as {
        isUnlimited?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.isUnlimited) {
        toast.error(data?.error || "Invalid admin key.");
        return;
      }
      setIsUnlimited(true);
      setPasscode("");
      dialogRef.current?.close();
      toast.success("Unlimited evaluations unlocked for this browser!");
    } catch {
      toast.error("Could not verify admin key.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLock = async () => {
    setIsSubmitting(true);
    try {
      await fetch("/api/admin", { method: "DELETE" });
      setIsUnlimited(false);
      setUnreadAlerts(0);
      dialogRef.current?.close();
      toast.info("Logged off admin mode.");
    } catch {
      toast.error("Could not log off admin mode.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A382C] text-white shadow-xs">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-[#0F172A] sm:text-lg">
                QalamAI
              </h1>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#0A382C] border border-emerald-200">
                Lycée DZ · /{rubricMax} pts
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Algerian BAC &amp; Lycée English Written Expression Coach
            </p>
          </div>
        </div>

        <nav
          aria-label="Study calibration controls"
          className="flex flex-wrap items-center gap-2.5 sm:gap-3"
        >
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="study-year-select"
              className="text-xs font-semibold text-slate-600"
            >
              Year
            </label>
            <select
              id="study-year-select"
              value={studyYear}
              onChange={(e) => onYearChange(e.target.value as StudyYear)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-semibold text-[#0F172A] shadow-2xs hover:border-slate-300"
            >
              {YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr === "3AS" ? "3AS (BAC)" : yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="study-branch-select"
              className="text-xs font-semibold text-slate-600"
            >
              Stream
            </label>
            <select
              id="study-branch-select"
              value={studyBranch}
              onChange={(e) => onBranchChange(e.target.value as StudyBranch)}
              className="h-10 max-w-[230px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-semibold text-[#0F172A] shadow-2xs hover:border-slate-300"
            >
              {validBranches.map((branch) => {
                const cfg = BRANCH_RUBRIC_CONFIG[branch];
                return (
                  <option key={branch} value={branch}>
                    {getBranchDisplayLabel(branch, studyYear)} ({cfg.maxTotal} pts)
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="button"
            aria-pressed={showDarja}
            onClick={onToggleDarja}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              showDarja
                ? "border-[#0A382C] bg-[#0A382C]/5 text-[#0A382C]"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span>Darja: {showDarja ? "ON" : "OFF"}</span>
          </button>

          {!isUnlimited && (
            <TrialKeyModal
              trial={activeTrial}
              onTrialChanged={setActiveTrial}
            />
          )}

          {adminConfigured && isUnlimited && (
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                title="Open Admin Trial Keys Dashboard"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Admin &amp; Keys</span>
                {unreadAlerts > 0 && (
                  <span className="rounded-full bg-[#0A382C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {unreadAlerts}
                  </span>
                )}
              </Link>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleLock}
                title="Log off admin mode"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log off</span>
              </button>
            </div>
          )}

          {adminConfigured && !isUnlimited && (
            <button
              type="button"
              onClick={() => dialogRef.current?.showModal()}
              aria-label="Unlock unlimited evaluations"
              title="Owner unlock (unlimited evaluations)"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </nav>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="admin-unlock-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className={`m-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl ${
          isUnlimited ? "w-[min(94vw,34rem)]" : "w-[min(92vw,26rem)]"
        }`}
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="admin-unlock-title"
                className="text-base font-bold text-[#0F172A]"
              >
                {isUnlimited
                  ? "Unlimited Mode Active"
                  : "Owner Access (Unlimited)"}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                {isUnlimited
                  ? "Rate limits are bypassed for your browser. Other users remain capped at 10 evaluations/day."
                  : "Enter your ADMIN_BYPASS_KEY from .env.local to bypass the 10/day evaluation limit."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {isUnlimited ? (
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Link
                href="/admin"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0A382C] px-4 text-sm font-semibold text-white hover:bg-[#0D4A3A]"
              >
                Open Admin Dashboard
              </Link>
              <Button
                variant="secondary"
                disabled={isSubmitting}
                onClick={handleLock}
              >
                Test 10/day Limit
              </Button>
            </div>
          ) : (
            <form onSubmit={handleUnlock} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Admin Key
                </label>
                <input
                  id="admin-passcode-input"
                  name="passcode"
                  type="password"
                  required
                  autoFocus
                  autoComplete="off"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter ADMIN_BYPASS_KEY..."
                  className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-[#0F172A] focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => dialogRef.current?.close()}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting || !passcode.trim()}>
                  {isSubmitting ? "Verifying..." : "Unlock Unlimited"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </header>
  );
}
