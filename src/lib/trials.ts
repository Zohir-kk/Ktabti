import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { Redis } from "@upstash/redis";

export const TRIAL_COOKIE_NAME = "qalamai_trial";

const KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export interface TrialRecord {
  code: string;
  label?: string;
  maxEvaluations: number | null; // null = unlimited during trial window
  expiresAt: number;
  createdAt: number;
  boundEmail: string | null;
  activatedAt: number | null;
}

export interface TrialSummary extends TrialRecord {
  usedEvaluations: number;
}

export interface AdminNotification {
  id: string;
  code: string;
  email: string;
  label?: string;
  maxEvaluations: number | null;
  activatedAt: number;
  read: boolean;
}

const ADMIN_NOTIFICATIONS_KEY = "trial:notifications";

function getRedis(): Redis {
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    throw new Error(
      "Upstash Redis is required for trial keys (set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN)."
    );
  }
  return Redis.fromEnv();
}

function getSigningSecret(): string {
  return (
    process.env.TRIAL_COOKIE_SECRET?.trim() ||
    process.env.ADMIN_BYPASS_KEY?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    "qalamai-dev-trial-secret"
  );
}

function signValue(payload: string): string {
  return createHmac("sha256", getSigningSecret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function normalizeTrialCode(code: string): string {
  return code.trim().toUpperCase();
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function randomSegment(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += KEY_ALPHABET[randomInt(0, KEY_ALPHABET.length)];
  }
  return out;
}

function trialKeyRedisKey(code: string) {
  return `trial:key:${code}`;
}

function trialUsedRedisKey(code: string) {
  return `trial:used:${code}`;
}

function trialEmailRedisKey(email: string) {
  return `trial:email:${email}`;
}

const TRIAL_INDEX_KEY = "trial:index";

export async function createTrialKey(params: {
  customCode?: string;
  studentEmail?: string;
  label?: string;
  maxEvaluations: number | null;
  daysValid: number;
}): Promise<TrialSummary> {
  const redis = getRedis();
  const normalizedEmail = params.studentEmail?.trim()
    ? normalizeEmail(params.studentEmail)
    : null;

  if (normalizedEmail) {
    const existingCode = await redis.get<string>(
      trialEmailRedisKey(normalizedEmail)
    );
    if (existingCode) {
      throw new Error(
        `Email "${normalizedEmail}" already has trial key "${existingCode}". Each email is limited to one key.`
      );
    }
  }

  let code = "";
  if (params.customCode?.trim()) {
    code = normalizeTrialCode(params.customCode).replace(/[^A-Z0-9-]/g, "");
    if (code.length < 4 || code.length > 24) {
      throw new Error("Custom key must be 4 to 24 letters/numbers.");
    }
    const exists = await redis.exists(trialKeyRedisKey(code));
    if (exists) {
      throw new Error(`Key "${code}" already exists.`);
    }
  } else {
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = `BAC-${randomSegment(4)}`;
      const exists = await redis.exists(trialKeyRedisKey(candidate));
      if (!exists) {
        code = candidate;
        break;
      }
    }
    if (!code) {
      code = `BAC-${randomSegment(5)}`;
    }
  }
  const now = Date.now();
  const ttlSeconds = Math.max(1, Math.round(params.daysValid)) * 86_400;
  const expiresAt = now + ttlSeconds * 1000;

  const record: TrialRecord = {
    code,
    label: params.label?.trim() || undefined,
    maxEvaluations: params.maxEvaluations,
    expiresAt,
    createdAt: now,
    boundEmail: normalizedEmail,
    activatedAt: null,
  };

  await redis.set(trialKeyRedisKey(code), JSON.stringify(record), {
    ex: ttlSeconds,
  });
  await redis.set(trialUsedRedisKey(code), 0, { ex: ttlSeconds });
  if (normalizedEmail) {
    await redis.set(trialEmailRedisKey(normalizedEmail), code, {
      ex: ttlSeconds,
    });
  }
  await redis.lpush(TRIAL_INDEX_KEY, code);
  await redis.ltrim(TRIAL_INDEX_KEY, 0, 199);

  return { ...record, usedEvaluations: 0 };
}

export async function getTrialRecord(code: string): Promise<TrialSummary | null> {
  const redis = getRedis();
  const normalized = normalizeTrialCode(code);
  const raw = await redis.get<string | TrialRecord>(trialKeyRedisKey(normalized));
  if (!raw) return null;

  const record: TrialRecord =
    typeof raw === "string" ? (JSON.parse(raw) as TrialRecord) : raw;
  if (Date.now() > record.expiresAt) return null;

  const used = (await redis.get<number>(trialUsedRedisKey(normalized))) ?? 0;
  return { ...record, usedEvaluations: Number(used) || 0 };
}

export async function listTrialKeys(): Promise<TrialSummary[]> {
  const redis = getRedis();
  const codes = await redis.lrange<string>(TRIAL_INDEX_KEY, 0, 199);
  if (!codes || codes.length === 0) return [];

  const results: TrialSummary[] = [];
  for (const code of codes) {
    const item = await getTrialRecord(code);
    if (item) results.push(item);
  }
  return results;
}

export async function revokeTrialKey(code: string): Promise<void> {
  const redis = getRedis();
  const normalized = normalizeTrialCode(code);
  const existing = await getTrialRecord(normalized);
  if (existing?.boundEmail) {
    await redis.del(trialEmailRedisKey(existing.boundEmail));
  }
  await redis.del(trialKeyRedisKey(normalized));
  await redis.del(trialUsedRedisKey(normalized));
  await redis.lrem(TRIAL_INDEX_KEY, 0, normalized);
}

export async function updateTrialKey(params: {
  code: string;
  label?: string | null;
  studentEmail?: string | null;
  maxEvaluations?: number | null;
  expiresAt?: number;
  resetUsage?: boolean;
}): Promise<TrialSummary> {
  const redis = getRedis();
  const code = normalizeTrialCode(params.code);
  const existing = await getTrialRecord(code);
  if (!existing) {
    throw new Error("Trial key not found or expired.");
  }

  let nextEmail = existing.boundEmail;
  let nextActivatedAt = existing.activatedAt;

  if (params.studentEmail !== undefined) {
    const cleaned = params.studentEmail?.trim()
      ? normalizeEmail(params.studentEmail)
      : null;

    if (cleaned !== existing.boundEmail) {
      if (cleaned) {
        const otherCode = await redis.get<string>(trialEmailRedisKey(cleaned));
        if (otherCode && otherCode !== code) {
          throw new Error(
            `Email "${cleaned}" already has trial key "${otherCode}".`
          );
        }
      }
      if (existing.boundEmail) {
        await redis.del(trialEmailRedisKey(existing.boundEmail));
      }
      nextEmail = cleaned;
      nextActivatedAt = null;
    }
  }

  const nextExpiresAt =
    typeof params.expiresAt === "number"
      ? params.expiresAt
      : existing.expiresAt;

  if (nextExpiresAt <= Date.now() + 60_000) {
    throw new Error("Expiration date must be in the future.");
  }

  const ttlSeconds = Math.max(
    60,
    Math.ceil((nextExpiresAt - Date.now()) / 1000)
  );

  const nextLabel =
    params.label === undefined
      ? existing.label
      : params.label?.trim() || undefined;

  const nextMaxEvaluations =
    params.maxEvaluations === undefined
      ? existing.maxEvaluations
      : params.maxEvaluations;

  const updatedRecord: TrialRecord = {
    code,
    label: nextLabel,
    maxEvaluations: nextMaxEvaluations,
    expiresAt: nextExpiresAt,
    createdAt: existing.createdAt,
    boundEmail: nextEmail,
    activatedAt: nextActivatedAt,
  };

  await redis.set(trialKeyRedisKey(code), JSON.stringify(updatedRecord), {
    ex: ttlSeconds,
  });

  if (nextEmail) {
    await redis.set(trialEmailRedisKey(nextEmail), code, { ex: ttlSeconds });
  }

  let nextUsed = existing.usedEvaluations;
  if (params.resetUsage) {
    nextUsed = 0;
    await redis.set(trialUsedRedisKey(code), 0, { ex: ttlSeconds });
  } else {
    await redis.expire(trialUsedRedisKey(code), ttlSeconds);
  }

  return { ...updatedRecord, usedEvaluations: nextUsed };
}

export async function checkTrialEligibility(
  rawCode: string,
  rawEmail: string
): Promise<
  | { ok: true; record: TrialSummary; code: string; email: string }
  | { ok: false; status: number; error: string }
> {
  const redis = getRedis();
  const code = normalizeTrialCode(rawCode);
  const email = normalizeEmail(rawEmail);

  const record = await getTrialRecord(code);
  if (!record) {
    return {
      ok: false,
      status: 404,
      error: "Trial key not found or expired.",
    };
  }

  if (record.boundEmail && record.boundEmail !== email) {
    return {
      ok: false,
      status: 409,
      error: "This trial key is already bound to another email address.",
    };
  }

  const existingCodeForEmail = await redis.get<string>(
    trialEmailRedisKey(email)
  );
  if (existingCodeForEmail && existingCodeForEmail !== code) {
    return {
      ok: false,
      status: 409,
      error:
        "This email has already activated a trial key. Each email is limited to one trial key.",
    };
  }

  return { ok: true, record, code, email };
}

export function createTrialCookieValue(code: string, email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ code: normalizeTrialCode(code), email: normalizeEmail(email) }),
    "utf8"
  ).toString("base64url");
  const sig = signValue(`cookie:${payload}`);
  return `${payload}.${sig}`;
}

