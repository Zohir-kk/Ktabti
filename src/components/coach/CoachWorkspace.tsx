"use client";

import { useEffect, useRef } from "react";
import { BookMarked, CheckCircle2, Sparkles } from "lucide-react";
import { getOrCreateVisitorId } from "@/lib/utils";
import type { Locale, Messages } from "@/i18n/types";
import {
  formatMessage,
  LocaleProvider,
} from "@/components/providers/LocaleContext";
import { useEssayCoach } from "@/hooks/useEssayCoach";
import { Navbar } from "@/components/layout/Navbar";
import { PromptSelector } from "@/components/editor/PromptSelector";
import { WritingCanvas } from "@/components/editor/WritingCanvas";
import { RubricScorecard } from "@/components/feedback/RubricScorecard";
import { UpgradeCard } from "@/components/feedback/UpgradeCard";
import { LinkersBank } from "@/components/feedback/LinkersBank";
import { FeedbackModal } from "@/components/feedback/FeedbackModal";
import { Card, CardContent } from "@/components/ui/card";

interface CoachWorkspaceProps {
  locale: Locale;
  messages: Messages;
}

function CoachWorkspaceInner({
  locale,
  messages,
}: CoachWorkspaceProps) {
  const {
    studyYear,
    setStudyYear,
    studyBranch,
    setStudyBranch,
    availablePrompts,
    selectedPromptId,
    setSelectedPromptId,
    activePrompt,
    useCustomPrompt,
    setUseCustomPrompt,
    customPromptText,
    setCustomPromptText,
    draftText,
    setDraftText,
    showDarja,
    setShowDarja,
    editorMode,
    setEditorMode,
    resolvedUpgrades,
    ignoredUpgrades,
    activeUpgradeIndex,
    setActiveUpgradeIndex,
    evaluation,
    normalizedScores,
    previousEvaluation,
    isEvaluationStale,
    draftEditedSinceEval,
    trialRefreshSignal,
    isLoading,
    stop,
    evaluateDraft,
    applyUpgrade,
    ignoreUpgrade,
    restoreUpgrade,
    insertLinkerIntoDraft,
    clearEvaluationState,
    loadSamplePractice,
  } = useEssayCoach();

  const resultsRef = useRef<HTMLElement | null>(null);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("ktabti:visit:pinged")) return;
      window.sessionStorage.setItem("ktabti:visit:pinged", "1");
    } catch {
      // Proceed even if sessionStorage is unavailable
    }

    const visitorId = getOrCreateVisitorId();
    void fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId }),
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (isLoading && !wasLoadingRef.current && window.innerWidth < 1024) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    wasLoadingRef.current = isLoading;
  }, [isLoading]);

  const upgrades = evaluation?.sentenceUpgrades || [];
  const hiddenHighlightIndices = new Set([
    ...resolvedUpgrades,
    ...ignoredUpgrades,
  ]);

  const { emptyState, feedbackList } = messages;

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      lang={locale}
      className="min-h-screen bg-[#EEF2F6] dark:bg-[#0B1117]"
    >
      <Navbar
        studyYear={studyYear}
        onYearChange={setStudyYear}
        studyBranch={studyBranch}
        onBranchChange={setStudyBranch}
        showDarja={showDarja}
        onToggleDarja={() => setShowDarja((prev) => !prev)}
        onTrySample={loadSamplePractice}
        trialRefreshSignal={trialRefreshSignal}
      />

      <main
        id="main-workspace"
        className="mx-auto max-w-[86rem] px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8"
      >
        <div className="grid gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start lg:gap-7 xl:gap-8">
          {/* Left Column: Prompt + Editor (stays beside long feedback lists on PC) */}
          <section
            aria-label="Essay editor workspace"
            className="space-y-4 sm:space-y-5 lg:sticky lg:top-6 lg:col-span-7"
          >
            <PromptSelector
              prompts={availablePrompts}
              selectedPromptId={selectedPromptId}
              onSelectPrompt={setSelectedPromptId}
              useCustomPrompt={useCustomPrompt}
              onToggleCustomPrompt={setUseCustomPrompt}
              customPromptText={customPromptText}
              onCustomPromptChange={setCustomPromptText}
              disabled={isLoading}
            />

            <WritingCanvas
              studyYear={studyYear}
              studyBranch={studyBranch}
              draftText={draftText}
              onDraftChange={setDraftText}
              editorMode={editorMode}
              onModeChange={setEditorMode}
              sampleDraft={useCustomPrompt ? undefined : activePrompt?.sampleDraft}
              onLoadSample={loadSamplePractice}
              upgrades={upgrades}
              resolvedIndices={hiddenHighlightIndices}
              activeUpgradeIndex={activeUpgradeIndex}
              onSelectUpgrade={(idx) => setActiveUpgradeIndex(idx)}
              hasEvaluation={Boolean(evaluation)}
              isLoading={isLoading}
              onEvaluate={evaluateDraft}
              onStop={stop}
              onClearDraft={() => {
                setDraftText("");
                clearEvaluationState();
              }}
            />
          </section>

          {/* Right Column: Scorecard + Inline Upgrades + Linkers */}
          <aside
            ref={resultsRef}
            aria-label="AI evaluation and writing upgrades"
            className="scroll-mt-4 space-y-4 sm:space-y-5 lg:col-span-5"
          >
            {!evaluation && !isLoading ? (
              <Card className="border-dashed border-slate-300 bg-white/95 dark:border-slate-700 dark:bg-slate-900/70">
                <CardContent className="flex flex-col items-center justify-center px-5 py-9 text-center sm:px-6 sm:py-12">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A382C]/10 text-[#0A382C] dark:bg-emerald-950/80 dark:text-emerald-400">
                    <BookMarked className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-base md:text-lg font-bold text-[#0F172A] dark:text-slate-100">
                    {emptyState.title}
                  </h2>
                  <p className="mt-1.5 max-w-sm text-sm md:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {formatMessage(emptyState.subtitle, { year: studyYear })}
                  </p>
                  <ol className="mt-4 grid w-full max-w-md sm:max-w-2xl lg:max-w-md grid-cols-1 gap-2.5 text-start text-xs sm:grid-cols-3 sm:text-sm lg:grid-cols-1 lg:text-[15px] text-slate-600 dark:text-slate-300">
                    <li className="rounded-xl bg-slate-100/80 px-3.5 py-2.5 dark:bg-slate-800/70">
                      <span className="font-bold text-[#0A382C] dark:text-emerald-400">1.</span>{" "}
                      <strong>{emptyState.step1Title}</strong> {emptyState.step1Rest}
                    </li>
                    <li className="rounded-xl bg-slate-100/80 px-3.5 py-2.5 dark:bg-slate-800/70">
                      <span className="font-bold text-[#0A382C] dark:text-emerald-400">2.</span>{" "}
                      {emptyState.step2Before} <strong>{emptyState.step2Strong}</strong>
                      {emptyState.step2After ? ` ${emptyState.step2After}` : ""}
                    </li>
                    <li className="rounded-xl bg-slate-100/80 px-3.5 py-2.5 dark:bg-slate-800/70">
                      <span className="font-bold text-[#0A382C] dark:text-emerald-400">3.</span>{" "}
                      {emptyState.step3Before} <strong>{emptyState.step3Strong}</strong>{" "}
                      {emptyState.step3After}
                    </li>
                  </ol>
                </CardContent>
              </Card>
            ) : (
              <>
                <RubricScorecard
                  studyBranch={studyBranch}
                  scores={normalizedScores}
                  previousScores={previousEvaluation?.scores}
                  overallFeedback={evaluation?.overallFeedback}
                  showDarja={showDarja}
                  isLoading={isLoading}
                  isStale={isEvaluationStale}
                  draftEditedSinceEval={draftEditedSinceEval}
                  appliedFixesCount={resolvedUpgrades.size}
                  onReevaluate={evaluateDraft}
                />

                {upgrades.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                      <h2 className="flex items-center gap-1.5 text-sm md:text-base font-bold text-[#0F172A] dark:text-slate-100">
                        <Sparkles
                          className="h-4 w-4 text-[#0A382C] dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>
                          {formatMessage(feedbackList.suggestedUpgradesTitle, {
                            count: upgrades.length,
                          })}
                        </span>
                      </h2>
                      <span className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                        {formatMessage(feedbackList.progressSummary, {
                          resolved: resolvedUpgrades.size,
                          total: upgrades.length,
                          ignoredSuffix:
                            ignoredUpgrades.size > 0
                              ? formatMessage(feedbackList.ignoredSuffix, {
                                  ignored: ignoredUpgrades.size,
                                })
                              : "",
                        })}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {upgrades.map((u, idx) =>
                        u ? (
                          <UpgradeCard
                            key={idx}
                            index={idx}
                            upgrade={u}
                            draftText={draftText}
                            isResolved={resolvedUpgrades.has(idx)}
                            isIgnored={ignoredUpgrades.has(idx)}
                            isActive={activeUpgradeIndex === idx}
                            showDarja={showDarja}
                            onFocusCard={setActiveUpgradeIndex}
                            onApplyUpgrade={applyUpgrade}
                            onIgnoreUpgrade={ignoreUpgrade}
                            onRestoreUpgrade={restoreUpgrade}
                          />
                        ) : null
                      )}
                    </div>
                  </div>
                ) : (
                  !isLoading && (
                    <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-800/70 dark:bg-emerald-950/40">
                      <CardContent className="flex items-center gap-3 p-4 text-sm leading-relaxed text-emerald-950 dark:text-emerald-100">
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <p>
                          <span className="font-bold">
                            {feedbackList.noMajorMistakesTitle}
                          </span>{" "}
                          {feedbackList.noMajorMistakesBody}
                        </p>
                      </CardContent>
                    </Card>
                  )
                )}

                <LinkersBank
                  linkers={evaluation?.missingLinkers}
                  onInsertLinker={insertLinkerIntoDraft}
                />
              </>
            )}
          </aside>
        </div>

        <footer className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3.5 text-center sm:flex-row sm:px-5 sm:text-start dark:border-slate-800 dark:bg-slate-900/70">
          <p className="text-xs md:text-sm font-medium text-slate-600 dark:text-slate-300">
            {messages.userFeedback.footerPrompt}
          </p>
          <FeedbackModal
            studyYear={studyYear}
            studyBranch={studyBranch}
            variant="footer"
          />
        </footer>
      </main>
    </div>
  );
}

export function CoachWorkspace({ locale, messages }: CoachWorkspaceProps) {
  return (
    <LocaleProvider locale={locale} messages={messages}>
      <CoachWorkspaceInner locale={locale} messages={messages} />
    </LocaleProvider>
  );
}
