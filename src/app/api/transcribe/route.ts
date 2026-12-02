import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import {
  TranscribeRequestSchema,
  TranscribeResultSchema,
  type TranscribeMode,
} from "@/schemas/evaluation";
import {
  checkRateLimit,
  getClientIp,
  verifyTurnstileToken,
} from "@/lib/rate-limit";
import { isAdminRequest } from "@/lib/admin-auth";
import { getVisitorHash, trackScanEvent } from "@/lib/analytics";
import { getTrialSessionFromRequest } from "@/lib/trials";

export const maxDuration = 30;

const ESSAY_OCR_SYSTEM_PROMPT = `Transcribe the student's handwritten or printed English essay from this image as accurately as possible.
CRITICAL RULES:
- Transcribe VERBATIM: preserve the student's original spelling mistakes, grammar errors, and punctuation. Do NOT correct or polish their English—another step will evaluate their real writing.
- Ignore notebook headers, dates, page numbers, teacher red-pen annotations, or exam prompt text if clearly separate from the student's written answer.
- Preserve paragraph breaks.
- If the image is blurry, blank, or does not contain readable English text, set status to "unreadable" or "not_english_essay" with a short helpful message in confidenceNote and empty text.`;

const TOPIC_OCR_SYSTEM_PROMPT = `Extract the Written Expression English exam topic / prompt instructions from this image as accurately as possible.
CRITICAL RULES:
- Transcribe the prompt instructions, topic statement, guided notes / bullet points, and any target word count cleanly and accurately.
- Preserve original English wording and paragraph or bullet line breaks.
- Ignore unrelated exam sections (such as Reading Comprehension passages/questions, Mastery of Language exercises, header tables, page numbers, or handwritten student scribbles) — extract ONLY the Written Expression topic prompt.
- If two topics (Topic One / Topic Two) appear on the exam paper, transcribe both clearly separated with headings so the student can keep the one they choose.
- If the image is blurry, blank, or does not contain a readable English topic/prompt, set status to "unreadable" or "not_english_essay" with a short helpful message in confidenceNote and empty text.`;

const TRANSCRIBE_PROMPTS: Record<
  TranscribeMode,
  { system: string; userText: string }
> = {
  essay: {
    system: ESSAY_OCR_SYSTEM_PROMPT,
    userText: "Transcribe this handwritten or printed English essay verbatim.",
  },
  topic: {
    system: TOPIC_OCR_SYSTEM_PROMPT,
    userText:
      "Extract the English Written Expression exam topic and guided notes from this image.",
  },
};

async function runVisionTranscription(
  imageDataUrl: string,
  mode: TranscribeMode
) {
  const promptConfig = TRANSCRIBE_PROMPTS[mode];
  const messages = [
    {
      role: "user" as const,
      content: [
        {
          type: "text" as const,
          text: promptConfig.userText,
        },
        {
          type: "image" as const,
          image: imageDataUrl,
        },
      ],
    },
  ];

  const hasGemini = Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
  const hasAnthropic = Boolean(process.env.ANTHROPIC_API_KEY);

  if (hasGemini) {
    try {
      return await generateObject({
        model: google(process.env.GEMINI_MODEL || "gemini-3.1-flash-lite"),
        schema: TranscribeResultSchema,
        system: promptConfig.system,
        messages,
        temperature: 0,
      });
    } catch (geminiErr) {
      if (!hasAnthropic) throw geminiErr;
      console.warn(
        "[/api/transcribe] Gemini failed, falling back to Claude Haiku:",
        geminiErr instanceof Error ? geminiErr.message : geminiErr
      );
    }
  }

  return await generateObject({
    model: anthropic(process.env.ANTHROPIC_OCR_MODEL || "claude-haiku-5-5"),
    schema: TranscribeResultSchema,
    system: promptConfig.system,
    messages,
    temperature: 0,
  });
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = TranscribeRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return Response.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid image upload payload.",
        },
        { status: 400 }
      );
    }

    const { imageDataUrl, mode, turnstileToken } = parsed.data;
    const ip = getClientIp(req);
    const isUnlimited = isAdminRequest(req);
    const trial = !isUnlimited ? await getTrialSessionFromRequest(req) : null;
    const hasTrialAccess = Boolean(
      trial &&
        (trial.maxEvaluations === null ||
          trial.usedEvaluations < trial.maxEvaluations)
    );

    if (!isUnlimited && !hasTrialAccess) {
      const turnstile = await verifyTurnstileToken(turnstileToken, ip);
      if (!turnstile.ok) {
        return Response.json({ error: turnstile.error }, { status: 403 });
      }
    }

    const rate = isUnlimited
      ? await checkRateLimit("transcribe", ip, true)
      : hasTrialAccess && trial
        ? await checkRateLimit("trial_transcribe", `trial:${trial.code}`, false)
        : await checkRateLimit("transcribe", ip, false);

    if (!rate.success) {
      return Response.json(
        {
          error: hasTrialAccess
            ? "Daily photo scan limit reached for this trial key (30/day). Please paste or type directly, or retry tomorrow."
            : "Daily photo transcription limit reached (10/day). Please paste or type directly.",
          reset: rate.reset,
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(rate.reset),
          },
        }
      );
    }

    if (
      !process.env.GOOGLE_GENERATIVE_AI_API_KEY &&
      !process.env.ANTHROPIC_API_KEY
    ) {
      return Response.json(
        {
          error: "AI transcription service is not configured on the server.",
        },
        { status: 503 }
      );
    }

    const result = await runVisionTranscription(imageDataUrl, mode);

    if (!isUnlimited) {
      try {
        const visitorHash = getVisitorHash(
          req,
          req.headers.get("x-ktabti-visitor")
        );
        await trackScanEvent({ visitorHash, mode });
      } catch {
        // Never fail transcription because of analytics tracking
      }
    }

    return Response.json(result.object, {
      headers: {
        "X-RateLimit-Remaining": String(rate.remaining),
        "X-RateLimit-Reset": String(rate.reset),
      },
    });
  } catch (err) {
    console.error("[/api/transcribe] error:", err);
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Failed to transcribe photo. Please try a clearer image.";
    return Response.json({ error: message }, { status: 500 });
  }
}
