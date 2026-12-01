"use client";

import { BookMarked, CheckCircle2, Sparkles } from "lucide-react";
import { useEssayCoach } from "@/hooks/useEssayCoach";
import { Navbar } from "@/components/layout/Navbar";
import { PromptSelector } from "@/components/editor/PromptSelector";
import { WritingCanvas } from "@/components/editor/WritingCanvas";
import { RubricScorecard } from "@/components/feedback/RubricScorecard";
import { UpgradeCard } from "@/components/feedback/UpgradeCard";
import { LinkersBank } from "@/components/feedback/LinkersBank";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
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
  } = useEssayCoach();

  const upgrades = evaluation?.sentenceUpgrades || [];
  const hiddenHighlightIndices = new Set([
    ...resolvedUpgrades,
    ...ignoredUpgrades,
  ]);

  return (
    <div className="min-h-screen bg-[#EEF2F6] dark:bg-[#0B1117]">
      <Navbar
        studyYear={studyYear}
        onYearChange={setStudyYear}
        studyBranch={studyBranch}
        onBranchChange={setStudyBranch}
        showDarja={showDarja}
        onToggleDarja={() => setShowDarja((prev) => !prev)}
        trialRefreshSignal={trialRefreshSignal}
      />

      <main
        id="main-workspace"
        className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Prompt + Editor */}
          <section
            aria-label="Essay editor workspace"
            className="space-y-5 lg:col-span-7"
          >
            <PromptSelector
              prompts={availablePrompts}
              selectedPromptId={selectedPromptId}
              onSelectPrompt={setSelectedPromptId}
              useCustomPrompt={useCustomPrompt}
              onToggleCustomPrompt={setUseCustomPrompt}
              customPromptText={customPromptText}
              onCustomPromptChange={setCustomPromptText}
            />

            <WritingCanvas
              studyYear={studyYear}
              studyBranch={studyBranch}
              draftText={draftText}
              onDraftChange={setDraftText}
              editorMode={editorMode}
              onModeChange={setEditorMode}
              sampleDraft={useCustomPrompt ? undefined : activePrompt?.sampleDraft}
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
            aria-label="AI evaluation and writing upgrades"
            className="space-y-5 lg:col-span-5"
          >
            {!evaluation && !isLoading ? (
              <Card className="border-dashed border-slate-300 bg-white/95 dark:border-slate-700 dark:bg-slate-900/70">
                <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A382C]/10 text-[#0A382C] dark:bg-emerald-950/80 dark:text-emerald-400">
                    <BookMarked className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                    Ready to Grade Your Written Expression
                  </h2>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Choose an{" "}
                    <span className="font-semibold text-[#0A382C] dark:text-emerald-400">
                      Exam Topic
                    </span>{" "}
                    (or paste a custom prompt), write your draft or upload a
                    photo, and get official {studyYear} rubric grading with
                    Algerian Darja feedback.
                  </p>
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
                    <div className="flex items-center justify-between px-0.5">
                      <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A] dark:text-slate-100">
                        <Sparkles
                          className="h-4 w-4 text-[#0A382C] dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Targeted Phrase Upgrades ({upgrades.length})</span>
                      </h2>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {resolvedUpgrades.size}/{upgrades.length} applied
                        {ignoredUpgrades.size > 0
                          ? ` · ${ignoredUpgrades.size} ignored`
                          : ""}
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
                      <CardContent className="flex items-center gap-3 p-4 text-xs text-emerald-950 dark:text-emerald-100">
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <p>
                          <span className="font-bold">
                            No obvious mistakes found.
                          </span>{" "}
                          Your expressions, grammar, and vocabulary look solid
                          for your stream!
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
      </main>
    </div>
  );
}
