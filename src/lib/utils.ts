import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  BRANCH_RUBRIC_CONFIG,
  type EssayEvaluation,
  type IssueType,
  type StudyBranch,
} from "@/schemas/evaluation";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function roundToQuarter(value: number): number {
  return Math.round(value * 4) / 4;
}

export function clampScore(value: number | undefined, max: number): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Math.min(max, Math.max(0, roundToQuarter(value)));
}

export function normalizeScores(
  scores: Partial<EssayEvaluation["scores"]> | undefined,
  branch: StudyBranch
): EssayEvaluation["scores"] {
  const cfg = BRANCH_RUBRIC_CONFIG[branch];
  const relevance = clampScore(scores?.relevance, cfg.maxRelevance);
  const coherence = clampScore(scores?.coherence, cfg.maxCoherence);
  const language = clampScore(scores?.language, cfg.maxLanguage);
  const vocabulary = clampScore(scores?.vocabulary, cfg.maxVocabulary);
  const total = Math.min(
    cfg.maxTotal,
    roundToQuarter(relevance + coherence + language + vocabulary)
  );
  return { relevance, coherence, language, vocabulary, total };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  return parts.length;
}

export interface TextRange {
  start: number;
  end: number;
  matchedText: string;
}

/**
 * Finds `phrase` inside `text`, trying exact match first and falling back
 * to case-insensitive + whitespace-collapsed matching so minor LLM drift
 * still highlights and replaces cleanly.
 */
export function findPhraseRange(text: string, phrase: string): TextRange | null {
  if (!text || !phrase) return null;
  const trimmedPhrase = phrase.trim();
  if (!trimmedPhrase) return null;

  const exactIdx = text.indexOf(trimmedPhrase);
  if (exactIdx !== -1) {
    return {
      start: exactIdx,
      end: exactIdx + trimmedPhrase.length,
      matchedText: trimmedPhrase,
    };
  }

  const lowerIdx = text.toLowerCase().indexOf(trimmedPhrase.toLowerCase());
  if (lowerIdx !== -1) {
    return {
      start: lowerIdx,
      end: lowerIdx + trimmedPhrase.length,
      matchedText: text.slice(lowerIdx, lowerIdx + trimmedPhrase.length),
    };
  }

  // Whitespace-flexible regex fallback
  const tokens = trimmedPhrase.split(/\s+/).map(escapeRegExp);
  if (tokens.length === 0) return null;
  const pattern = new RegExp(tokens.join("\\s+"), "i");
  const match = pattern.exec(text);
  if (match && typeof match.index === "number") {
    return {
      start: match.index,
      end: match.index + match[0].length,
      matchedText: match[0],
    };
  }

  return null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function replacePhraseInDraft(
  draft: string,
  originalPhrase: string,
  replacement: string
): { updatedDraft: string; replaced: boolean } {
  const range = findPhraseRange(draft, originalPhrase);
  if (!range) {
    return { updatedDraft: draft, replaced: false };
  }
  const updatedDraft =
    draft.slice(0, range.start) + replacement + draft.slice(range.end);
  return { updatedDraft, replaced: true };
}

export interface HighlightSpan {
  index: number;
  start: number;
  end: number;
  text: string;
  issueType: IssueType;
}

export function normalizeIssueType(value: unknown): IssueType {
  if (
    value === "grammar" ||
    value === "basic_vocab" ||
    value === "coherence" ||
    value === "spelling" ||
    value === "punctuation"
  ) {
    return value;
  }
  return "basic_vocab";
}

export function buildHighlightSpans(
  text: string,
  upgrades: Array<{ originalPhrase?: string; issueType?: IssueType }> | undefined,
  resolvedIndices: Set<number>
): HighlightSpan[] {
  if (!text || !upgrades?.length) return [];

  const candidates: HighlightSpan[] = [];
  upgrades.forEach((item, index) => {
    if (resolvedIndices.has(index)) return;
    if (!item?.originalPhrase || !item.issueType) return;
    const range = findPhraseRange(text, item.originalPhrase);
    if (!range) return;
    candidates.push({
      index,
      start: range.start,
      end: range.end,
      text: range.matchedText,
      issueType: normalizeIssueType(item.issueType),
    });
  });

  // Sort by start offset and drop overlapping spans so rendering is deterministic
  candidates.sort((a, b) => a.start - b.start || a.end - b.end);
  const nonOverlapping: HighlightSpan[] = [];
  let cursor = 0;
  for (const span of candidates) {
    if (span.start >= cursor) {
      nonOverlapping.push(span);
      cursor = span.end;
    }
  }
  return nonOverlapping;
}

/**
 * Compresses an uploaded/captured image client-side before sending to /api/transcribe
 * so mobile uploads on 3G/4G stay fast and under payload limits.
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not read image file."));
      image.src = objectUrl;
    });

    const scale = Math.min(
      1,
      maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable.");
    }
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Extracts the first image File from a ClipboardEvent's DataTransfer if present.
 */
export function getClipboardImageFile(
  clipboardData: DataTransfer | null
): File | null {
  if (!clipboardData) return null;

  for (const item of Array.from(clipboardData.items || [])) {
    if (item.kind === "file" && item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) return file;
    }
  }

  for (const file of Array.from(clipboardData.files || [])) {
    if (file.type.startsWith("image/")) {
      return file;
    }
  }

  return null;
}

const VISITOR_STORAGE_KEY = "ktabti:visitor:id";

/**
 * Returns a persistent anonymous browser ID for client analytics without tracking PII.
 */
export function getOrCreateVisitorId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return undefined;
  }
}

export const ISSUE_TYPE_STYLES: Record<
  IssueType,
  { label: string; bg: string; text: string; border: string; ring: string }
> = {
  basic_vocab: {
    label: "Vocabulary",
    bg: "bg-[#FEF3C7] dark:bg-amber-950/70",
    text: "text-[#92400E] dark:text-amber-200",
    border: "border-[#FDE68A] dark:border-amber-700/70",
    ring: "ring-amber-400 dark:ring-amber-500",
  },
  grammar: {
    label: "Grammar",
    bg: "bg-[#FFE4E6] dark:bg-rose-950/70",
    text: "text-[#9F1239] dark:text-rose-200",
    border: "border-[#FECDD3] dark:border-rose-700/70",
    ring: "ring-rose-400 dark:ring-rose-500",
  },
  coherence: {
    label: "Coherence",
    bg: "bg-[#E0E7FF] dark:bg-indigo-950/70",
    text: "text-[#3730A3] dark:text-indigo-200",
    border: "border-[#C7D2FE] dark:border-indigo-700/70",
    ring: "ring-indigo-400 dark:ring-indigo-500",
  },
  spelling: {
    label: "Spelling",
    bg: "bg-[#FFEDD5] dark:bg-orange-950/70",
    text: "text-[#9A3412] dark:text-orange-200",
    border: "border-[#FED7AA] dark:border-orange-700/70",
    ring: "ring-orange-400 dark:ring-orange-500",
  },
  punctuation: {
    label: "Punctuation",
    bg: "bg-[#E0F2FE] dark:bg-sky-950/70",
    text: "text-[#075985] dark:text-sky-200",
    border: "border-[#BAE6FD] dark:border-sky-700/70",
    ring: "ring-sky-400 dark:ring-sky-500",
  },
};