function parseCookieHeader(
  header: string | null,
  name: string
): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function getTrialSessionFromRequest(
  req: Request
): Promise<TrialSummary | null> {
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return null;
  }

  const rawCookie = parseCookieHeader(
    req.headers.get("cookie"),
    TRIAL_COOKIE_NAME
  );
  if (!rawCookie) return null;

  const dotIdx = rawCookie.indexOf(".");
  if (dotIdx <= 0) return null;

  const payload = rawCookie.slice(0, dotIdx);
  const sig = rawCookie.slice(dotIdx + 1);
  if (!safeEqual(sig, signValue(`cookie:${payload}`))) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { code?: string; email?: string };
    if (!decoded.code || !decoded.email) return null;

    const record = await getTrialRecord(decoded.code);
    if (!record) return null;
    if (record.boundEmail !== normalizeEmail(decoded.email)) return null;
    return record;
  } catch {
    return null;
  }
}

export async function consumeTrialEvaluation(
  trial: TrialSummary
): Promise<{ ok: boolean; remaining: number | null }> {
  const redis = getRedis();
  const usedKey = trialUsedRedisKey(trial.code);

  const nextUsed = await redis.incr(usedKey);
  const ttlSeconds = Math.max(
    60,
    Math.ceil((trial.expiresAt - Date.now()) / 1000)
  );
  await redis.expire(usedKey, ttlSeconds);

  if (trial.maxEvaluations !== null && nextUsed > trial.maxEvaluations) {
    await redis.decr(usedKey);
    return { ok: false, remaining: 0 };
  }

  return {
    ok: true,
    remaining:
      trial.maxEvaluations === null
        ? null
        : Math.max(0, trial.maxEvaluations - nextUsed),
  };
}

