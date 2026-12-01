import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import {
  TranscribeRequestSchema,
  TranscribeResultSchema,
} from "@/schemas/evaluation";
import {
  checkRateLimit,
  getClientIp,
  verifyTurnstileToken,
} from "@/lib/rate-limit";
import { isAdminRequest } from "@/lib/admin-auth";
import { getTrialSessionFromRequest } from "@/lib/trials";

export const maxDuration = 30;

const OCR_SYSTEM_PROMPT = `Transcribe the student's handwritten or printed English essay from this image as accurately as possible.
CRITICAL RULES:
- Transcribe VERBATIM: preserve the student's original spelling mistakes, grammar errors, and punctuation. Do NOT correct or polish their English—another step will evaluate their real writing.
- Ignore notebook headers, dates, page numbers, teacher red-pen annotations, or exam prompt text if clearly separate from the student's written answer.
- Preserve paragraph breaks.
- If the image is blurry, blank, or does not contain readable English text, set status to "unreadable" or "not_english_essay" with a short helpful message in confidenceNote and empty text.`;

async function runVisionTranscription(imageDataUrl: string) {
  const messages = [
    {
      role: "user" as const,
      content: [
        {
          type: "text" as const,
          text: "Transcribe this handwritten or printed English essay verbatim.",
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
        system: OCR_SYSTEM_PROMPT,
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
    system: OCR_SYSTEM_PROMPT,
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

    const { imageDataUrl, turnstileToken } = parsed.data;
    const ip = getClientIp(req);
    const isUnlimited = isAdminRequest(req);
    const trial = !isUnlimited ? await getTrialSessionFromRequest(req) : null;
    const hasTrialAccess = Boolean(
      trial &&
        (trial.maxEvaluations === null ||
          trial.usedEvaluations < trial.maxEvaluations)
    );
    const bypassLimit = isUnlimited || hasTrialAccess;

    if (!bypassLimit) {
      const turnstile = await verifyTurnstileToken(turnstileToken, ip);
      if (!turnstile.ok) {
        return Response.json({ error: turnstile.error }, { status: 403 });
      }
    }

    const rate = await checkRateLimit("transcribe", ip, bypassLimit);
    if (!rate.success) {
      return Response.json(
        {
          error:
            "Daily photo transcription limit reached (10/day). Please paste or type your essay directly.",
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
          error:
            "Neither GOOGLE_GENERATIVE_AI_API_KEY nor ANTHROPIC_API_KEY is configured in .env.local.",
        },
        { status: 503 }
      );
    }

    const result = await runVisionTranscription(imageDataUrl);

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
