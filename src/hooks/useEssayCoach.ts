"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useObject } from "@ai-sdk/react";
import { toast } from "sonner";
import {
  EssayEvaluationSchema,
  VALID_BRANCHES_BY_YEAR,
  type EssayEvaluation,
  type StudyBranch,
  type StudyYear,
} from "@/schemas/evaluation";
import { WRITING_PROMPTS, type WritingPrompt } from "@/data/prompts";
import {
  getOrCreateVisitorId,
  normalizeScores,
  replacePhraseInDraft,
} from "@/lib/utils";

const STORAGE_KEY = "ktabti:workspace:v1";
const LEGACY_STORAGE_KEY = "qalamai:workspace:v2";

interface PersistedState {
  studyYear: StudyYear;
  studyBranch: StudyBranch;
  selectedPromptId: string;
  customPromptText: string;
  useCustomPrompt: boolean;
  draftText: string;
  showDarja: boolean;
}

export function useEssayCoach() {
  const [studyYear, setStudyYearState] = useState<StudyYear>("3AS");
  const [studyBranch, setStudyBranchState] = useState<StudyBranch>("SCI_TECH");
  const [selectedPromptId, setSelectedPromptId] = useState<string>("");
  const [useCustomPrompt, setUseCustomPrompt] = useState(false);
  const [customPromptText, setCustomPromptText] = useState("");
  const [draftText, setDraftText] = useState("");
  const [showDarja, setShowDarja] = useState(true);
  const [editorMode, setEditorMode] = useState<"edit" | "review">("edit");
  const [resolvedUpgrades, setResolvedUpgrades] = useState<Set<number>>(
    new Set()
  );
  const [ignoredUpgrades, setIgnoredUpgrades] = useState<Set<number>>(
    new Set()
  );
  const [ignoredPhrases, setIgnoredPhrases] = useState<string[]>([]);
  const [activeUpgradeIndex, setActiveUpgradeIndex] = useState<number | null>(
    null
  );
  const [previousEvaluation, setPreviousEvaluation] =
    useState<EssayEvaluation | null>(null);
  const [evaluatedBranch, setEvaluatedBranch] = useState<StudyBranch | null>(
    null
  );
  const [draftEditedSinceEval, setDraftEditedSinceEval] = useState(false);
  const [trialRefreshSignal, setTrialRefreshSignal] = useState(0);
  const [hasHydrated, setHasHydrated] = useState(false);

  const { object, submit, isLoading, stop, error, clear } = useObject({
    api: "/api/evaluate",
    schema: EssayEvaluationSchema,
    headers: (): Record<string, string> => {
      const visitorId = getOrCreateVisitorId();
      return visitorId ? { "x-ktabti-visitor": visitorId } : {};
    },
    onFinish: ({ object: finishedObj, error: finishError }) => {
      if (finishError) {
        toast.error("Evaluation response was incomplete. Please try again.");
        return;
      }
      if (finishedObj) {
        setTrialRefreshSignal((n) => n + 1);
        if (finishedObj.sentenceUpgrades?.length > 0) {
          setEditorMode("review");
        }
        toast.success("Evaluation ready! Review your upgrades.");
      }
    },
    onError: (err) => {
      const msg = err.message || "Could not evaluate your essay.";
      if (msg.includes("429") || msg.toLowerCase().includes("limit")) {
        toast.error(
          "Daily evaluation limit reached (10/day). Please try again tomorrow."
        );
      } else {
        toast.error(msg);
      }
    },
  });

  // Hydrate from localStorage after mount to avoid SSR mismatches
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const legacyRaw = !raw ? localStorage.getItem(LEGACY_STORAGE_KEY) : null;
      const source = raw || legacyRaw;
      if (source) {
        const saved = JSON.parse(source) as Partial<PersistedState>;
        const year: StudyYear =
          saved.studyYear === "1AS" ||
          saved.studyYear === "2AS" ||
          saved.studyYear === "3AS"
            ? saved.studyYear
            : "3AS";
        const validBranches = VALID_BRANCHES_BY_YEAR[year];
        const branch =
          saved.studyBranch && validBranches.includes(saved.studyBranch)
            ? saved.studyBranch
            : validBranches[0];

        setStudyYearState(year);
        setStudyBranchState(branch);
        if (raw && typeof saved.selectedPromptId === "string") {
          setSelectedPromptId(saved.selectedPromptId);
        }
        if (typeof saved.customPromptText === "string") {
          setCustomPromptText(saved.customPromptText);
        }
        if (raw && typeof saved.useCustomPrompt === "boolean") {
          setUseCustomPrompt(saved.useCustomPrompt);
        }
        if (typeof saved.draftText === "string") {
          setDraftText(saved.draftText);
        }
        if (typeof saved.showDarja === "boolean") {
          setShowDarja(saved.showDarja);
        }
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHasHydrated(true);
    }
  }, []);

  // Persist workspace changes
  useEffect(() => {
    if (!hasHydrated) return;
    try {
      const payload: PersistedState = {
        studyYear,
        studyBranch,
        selectedPromptId,
        customPromptText,
        useCustomPrompt,
        draftText,
        showDarja,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hasHydrated,
    studyYear,
    studyBranch,
    selectedPromptId,
    customPromptText,
    useCustomPrompt,
    draftText,
    showDarja,
  ]);

  const availablePrompts = useMemo(() => {
    return WRITING_PROMPTS.filter(
      (p) => p.years.includes(studyYear) && p.branches.includes(studyBranch)
    );
  }, [studyYear, studyBranch]);

  const activePrompt: WritingPrompt | undefined = useMemo(() => {
    if (!selectedPromptId) return undefined;
    return availablePrompts.find((p) => p.id === selectedPromptId);
  }, [availablePrompts, selectedPromptId]);

  const effectivePromptText = useCustomPrompt
    ? customPromptText.trim()
    : activePrompt?.promptText || "";

  const clearEvaluationState = useCallback(() => {
    clear();
    setPreviousEvaluation(null);
    setResolvedUpgrades(new Set());
    setIgnoredUpgrades(new Set());
    setIgnoredPhrases([]);
    setActiveUpgradeIndex(null);
    setEvaluatedBranch(null);
    setDraftEditedSinceEval(false);
    setEditorMode("edit");
  }, [clear]);

  const updateDraftText = useCallback(
    (nextText: string) => {
      setDraftText(nextText);
      if (object) {
        setDraftEditedSinceEval(true);
      }
    },
    [object]
  );

  const setStudyYear = useCallback(
    (nextYear: StudyYear) => {
      setStudyYearState(nextYear);
      const valid = VALID_BRANCHES_BY_YEAR[nextYear];
      let nextBranch = studyBranch;
      if (!valid.includes(studyBranch)) {
        nextBranch =
          studyBranch === "LANGUES" ? "LETTRES_PHILO" : "SCI_TECH";
        setStudyBranchState(nextBranch);
      }
      const matchingPrompts = WRITING_PROMPTS.filter(
        (p) => p.years.includes(nextYear) && p.branches.includes(nextBranch)
      );
      if (
        selectedPromptId &&
        !matchingPrompts.some((p) => p.id === selectedPromptId)
      ) {
        setSelectedPromptId("");
      }
      if (object || previousEvaluation) {
        clearEvaluationState();
      }
    },
    [studyBranch, selectedPromptId, object, previousEvaluation, clearEvaluationState]
  );

  const setStudyBranch = useCallback(
    (nextBranch: StudyBranch) => {
      if (!VALID_BRANCHES_BY_YEAR[studyYear].includes(nextBranch)) return;
      setStudyBranchState(nextBranch);
      const matchingPrompts = WRITING_PROMPTS.filter(
        (p) => p.years.includes(studyYear) && p.branches.includes(nextBranch)
      );
      if (
        selectedPromptId &&
        !matchingPrompts.some((p) => p.id === selectedPromptId)
      ) {
        setSelectedPromptId("");
      }
      if (object || previousEvaluation) {
        clearEvaluationState();
      }
    },
    [studyYear, selectedPromptId, object, previousEvaluation, clearEvaluationState]
  );

  const evaluateDraft = useCallback(() => {
    const trimmedDraft = draftText.trim();
    if (trimmedDraft.length < 30) {
      toast.error("Write at least a few sentences (30+ characters) first.");
      return;
    }

    let prevAttemptPayload:
      | {
          scores: EssayEvaluation["scores"];
          appliedFixesCount: number;
          overallFeedback?: {
            strength?: string;
            primaryFocus?: string;
            darjaCoachNote?: string;
          };
        }
      | undefined;

    if (object?.scores && evaluatedBranch === studyBranch) {
      const normalizedPrevScores = normalizeScores(object.scores, studyBranch);
      setPreviousEvaluation({
        ...(object as EssayEvaluation),
        scores: normalizedPrevScores,
      });
      prevAttemptPayload = {
        scores: normalizedPrevScores,
        appliedFixesCount: resolvedUpgrades.size,
        overallFeedback: object.overallFeedback
          ? {
              strength: object.overallFeedback.strength?.slice(0, 400),
              primaryFocus: object.overallFeedback.primaryFocus?.slice(0, 400),
              darjaCoachNote:
                object.overallFeedback.darjaCoachNote?.slice(0, 500),
            }
          : undefined,
      };
    }

    setResolvedUpgrades(new Set());
    setIgnoredUpgrades(new Set());
    setActiveUpgradeIndex(null);
    setEvaluatedBranch(studyBranch);
    setDraftEditedSinceEval(false);

    submit({
      studyYear,
      studyBranch,
      promptText: effectivePromptText || undefined,
      promptGenre: useCustomPrompt ? "Essay" : activePrompt?.genre,
      essayText: trimmedDraft,
      modelTier: "standard",
      ignoredPhrases: ignoredPhrases.length > 0 ? ignoredPhrases : undefined,
      previousAttempt: prevAttemptPayload,
    });
  }, [
    draftText,
    effectivePromptText,
    object,
    evaluatedBranch,
    studyBranch,
    studyYear,
    useCustomPrompt,
    activePrompt?.genre,
    ignoredPhrases,
    resolvedUpgrades.size,
    submit,
  ]);

  const applyUpgrade = useCallback(
    (upgradeIndex: number, originalPhrase: string, chosenOption: string) => {
      const { updatedDraft, replaced } = replacePhraseInDraft(
        draftText,
        originalPhrase,
        chosenOption
      );
      if (!replaced) {
        toast.error(
          "Could not locate that exact phrase—it may have already been edited."
        );
        return false;
      }
      setDraftText(updatedDraft);
      setDraftEditedSinceEval(true);
      setResolvedUpgrades((prev) => {
        const next = new Set(prev);
        next.add(upgradeIndex);
        return next;
      });
      setActiveUpgradeIndex(null);
      toast.success("Upgrade applied to your draft!");
      return true;
    },
    [draftText]
  );

  const ignoreUpgrade = useCallback(
    (upgradeIndex: number, originalPhrase?: string) => {
      setIgnoredUpgrades((prev) => {
        const next = new Set(prev);
        next.add(upgradeIndex);
        return next;
      });
      const cleanPhrase = originalPhrase?.trim();
      if (cleanPhrase) {
        setIgnoredPhrases((prev) =>
          prev.some((p) => p.toLowerCase() === cleanPhrase.toLowerCase())
            ? prev
            : [...prev.slice(-19), cleanPhrase]
        );
      }
      setActiveUpgradeIndex((prev) => (prev === upgradeIndex ? null : prev));
      toast.info("Suggestion ignored.");
    },
    []
  );

  const restoreUpgrade = useCallback(
    (upgradeIndex: number, originalPhrase?: string) => {
      setIgnoredUpgrades((prev) => {
        const next = new Set(prev);
        next.delete(upgradeIndex);
        return next;
      });
      const cleanPhrase = originalPhrase?.trim().toLowerCase();
      if (cleanPhrase) {
        setIgnoredPhrases((prev) =>
          prev.filter((p) => p.toLowerCase() !== cleanPhrase)
        );
      }
    },
    []
  );

  const insertLinkerIntoDraft = useCallback(
    (linker: string) => {
      const cleanLinker = linker.trim();
      setDraftText((prev) => {
        const trimmed = prev.trimEnd();
        if (!trimmed) return `${cleanLinker} `;
        const endsWithPunctuation = /[.!?]$/.test(trimmed);
        const separator = endsWithPunctuation ? "\n\n" : ". ";
        return `${trimmed}${separator}${cleanLinker} `;
      });
      setDraftEditedSinceEval(true);
      setEditorMode("edit");
      toast.success(`Inserted "${cleanLinker}" into your draft`);
    },
    []
  );

  const loadSamplePractice = useCallback(() => {
    const firstPrompt = availablePrompts[0] || WRITING_PROMPTS[0];
    if (!firstPrompt) return;
    setUseCustomPrompt(false);
    setSelectedPromptId(firstPrompt.id);
    setDraftText(firstPrompt.sampleDraft);
    clearEvaluationState();
    setEditorMode("edit");
    toast.success(
      "Sample topic & draft loaded! Tap Evaluate Essay to test grading."
    );
  }, [availablePrompts, clearEvaluationState]);

  const normalizedScores = useMemo(() => {
    if (!object?.scores) return null;
    return normalizeScores(object.scores, evaluatedBranch || studyBranch);
  }, [object?.scores, evaluatedBranch, studyBranch]);

  const isEvaluationStale =
    Boolean(object) && evaluatedBranch !== null && evaluatedBranch !== studyBranch;

  return {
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
    effectivePromptText,
    draftText,
    setDraftText: updateDraftText,
    showDarja,
    setShowDarja,
    editorMode,
    setEditorMode,
    resolvedUpgrades,
    ignoredUpgrades,
    activeUpgradeIndex,
    setActiveUpgradeIndex,
    evaluation: object,
    normalizedScores,
    previousEvaluation,
    isEvaluationStale,
    draftEditedSinceEval,
    trialRefreshSignal,
    isLoading,
    error,
    stop,
    evaluateDraft,
    applyUpgrade,
    ignoreUpgrade,
    restoreUpgrade,
    insertLinkerIntoDraft,
    clearEvaluationState,
    loadSamplePractice,
  };
}
