import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstashEnv = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

let redisInstance: Redis | null = null;
let evaluateLimiter: Ratelimit | null = null;
let transcribeLimiter: Ratelimit | null = null;
let trialTranscribeLimiter: Ratelimit | null = null;
let otpLimiter: Ratelimit | null = null;
let adminLimiter: Ratelimit | null = null;
let feedbackLimiter: Ratelimit | null = null;
let warnedMissingRedis = false;

function getLimiters() {
  if (!hasUpstashEnv) {
    if (!warnedMissingRedis && process.env.NODE_ENV === "production") {
      warnedMissingRedis = true;
      console.error(
        "[security] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are missing in production — rate limiting is disabled!"
      );
    }
    return null;
  }
  if (!redisInstance) {
    redisInstance = Redis.fromEnv();
  }
  if (!evaluateLimiter) {
    evaluateLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(10, "24 h"),
      prefix: "ktabti:eval",
      analytics: true,
    });
  }
  if (!transcribeLimiter) {
    transcribeLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(10, "24 h"),
      prefix: "ktabti:ocr",
      analytics: true,
    });
  }
  if (!trialTranscribeLimiter) {
    trialTranscribeLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(30, "24 h"),
      prefix: "ktabti:ocr:trial",
      analytics: true,
    });
  }
  if (!otpLimiter) {
    otpLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(8, "1 h"),
      prefix: "ktabti:otp",
      analytics: true,
    });
  }
  if (!adminLimiter) {
    adminLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      prefix: "ktabti:admin:auth",
      analytics: true,
    });
  }
  if (!feedbackLimiter) {
    feedbackLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "ktabti:feedback",
      analytics: true,
    });
  }
  return {
    evaluateLimiter,
    transcribeLimiter,
    trialTranscribeLimiter,
    otpLimiter,
    adminLimiter,
    feedbackLimiter,
  };
}

function firstIpFromHeader(value: string | null): string | null {
  if (!value) return null;
  const first = value.split(",")[0]?.trim();
  return first || null;
}

/**
 * Prefers platform-verified edge headers (x-vercel-forwarded-for / cf-connecting-ip)
 * so clients cannot spoof X-Forwarded-For to bypass IP rate limits.
 */
export function getClientIp(req: Request): string {
  return (
    firstIpFromHeader(req.headers.get("x-vercel-forwarded-for")) ||
    firstIpFromHeader(req.headers.get("cf-connecting-ip")) ||
    firstIpFromHeader(req.headers.get("x-real-ip")) ||
    firstIpFromHeader(req.headers.get("x-forwarded-for")) ||
    "127.0.0.1"
  );
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true };
  }
  if (!token) {
    return { ok: false, error: "Please complete the bot verification check." };
  }

  try {
    const formData = new FormData();
    formData.append("secret", secret);
    formData.append("response", token);
    formData.append("remoteip", remoteIp);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: formData }
    );
    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: "Bot verification failed. Please retry." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to verify security check right now." };
  }
}

export interface RateLimitCheck {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

export type RateLimitKind =
  | "evaluate"
  | "transcribe"
  | "trial_transcribe"
  | "otp"
  | "admin"
  | "feedback";

export async function checkRateLimit(
  kind: RateLimitKind,
  identifier: string,
  isUnlimited = false
): Promise<RateLimitCheck> {
  if (isUnlimited) {
    return {
      success: true,
      limit: 999_999,
      remaining: 999_999,
      reset: Date.now() + 86_400_000,
    };
  }

  const limiters = getLimiters();
  if (!limiters) {
    const fallbackLimit =
      kind === "admin" || kind === "feedback"
        ? 5
        : kind === "trial_transcribe"
          ? 30
          : 10;
    return {
      success: true,
      limit: fallbackLimit,
      remaining: fallbackLimit,
      reset: Date.now() + 86_400_000,
    };
  }

  const limiterMap: Record<RateLimitKind, Ratelimit> = {
    evaluate: limiters.evaluateLimiter,
    transcribe: limiters.transcribeLimiter,
    trial_transcribe: limiters.trialTranscribeLimiter,
    otp: limiters.otpLimiter,
    admin: limiters.adminLimiter,
    feedback: limiters.feedbackLimiter,
  };
  const result = await limiterMap[kind].limit(identifier);
  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
  };
}
