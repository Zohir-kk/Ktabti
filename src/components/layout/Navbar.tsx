"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  Languages,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  BRANCH_RUBRIC_CONFIG,
  getBranchDisplayLabel,
  VALID_BRANCHES_BY_YEAR,
  type StudyBranch,
  type StudyYear,
} from "@/schemas/evaluation";
import {
  TrialKeyModal,
  type ActiveTrialInfo,
} from "@/components/layout/TrialKeyModal";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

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

  const [isUnlimited, setIsUnlimited] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [activeTrial, setActiveTrial] = useState<ActiveTrialInfo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/admin")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isUnlimited?: boolean } | null) => {
        if (!data) return;
        setIsUnlimited(Boolean(data.isUnlimited));
        if (data.isUnlimited) {
          fetch("/api/admin/notifications")
            .then((r) => (r.ok ? r.json() : null))
            .then((n: { unreadCount?: number } | null) => {
              if (typeof n?.unreadCount === "number") {
                setUnreadAlerts(n.unreadCount);
              }
            })
            .catch(() => { });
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

  const handleLock = async () => {
    setIsSubmitting(true);
    try {
      await fetch("/api/admin", { method: "DELETE" });
      setIsUnlimited(false);
      setUnreadAlerts(0);
      toast.info("Logged off admin mode.");
    } catch {
      toast.error("Could not log off admin mode.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 shadow-[0_1px_3px_rgba(15,23,42,0.04)] backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-none">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A382C] text-white shadow-xs dark:bg-emerald-600">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-[#0F172A] dark:text-slate-100 sm:text-lg">
                QalamAI
              </h1>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#0A382C] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                Lycée DZ · /{rubricMax} pts
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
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
              className="text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Year
            </label>
            <select
              id="study-year-select"
              value={studyYear}
              onChange={(e) => onYearChange(e.target.value as StudyYear)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-semibold text-[#0F172A] shadow-2xs hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600"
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
              className="text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Stream
            </label>
            <select
              id="study-branch-select"
              value={studyBranch}
              onChange={(e) => onBranchChange(e.target.value as StudyBranch)}
              className="h-10 max-w-[230px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-semibold text-[#0F172A] shadow-2xs hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600"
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
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${showDarja
              ? "border-[#0A382C] bg-[#0A382C]/5 text-[#0A382C] dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span>Darja: {showDarja ? "ON" : "OFF"}</span>
          </button>

          <ThemeToggle />

          {!isUnlimited && (
            <TrialKeyModal
              trial={activeTrial}
              onTrialChanged={setActiveTrial}
            />
          )}

          {isUnlimited && (
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                title="Open Admin Trial Keys Dashboard"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Admin &amp; Keys</span>
                {unreadAlerts > 0 && (
                  <span className="rounded-full bg-[#0A382C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white dark:bg-emerald-500 dark:text-slate-950">
                    {unreadAlerts}
                  </span>
                )}
              </Link>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleLock}
                title="Log off admin mode"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log off</span>
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
