import { z } from "zod";

export const StudyYearSchema = z.enum(["1AS", "2AS", "3AS"]);

export const StudyBranchSchema = z.enum([
  "SCI_TECH",      // Sciences Expérimentales, Math, Tech-Math / 1AS TC Sciences (Max 5 pts)
  "GESTION",       // Gestion et Économie — 2AS/3AS only (Max 5 pts)
  "LETTRES_PHILO", // Lettres et Philosophie / 1AS TC Lettres (Max 6 pts)
  "LANGUES",       // Langues Étrangères — 2AS/3AS only (Max 6 pts)
]);

export type StudyYear = z.infer<typeof StudyYearSchema>;
export type StudyBranch = z.infer<typeof StudyBranchSchema>;

export const VALID_BRANCHES_BY_YEAR: Record<StudyYear, StudyBranch[]> = {
  "1AS": ["SCI_TECH", "LETTRES_PHILO"],
  "2AS": ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
  "3AS": ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
};

export const BRANCH_RUBRIC_CONFIG: Record<
  StudyBranch,
  {
    label: string;
    firstYearLabel?: string;
    arabicLabel: string;
    maxTotal: 5 | 6;
    maxRelevance: number;
    maxCoherence: number;
    maxLanguage: number;
    maxVocabulary: number;
    targetWordsByYear: Record<StudyYear, [number, number]>;
  }
> = {
  SCI_TECH: {
    label: "Scientific & Technical",
    firstYearLabel: "Common Core Sciences (TC Sciences)",
    arabicLabel: "علوم تجريبية / رياضيات / تقني رياضي",
    maxTotal: 5,
    maxRelevance: 1.5,
    maxCoherence: 1.0,
    maxLanguage: 1.5,
    maxVocabulary: 1.0,
    targetWordsByYear: {
      "1AS": [80, 100],
      "2AS": [100, 120],
      "3AS": [80, 120],
    },
  },
  GESTION: {
    label: "Management & Economics",
    arabicLabel: "تسيير واقتصاد",
    maxTotal: 5,
    maxRelevance: 1.5,
    maxCoherence: 1.0,
    maxLanguage: 1.5,
    maxVocabulary: 1.0,
    targetWordsByYear: {
      "1AS": [80, 100],
      "2AS": [100, 120],
      "3AS": [80, 120],
    },
  },
  LETTRES_PHILO: {
    label: "Literature & Philosophy",
    firstYearLabel: "Common Core Letters (TC Lettres)",
    arabicLabel: "آداب وفلسفة",
    maxTotal: 6,
    maxRelevance: 2.0,
    maxCoherence: 1.5,
    maxLanguage: 1.5,
    maxVocabulary: 1.0,
    targetWordsByYear: {
      "1AS": [80, 100],
      "2AS": [100, 120],
      "3AS": [80, 120],
    },
  },
  LANGUES: {
    label: "Foreign Languages",
    arabicLabel: "لغات أجنبية",
    maxTotal: 6,
    maxRelevance: 2.0,
    maxCoherence: 1.5,
    maxLanguage: 1.5,
    maxVocabulary: 1.0,
    targetWordsByYear: {
      "1AS": [80, 100],
      "2AS": [100, 120],
      "3AS": [100, 150],
    },
  },
};

export function getBranchDisplayLabel(
  branch: StudyBranch,
  year: StudyYear
): string {
  const cfg = BRANCH_RUBRIC_CONFIG[branch];
  if (year === "1AS" && cfg.firstYearLabel) {
    return cfg.firstYearLabel;
  }
  return cfg.label;
}

export const EvaluateRequestSchema = z.object({
  studyYear: StudyYearSchema,
  studyBranch: StudyBranchSchema,
  promptText: z
    .string()
    .trim()
    .min(10, "Prompt is too short")
    .max(2000, "Topic prompt exceeds the 2,000-character limit."),
  promptGenre: z.string().trim().max(80).optional(),
  essayText: z
    .string()
    .trim()
    .min(30, "Write at least a few sentences before evaluating.")
    .max(4000, "Essay exceeds the 4,000-character limit."),
  modelTier: z.enum(["standard", "deep"]).default("standard"),
  ignoredPhrases: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  previousAttempt: z
    .object({
      scores: z.object({
        relevance: z.number().min(0).max(2),
        coherence: z.number().min(0).max(1.5),
        language: z.number().min(0).max(1.5),
        vocabulary: z.number().min(0).max(1),
        total: z.number().min(0).max(6),
      }),
      appliedFixesCount: z.number().int().min(0).max(20),
      overallFeedback: z
        .object({
          strength: z.string().max(400).optional(),
          primaryFocus: z.string().max(400).optional(),
          darjaCoachNote: z.string().max(500).optional(),
        })
        .optional(),
    })
    .optional(),
  turnstileToken: z.string().optional(),
});