export async function activateTrialDirectly(
  rawCode: string,
  rawEmail: string
): Promise<
  | { ok: true; trial: TrialSummary; isFirstActivation: boolean }
  | { ok: false; status: number; error: string }
> {
  const eligibility = await checkTrialEligibility(rawCode, rawEmail);
  if (!eligibility.ok) return eligibility;

  const redis = getRedis();
  const now = Date.now();
  const isFirstActivation = !eligibility.record.activatedAt;

  const remainingSeconds = Math.max(
    60,
    Math.ceil((eligibility.record.expiresAt - now) / 1000)
  );

  const updatedRecord: TrialRecord = {
    code: eligibility.record.code,
    label: eligibility.record.label,
    maxEvaluations: eligibility.record.maxEvaluations,
    expiresAt: eligibility.record.expiresAt,
    createdAt: eligibility.record.createdAt,
    boundEmail: eligibility.email,
    activatedAt: eligibility.record.activatedAt || now,
  };

  await redis.set(
    trialKeyRedisKey(eligibility.code),
    JSON.stringify(updatedRecord),
    { ex: remainingSeconds }
  );
  await redis.set(trialEmailRedisKey(eligibility.email), eligibility.code, {
    ex: remainingSeconds,
  });

  if (isFirstActivation) {
    const notification: AdminNotification = {
      id: `${eligibility.code}-${now}`,
      code: eligibility.code,
      email: eligibility.email,
      label: eligibility.record.label,
      maxEvaluations: eligibility.record.maxEvaluations,
      activatedAt: now,
      read: false,
    };
    await redis.lpush(ADMIN_NOTIFICATIONS_KEY, JSON.stringify(notification));
    await redis.ltrim(ADMIN_NOTIFICATIONS_KEY, 0, 49);
  }

  return {
    ok: true,
    isFirstActivation,
    trial: {
      ...updatedRecord,
      usedEvaluations: eligibility.record.usedEvaluations,
    },
  };
}

export async function listAdminNotifications(): Promise<AdminNotification[]> {
  const redis = getRedis();
  const rawList = await redis.lrange<string | AdminNotification>(
    ADMIN_NOTIFICATIONS_KEY,
    0,
    49
  );
  if (!rawList || rawList.length === 0) return [];
  return rawList.map((item) =>
    typeof item === "string" ? (JSON.parse(item) as AdminNotification) : item
  );
}

export async function markAllNotificationsRead(): Promise<void> {
  const redis = getRedis();
  const items = await listAdminNotifications();
  if (items.length === 0) return;
  await redis.del(ADMIN_NOTIFICATIONS_KEY);
  const updated = items.map((n) => JSON.stringify({ ...n, read: true }));
  await redis.rpush(ADMIN_NOTIFICATIONS_KEY, ...updated);
}

export async function clearAdminNotifications(): Promise<void> {
  const redis = getRedis();
  await redis.del(ADMIN_NOTIFICATIONS_KEY);
}
