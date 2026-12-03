"use client";

import { Award, Loader2, RefreshCw, Target, ThumbsUp, TrendingUp } from "lucide-react";
import {
  BRANCH_RUBRIC_CONFIG,
  type EssayEvaluation,
  type StudyBranch,
} from "@/schemas/evaluation";
import { roundToQuarter } from "@/lib/utils";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DarjaText } from "@/components/feedback/DarjaText";

interface RubricScorecardProps {
  studyBranch: StudyBranch;
  scores: EssayEvaluation["scores"] | null;
  previousScores?: EssayEvaluation["scores"] | null;
  overallFeedback?: {
    strength?: string;
    primaryFocus?: string;
    darjaCoachNote?: string;
  };
  showDarja: boolean;
  isLoading: boolean;
  isStale: boolean;
  draftEditedSinceEval?: boolean;
  appliedFixesCount?: number;
  onReevaluate?: () => void;
}

export function RubricScorecard({
  studyBranch,
  scores,
  previousScores,
  overallFeedback,
  showDarja,
  isLoading,
  isStale,
  draftEditedSinceEval = false,
  appliedFixesCount = 0,
  onReevaluate,
}: RubricScorecardProps) {
  const { messages } = useLocale();
  const { scorecard: sc, branches } = messages;
  const cfg = BRANCH_RUBRIC_CONFIG[studyBranch];
  const branchLabel = branches[studyBranch].label;
  const totalDelta =
    scores && previousScores
      ? roundToQuarter(scores.total - previousScores.total)
      : null;

  const criteria = [
    {
      id: "relevance",
      label: sc.criteria.relevance,
      value: scores?.relevance ?? 0,
      max: cfg.maxRelevance,
    },
    {
      id: "coherence",
      label: sc.criteria.coherence,
      value: scores?.coherence ?? 0,
      max: cfg.maxCoherence,
    },
    {
      id: "language",
      label: sc.criteria.language,
      value: scores?.language ?? 0,
      max: cfg.maxLanguage,
    },
    {
      id: "vocabulary",
      label: sc.criteria.vocabulary,
      value: scores?.vocabulary ?? 0,
      max: cfg.maxVocabulary,
    },
  ];

  return (
    <Card className="@container">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
            <span>{sc.title}</span>
          </CardTitle>

          <div className="flex items-center gap-2">
            {isLoading && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-[#0A382C] dark:text-emerald-400"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{sc.grading}</span>
              </span>
            )}
            {isStale && (
              <Badge variant="amber">{sc.streamChangedBadge}</Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-800/60">
          <div>
            <p className="text-xs md:text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              {sc.estimatedScore}
            </p>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">{branchLabel}</p>
          </div>
          <div className="flex items-center gap-2.5">
            {totalDelta !== null && totalDelta !== 0 && (
              <span
                dir="ltr"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs md:text-sm font-bold ${
                  totalDelta > 0
                    ? "bg-[#10B981]/15 text-[#065F46] dark:bg-emerald-950/70 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
                }`}
              >
                <TrendingUp className="h-3 w-3" aria-hidden="true" />
                {totalDelta > 0 ? `+${totalDelta.toFixed(2)}` : totalDelta.toFixed(2)}
              </span>
            )}
            <div dir="ltr" className="text-right">
              <span className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-slate-100">
                {scores ? scores.total.toFixed(2) : "—"}
              </span>
              <span className="text-sm md:text-base font-semibold text-slate-500 dark:text-slate-400">
                {" "}
                / {cfg.maxTotal}.00
              </span>
            </div>
          </div>
        </div>

        {draftEditedSinceEval && !isLoading && onReevaluate && (
          <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-3 text-sm md:text-[15px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-emerald-800/70 dark:bg-emerald-950/50">
            <p className="font-semibold text-[#0A382C] dark:text-emerald-300">
              {appliedFixesCount > 0
                ? appliedFixesCount === 1
                  ? sc.appliedFixSingularPrompt
                  : formatMessage(sc.appliedFixesPluralPrompt, {
                      count: appliedFixesCount,
                    })
                : sc.editedDraftPrompt}
            </p>
            <Button size="sm" className="w-full sm:w-auto" onClick={onReevaluate}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{sc.updateScore}</span>
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 @sm:grid-cols-2">
          {criteria.map((c) => {
            const progressId = `rubric-${c.id}`;
            return (
              <div key={c.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs md:text-sm">
                  <label
                    htmlFor={progressId}
                    className="font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {c.label}
                  </label>
                  <span dir="ltr" className="font-bold text-[#0F172A] dark:text-slate-100">
                    {scores ? c.value.toFixed(2) : "0.00"} / {c.max.toFixed(1)}
                  </span>
                </div>
                <progress
                  id={progressId}
                  className="rubric-progress"
                  value={scores ? c.value : 0}
                  max={c.max}
                />
              </div>
            );
          })}
        </div>

        {(overallFeedback?.strength ||
          overallFeedback?.primaryFocus ||
          overallFeedback?.darjaCoachNote) && (
          <div className="space-y-2.5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
            {overallFeedback.strength && (
              <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50/70 p-3 text-sm md:text-[15px] leading-relaxed text-emerald-950 dark:border dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100">
                <ThumbsUp
                  className="mt-1 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-bold">{sc.strengthLabel}</p>
                  <p dir="ltr" lang="en" className="text-left">
                    {overallFeedback.strength}
                  </p>
                </div>
              </div>
            )}

            {overallFeedback.primaryFocus && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/80 p-3 text-sm md:text-[15px] leading-relaxed text-amber-950 dark:border dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
                <Target
                  className="mt-1 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-bold">{sc.primaryFocusLabel}</p>
                  <p dir="ltr" lang="en" className="text-left">
                    {overallFeedback.primaryFocus}
                  </p>
                </div>
              </div>
            )}

            {showDarja && overallFeedback.darjaCoachNote && (
              <div className="rounded-xl border border-emerald-200 bg-[#0A382C]/[0.04] p-3.5 dark:border-emerald-800/70 dark:bg-emerald-950/35">
                <p
                  dir="rtl"
                  lang="ar"
                  className="mb-1 text-xs md:text-sm font-bold text-[#0A382C] dark:text-emerald-400"
                >
                  {sc.darjaNoteLabel}
                </p>
                <DarjaText
                  text={overallFeedback.darjaCoachNote}
                  className="text-[15px] md:text-base leading-7 text-[#0F172A] dark:text-slate-100"
                />
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
