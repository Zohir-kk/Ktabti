import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstashEnv = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

let redisInstance: Redis | null = null;
let evaluateLimiter: Ratelimit | null = null;
let transcribeLimiter: Ratelimit | null = null;
let otpLimiter: Ratelimit | null = null;

function getLimiters() {
  if (!hasUpstashEnv) return null;
  if (!redisInstance) {
    redisInstance = Redis.fromEnv();
  }
  if (!evaluateLimiter) {
    evaluateLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(10, "24 h"),
      prefix: "qalamai:eval",
      analytics: true,
    });
  }
  if (!transcribeLimiter) {
    transcribeLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(10, "24 h"),
      prefix: "qalamai:ocr",
      analytics: true,
    });
  }
  if (!otpLimiter) {
    otpLimiter = new Ratelimit({
      redis: redisInstance,
      limiter: Ratelimit.slidingWindow(8, "1 h"),
      prefix: "qalamai:otp",
      analytics: true,
    });
  }
  return { evaluateLimiter, transcribeLimiter, otpLimiter };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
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

export async function checkRateLimit(
  kind: "evaluate" | "transcribe" | "otp",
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
    return {
      success: true,
      limit: 10,
      remaining: 10,
      reset: Date.now() + 86_400_000,
    };
  }

  const limiter =
    kind === "evaluate"
      ? limiters.evaluateLimiter
      : kind === "transcribe"
        ? limiters.transcribeLimiter
        : limiters.otpLimiter;
  const result = await limiter.limit(identifier);
  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
  };
}