export type TranscribeMode = "essay" | "topic";

export const TranscribeRequestSchema = z.object({
  imageDataUrl: z
    .string()
    .startsWith("data:image/", "Invalid image format.")
    .max(6_000_000, "Compressed image exceeds upload limit."),
  mode: z.enum(["essay", "topic"]).optional().default("essay"),
  turnstileToken: z.string().optional(),
});

export const TranscribeResultSchema = z.object({
  status: z.enum(["ok", "unreadable", "not_english_essay"]),
  text: z
    .string()
    .describe(
      "Verbatim transcribed English essay or exam topic preserving original wording, or empty string if unreadable."
    ),
  confidenceNote: z
    .string()
    .optional()
    .describe("Short note if any words were hard to read or if status is not ok."),
});

export type IssueType =
  | "grammar"
  | "basic_vocab"
  | "coherence"
  | "spelling"
  | "punctuation";

export function createEvaluationSchema(branch: StudyBranch) {
  const cfg = BRANCH_RUBRIC_CONFIG[branch];
  return z.object({
    scores: z.object({
      relevance: z
        .number()
        .min(0)
        .max(cfg.maxRelevance)
        .describe(
          `Adherence to prompt, topic coverage, and format (0 to ${cfg.maxRelevance} in 0.25 steps)`
        ),
      coherence: z
        .number()
        .min(0)
        .max(cfg.maxCoherence)
        .describe(
          `Logical flow, paragraphing, and transition linkers (0 to ${cfg.maxCoherence} in 0.25 steps)`
        ),
      language: z
        .number()
        .min(0)
        .max(cfg.maxLanguage)
        .describe(
          `Grammatical accuracy, tense consistency, punctuation, capitalization, and spelling (0 to ${cfg.maxLanguage} in 0.25 steps)`
        ),
      vocabulary: z
        .number()
        .min(0)
        .max(cfg.maxVocabulary)
        .describe(
          `Lexical richness and topic-specific terminology (0 to ${cfg.maxVocabulary} in 0.25 steps)`
        ),
      total: z
        .number()
        .min(0)
        .max(cfg.maxTotal)
        .describe(`Exact sum of the four criteria (max ${cfg.maxTotal}.0)`),
    }),
    overallFeedback: z.object({
      strength: z
        .string()
        .describe("One encouraging sentence highlighting what the student did well"),
      primaryFocus: z
        .string()
        .describe(
          "The single highest-impact improvement area tailored to their year and branch"
        ),
      darjaCoachNote: z
        .string()
        .describe(
          "Friendly, encouraging summary in natural Algerian Darja (Arabic script) explaining how to boost their exam mark"
        ),
    }),
    sentenceUpgrades: z
      .array(
        z.object({
          originalPhrase: z
            .string()
            .describe(
              "Exact, unique, non-overlapping 3-to-10-word substring copied verbatim from the student's essay"
            ),
          issueType: z.enum([
            "grammar",
            "basic_vocab",
            "coherence",
            "spelling",
            "punctuation",
          ]),
          upgradedOptions: z
            .array(z.string())
            .min(2)
            .max(3)
            .describe(
              "2 to 3 simple, natural CEFR A2-B1 replacements (light B2 only for 3AS Lettres/Langues) that fit the exact sentence context, topic, and genre. Avoid C1/C2 jargon; put the simplest, easiest-to-remember fix first."
            ),
          whyInEnglish: z.string().describe("Concise 1-sentence pedagogical explanation"),
          whyInDarja: z
            .string()
            .describe(
              "Short explanation in natural Algerian Darja (Arabic script) showing why the upgrade scores higher"
            ),
        })
      )
      .max(8)
      .describe(
        "Only clear, obvious mistakes or genuinely weak/unnatural phrasing. Return [] if the draft has no clear errors—never invent upgrades for already correct expressions."
      ),
    missingLinkers: z
      .array(z.string())
      .max(5)
      .describe(
        "Optional 1-4 helpful discourse markers (e.g., 'Moreover,', 'As a result,') ONLY if the essay lacks clear transitions; return [] if transitions are already strong."
      ),
  });
}

export const EssayEvaluationSchema = createEvaluationSchema("LANGUES");

export type EssayEvaluation = z.infer<typeof EssayEvaluationSchema>;
export type SentenceUpgrade = EssayEvaluation["sentenceUpgrades"][number];
export type EvaluateRequest = z.infer<typeof EvaluateRequestSchema>;
export type TranscribeResult = z.infer<typeof TranscribeResultSchema>;
