import "server-only";
import { and, count, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { addDays, today } from "@/lib/utils";
import { CAUSE_TAGS, type CauseTag } from "@/lib/db/schema";

export async function dueCardCount(userId: string, day = today()) {
  const rows = await db
    .select({ n: count() })
    .from(schema.srsCard)
    .where(
      and(eq(schema.srsCard.userId, userId), lte(schema.srsCard.dueOn, day)),
    );
  return rows[0]?.n ?? 0;
}

export async function deckSize(userId: string) {
  const rows = await db
    .select({ n: count() })
    .from(schema.srsCard)
    .where(eq(schema.srsCard.userId, userId));
  return rows[0]?.n ?? 0;
}

export async function knownPhrases(userId: string, limit = 120) {
  const rows = await db
    .select({ phrase: schema.srsCard.phrase })
    .from(schema.srsCard)
    .where(eq(schema.srsCard.userId, userId))
    .orderBy(desc(schema.srsCard.createdAt))
    .limit(limit);
  return rows.map((r) => r.phrase);
}

export async function todayLog(userId: string, day = today()) {
  const rows = await db
    .select()
    .from(schema.dailyLog)
    .where(and(eq(schema.dailyLog.userId, userId), eq(schema.dailyLog.on, day)))
    .limit(1);
  return rows[0] ?? null;
}

/** Consecutive days ending today (or yesterday) with any activity logged. */
export async function streak(userId: string, day = today()) {
  const rows = await db
    .select({ on: schema.dailyLog.on })
    .from(schema.dailyLog)
    .where(
      and(
        eq(schema.dailyLog.userId, userId),
        gte(schema.dailyLog.minutes, 1),
        lte(schema.dailyLog.on, day),
      ),
    )
    .orderBy(desc(schema.dailyLog.on))
    .limit(400);

  const days = new Set(rows.map((r) => r.on));
  let cursor = days.has(day) ? day : addDays(day, -1);
  let n = 0;
  while (days.has(cursor)) {
    n += 1;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export type CauseCount = { cause: CauseTag; n: number };

export async function errorTagCounts(
  userId: string,
  since?: string,
): Promise<CauseCount[]> {
  const where = since
    ? and(
        eq(schema.errorLog.userId, userId),
        gte(schema.errorLog.createdAt, new Date(`${since}T00:00:00Z`)),
      )
    : eq(schema.errorLog.userId, userId);

  const rows = await db
    .select({ cause: schema.errorLog.cause, n: count() })
    .from(schema.errorLog)
    .where(where)
    .groupBy(schema.errorLog.cause);

  const map = new Map(rows.map((r) => [r.cause as CauseTag, Number(r.n)]));
  return CAUSE_TAGS.map((cause) => ({ cause, n: map.get(cause) ?? 0 })).sort(
    (a, b) => b.n - a.n,
  );
}

export async function recentEssays(userId: string, limit = 10) {
  return db
    .select({
      id: schema.essay.id,
      prompt: schema.essay.prompt,
      wordCount: schema.essay.wordCount,
      bandOverall: schema.essay.bandOverall,
      bandTaskResponse: schema.essay.bandTaskResponse,
      bandCoherence: schema.essay.bandCoherence,
      bandLexical: schema.essay.bandLexical,
      bandGrammar: schema.essay.bandGrammar,
      createdAt: schema.essay.createdAt,
      gradedAt: schema.essay.gradedAt,
    })
    .from(schema.essay)
    .where(eq(schema.essay.userId, userId))
    .orderBy(desc(schema.essay.createdAt))
    .limit(limit);
}

export async function recentPrompts(userId: string, limit = 6) {
  const rows = await db
    .select({ prompt: schema.essay.prompt })
    .from(schema.essay)
    .where(eq(schema.essay.userId, userId))
    .orderBy(desc(schema.essay.createdAt))
    .limit(limit);
  return rows.map((r) => r.prompt);
}

export async function mockResults(userId: string) {
  return db
    .select()
    .from(schema.mockResult)
    .where(eq(schema.mockResult.userId, userId))
    .orderBy(schema.mockResult.takenOn);
}

export async function attemptStats(userId: string) {
  const rows = await db
    .select({
      skill: schema.attempt.skill,
      attempts: count(),
      score: sql<number>`coalesce(sum(${schema.attempt.score}), 0)`,
      max: sql<number>`coalesce(sum(${schema.attempt.maxScore}), 0)`,
    })
    .from(schema.attempt)
    .where(eq(schema.attempt.userId, userId))
    .groupBy(schema.attempt.skill);

  return rows.map((r) => ({
    skill: r.skill,
    attempts: Number(r.attempts),
    score: Number(r.score),
    max: Number(r.max),
    accuracy: Number(r.max) > 0 ? Number(r.score) / Number(r.max) : null,
  }));
}
