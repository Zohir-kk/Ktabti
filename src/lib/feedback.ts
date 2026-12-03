import { randomUUID } from "crypto";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { StudyBranchSchema, StudyYearSchema } from "@/schemas/evaluation";

export const FeedbackCategorySchema = z.enum([
  "suggestion",
  "bug",
  "praise",
  "other",
]);

export type FeedbackCategory = z.infer<typeof FeedbackCategorySchema>;

export const FeedbackSubmissionSchema = z.object({
  category: FeedbackCategorySchema.default("suggestion"),
  rating: z.number().int().min(1).max(5).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Please write at least 5 characters of feedback.")
    .max(1500, "Feedback cannot exceed 1,500 characters."),
  name: z.string().trim().max(80).optional(),
  contact: z.string().trim().max(120).optional(),
  studyYear: StudyYearSchema.optional(),
  studyBranch: StudyBranchSchema.optional(),
  locale: z.enum(["en", "ar"]).optional(),
});

export type FeedbackSubmissionInput = z.infer<typeof FeedbackSubmissionSchema>;

export interface UserFeedbackItem {
  id: string;
  category: FeedbackCategory;
  rating?: number;
  message: string;
  name?: string;
  contact?: string;
  studyYear?: "1AS" | "2AS" | "3AS";
  studyBranch?: "SCI_TECH" | "GESTION" | "LETTRES_PHILO" | "LANGUES";
  locale?: "en" | "ar";
  createdAt: number;
  read: boolean;
}

const FEEDBACK_LIST_KEY = "ktabti:user_feedback";
const MAX_FEEDBACK_ITEMS = 200;

const globalForFeedback = globalThis as unknown as {
  __ktabtiDevFeedback?: UserFeedbackItem[];
};

function hasRedisEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

function getRedis(): Redis | null {
  if (!hasRedisEnv()) return null;
  return Redis.fromEnv();
}

function getDevStore(): UserFeedbackItem[] {
  if (!globalForFeedback.__ktabtiDevFeedback) {
    globalForFeedback.__ktabtiDevFeedback = [];
  }
  return globalForFeedback.__ktabtiDevFeedback;
}

export async function saveUserFeedback(
  input: FeedbackSubmissionInput
): Promise<{ item: UserFeedbackItem; storedIn: "redis" | "dev_memory" | "email_only" }> {
  const item: UserFeedbackItem = {
    id: `fb_${Date.now()}_${randomUUID().slice(0, 8)}`,
    category: input.category,
    rating: input.rating,
    message: input.message,
    name: input.name || undefined,
    contact: input.contact || undefined,
    studyYear: input.studyYear,
    studyBranch: input.studyBranch,
    locale: input.locale,
    createdAt: Date.now(),
    read: false,
  };

  const redis = getRedis();
  if (redis) {
    await redis.lpush(FEEDBACK_LIST_KEY, JSON.stringify(item));
    await redis.ltrim(FEEDBACK_LIST_KEY, 0, MAX_FEEDBACK_ITEMS - 1);
    return { item, storedIn: "redis" };
  }

  if (process.env.NODE_ENV !== "production") {
    const devStore = getDevStore();
    devStore.unshift(item);
    if (devStore.length > MAX_FEEDBACK_ITEMS) {
      devStore.length = MAX_FEEDBACK_ITEMS;
    }
    return { item, storedIn: "dev_memory" };
  }

  return { item, storedIn: "email_only" };
}

export async function listUserFeedback(): Promise<{
  items: UserFeedbackItem[];
  configured: boolean;
}> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      return { items: [...getDevStore()], configured: true };
    }
    return { items: [], configured: false };
  }

  const rawList = await redis.lrange<string | UserFeedbackItem>(
    FEEDBACK_LIST_KEY,
    0,
    MAX_FEEDBACK_ITEMS - 1
  );
  if (!rawList || rawList.length === 0) {
    return { items: [], configured: true };
  }

  const items = rawList
    .map((entry) => {
      if (typeof entry === "string") {
        try {
          return JSON.parse(entry) as UserFeedbackItem;
        } catch {
          return null;
        }
      }
      return entry;
    })
    .filter((entry): entry is UserFeedbackItem => Boolean(entry && entry.id));

  return { items, configured: true };
}

export async function markAllFeedbackRead(): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      for (const item of getDevStore()) {
        item.read = true;
      }
    }
    return;
  }

  const { items } = await listUserFeedback();
  if (items.length === 0) return;
  await redis.del(FEEDBACK_LIST_KEY);
  const serialized = items.map((item) =>
    JSON.stringify({ ...item, read: true })
  );
  await redis.rpush(FEEDBACK_LIST_KEY, ...serialized);
}

export async function deleteUserFeedbackItem(id: string): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      globalForFeedback.__ktabtiDevFeedback = getDevStore().filter(
        (item) => item.id !== id
      );
    }
    return;
  }

  const { items } = await listUserFeedback();
  const remaining = items.filter((item) => item.id !== id);
  await redis.del(FEEDBACK_LIST_KEY);
  if (remaining.length > 0) {
    await redis.rpush(
      FEEDBACK_LIST_KEY,
      ...remaining.map((item) => JSON.stringify(item))
    );
  }
}

export async function clearAllUserFeedback(): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      globalForFeedback.__ktabtiDevFeedback = [];
    }
    return;
  }
  await redis.del(FEEDBACK_LIST_KEY);
}
