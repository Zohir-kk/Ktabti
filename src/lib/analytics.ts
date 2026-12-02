import crypto from "crypto";
import { Redis } from "@upstash/redis";
import type { StudyBranch, StudyYear, TranscribeMode } from "@/schemas/evaluation";
import { getClientIp } from "@/lib/rate-limit";

const DAY_TTL_SECONDS = 90 * 24 * 60 * 60; // 90 days retention for daily breakdowns
const PREFIX = "ktabti:analytics";

let redisInstance: Redis | null = null;

function getAnalyticsRedis(): Redis | null {
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return null;
  }
  if (!redisInstance) {
    redisInstance = Redis.fromEnv();
  }
  return redisInstance;
}

/**
 * Formats a Date in Algeria time (Africa/Algiers, UTC+1) as YYYY-MM-DD.
 */
function formatAlgiersDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Algiers",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  return `${year}-${month}-${day}`;
}

function getLastNDates(days: number): string[] {
  const now = Date.now();
  const result: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    result.push(formatAlgiersDate(new Date(now - i * 86_400_000)));
  }
  return result;
}

function hashId(raw: string): string {
  const salt =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    "ktabti-analytics";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${raw}`)
    .digest("hex")
    .slice(0, 24);
}

/**
 * Derives a privacy-preserving anonymous visitor hash from either the client's
 * random localStorage visitor ID or a hashed request IP.
 */
export function getVisitorHash(
  req: Request,
  clientVisitorId?: string | null
): string {
  const trimmed = (clientVisitorId || "").trim();
  if (/^[a-zA-Z0-9_-]{8,64}$/.test(trimmed)) {
    return `c_${hashId(trimmed)}`;
  }
  return `ip_${hashId(getClientIp(req))}`;
}

export async function trackPageVisit(visitorHash: string): Promise<void> {
  const redis = getAnalyticsRedis();
  if (!redis) return;

  const today = formatAlgiersDate(new Date());
  const uvDayKey = `${PREFIX}:uv:day:${today}`;
  const dayHashKey = `${PREFIX}:day:${today}`;

  const pipe = redis.pipeline();
  pipe.pfadd(`${PREFIX}:uv:all`, visitorHash);
  pipe.pfadd(uvDayKey, visitorHash);
  pipe.expire(uvDayKey, DAY_TTL_SECONDS);
  pipe.hincrby(`${PREFIX}:totals`, "visits", 1);
  pipe.hincrby(dayHashKey, "visits", 1);
  pipe.expire(dayHashKey, DAY_TTL_SECONDS);
  await pipe.exec();
}

export async function trackEvaluationEvent(params: {
  visitorHash: string;
  studyYear: StudyYear;
  studyBranch: StudyBranch;
  accessTier: "free" | "trial";
}): Promise<void> {
  const redis = getAnalyticsRedis();
  if (!redis) return;

  const today = formatAlgiersDate(new Date());
  const uvDayKey = `${PREFIX}:uv:day:${today}`;
  const auDayKey = `${PREFIX}:au:day:${today}`;
  const dayHashKey = `${PREFIX}:day:${today}`;
  const totalsKey = `${PREFIX}:totals`;

  const pipe = redis.pipeline();
  pipe.pfadd(`${PREFIX}:uv:all`, params.visitorHash);
  pipe.pfadd(uvDayKey, params.visitorHash);
  pipe.expire(uvDayKey, DAY_TTL_SECONDS);

  pipe.pfadd(`${PREFIX}:au:all`, params.visitorHash);
  pipe.pfadd(auDayKey, params.visitorHash);
  pipe.expire(auDayKey, DAY_TTL_SECONDS);

  pipe.hincrby(totalsKey, "evaluations", 1);
  pipe.hincrby(
    totalsKey,
    params.accessTier === "trial" ? "evals_trial" : "evals_free",
    1
  );
  pipe.hincrby(totalsKey, `year_${params.studyYear}`, 1);
  pipe.hincrby(totalsKey, `branch_${params.studyBranch}`, 1);

  pipe.hincrby(dayHashKey, "evaluations", 1);
  pipe.expire(dayHashKey, DAY_TTL_SECONDS);
  await pipe.exec();
}

export async function trackScanEvent(params: {
  visitorHash: string;
  mode: TranscribeMode;
}): Promise<void> {
  const redis = getAnalyticsRedis();
  if (!redis) return;

  const today = formatAlgiersDate(new Date());
  const uvDayKey = `${PREFIX}:uv:day:${today}`;
  const auDayKey = `${PREFIX}:au:day:${today}`;
  const dayHashKey = `${PREFIX}:day:${today}`;
  const totalsKey = `${PREFIX}:totals`;
  const scanField = params.mode === "topic" ? "scans_topic" : "scans_essay";

  const pipe = redis.pipeline();
  pipe.pfadd(`${PREFIX}:uv:all`, params.visitorHash);
  pipe.pfadd(uvDayKey, params.visitorHash);
  pipe.expire(uvDayKey, DAY_TTL_SECONDS);

  pipe.pfadd(`${PREFIX}:au:all`, params.visitorHash);
  pipe.pfadd(auDayKey, params.visitorHash);
  pipe.expire(auDayKey, DAY_TTL_SECONDS);

  pipe.hincrby(totalsKey, scanField, 1);
  pipe.hincrby(dayHashKey, scanField, 1);
  pipe.expire(dayHashKey, DAY_TTL_SECONDS);
  await pipe.exec();
}

export interface AnalyticsDayPoint {
  date: string;
  uniqueVisitors: number;
  activeUsers: number;
  visits: number;
  evaluations: number;
  scans: number;
}

export interface AnalyticsSummary {
  configured: boolean;
  totalUniqueVisitors: number;
  todayUniqueVisitors: number;
  weekUniqueVisitors: number;
  totalActiveUsers: number;
  todayActiveUsers: number;
  weekActiveUsers: number;
  totals: {
    visits: number;
    evaluations: number;
    evalsFree: number;
    evalsTrial: number;
    scansEssay: number;
    scansTopic: number;
  };
  today: {
    visits: number;
    evaluations: number;
    scans: number;
  };
  byYear: Record<StudyYear, number>;
  byBranch: Record<StudyBranch, number>;
  dailySeries: AnalyticsDayPoint[];
}

function toInt(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const redis = getAnalyticsRedis();
  const dates = getLastNDates(7);

  if (!redis) {
    return {
      configured: false,
      totalUniqueVisitors: 0,
      todayUniqueVisitors: 0,
      weekUniqueVisitors: 0,
      totalActiveUsers: 0,
      todayActiveUsers: 0,
      weekActiveUsers: 0,
      totals: {
        visits: 0,
        evaluations: 0,
        evalsFree: 0,
        evalsTrial: 0,
        scansEssay: 0,
        scansTopic: 0,
      },
      today: { visits: 0, evaluations: 0, scans: 0 },
      byYear: { "1AS": 0, "2AS": 0, "3AS": 0 },
      byBranch: {
        SCI_TECH: 0,
        LETTRES_PHILO: 0,
        LANGUES: 0,
        GESTION: 0,
      },
      dailySeries: dates.map((date) => ({
        date,
        uniqueVisitors: 0,
        activeUsers: 0,
        visits: 0,
        evaluations: 0,
        scans: 0,
      })),
    };
  }

  const todayDate = dates[dates.length - 1];
  const uvDayKeys = dates.map((d) => `${PREFIX}:uv:day:${d}`);
  const auDayKeys = dates.map((d) => `${PREFIX}:au:day:${d}`);

  const pipe = redis.pipeline();
  pipe.pfcount(`${PREFIX}:uv:all`);
  pipe.pfcount(`${PREFIX}:uv:day:${todayDate}`);
  pipe.pfcount(...(uvDayKeys as [string, ...string[]]));
  pipe.pfcount(`${PREFIX}:au:all`);
  pipe.pfcount(`${PREFIX}:au:day:${todayDate}`);
  pipe.pfcount(...(auDayKeys as [string, ...string[]]));
  pipe.hgetall(`${PREFIX}:totals`);

  for (const d of dates) {
    pipe.pfcount(`${PREFIX}:uv:day:${d}`);
    pipe.pfcount(`${PREFIX}:au:day:${d}`);
    pipe.hgetall(`${PREFIX}:day:${d}`);
  }

  const results = await pipe.exec();
  const totalUniqueVisitors = toInt(results[0]);
  const todayUniqueVisitors = toInt(results[1]);
  const weekUniqueVisitors = toInt(results[2]);
  const totalActiveUsers = toInt(results[3]);
  const todayActiveUsers = toInt(results[4]);
  const weekActiveUsers = toInt(results[5]);
  const totalsHash = (results[6] as Record<string, unknown> | null) || {};

  const dailySeries: AnalyticsDayPoint[] = [];
  let cursor = 7;
  for (const date of dates) {
    const uv = toInt(results[cursor++]);
    const au = toInt(results[cursor++]);
    const dayHash = (results[cursor++] as Record<string, unknown> | null) || {};
    dailySeries.push({
      date,
      uniqueVisitors: uv,
      activeUsers: au,
      visits: toInt(dayHash.visits),
      evaluations: toInt(dayHash.evaluations),
      scans: toInt(dayHash.scans_essay) + toInt(dayHash.scans_topic),
    });
  }

  const todayPoint = dailySeries[dailySeries.length - 1] || {
    visits: 0,
    evaluations: 0,
    scans: 0,
  };

  return {
    configured: true,
    totalUniqueVisitors,
    todayUniqueVisitors,
    weekUniqueVisitors,
    totalActiveUsers,
    todayActiveUsers,
    weekActiveUsers,
    totals: {
      visits: toInt(totalsHash.visits),
      evaluations: toInt(totalsHash.evaluations),
      evalsFree: toInt(totalsHash.evals_free),
      evalsTrial: toInt(totalsHash.evals_trial),
      scansEssay: toInt(totalsHash.scans_essay),
      scansTopic: toInt(totalsHash.scans_topic),
    },
    today: {
      visits: todayPoint.visits,
      evaluations: todayPoint.evaluations,
      scans: todayPoint.scans,
    },
    byYear: {
      "1AS": toInt(totalsHash.year_1AS),
      "2AS": toInt(totalsHash.year_2AS),
      "3AS": toInt(totalsHash.year_3AS),
    },
    byBranch: {
      SCI_TECH: toInt(totalsHash.branch_SCI_TECH),
      LETTRES_PHILO: toInt(totalsHash.branch_LETTRES_PHILO),
      LANGUES: toInt(totalsHash.branch_LANGUES),
      GESTION: toInt(totalsHash.branch_GESTION),
    },
    dailySeries,
  };
}
