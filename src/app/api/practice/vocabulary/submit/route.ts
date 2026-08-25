import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, isNull, or } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { storedVocabSetSchema } from "@/lib/ai/schemas";
import { NEW_CARD } from "@/lib/srs";
import { id, today } from "@/lib/utils";

const bodySchema = z.object({
  exerciseId: z.string().min(1),
  durationMs: z.number().int().min(0).max(3_600_000).default(0),
  answers: z.array(
    z.object({
      phrase: z.string().min(1),
      chosen: z.string(),
      correct: z.boolean(),
    }),
  ),
});

export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const { exerciseId, answers, durationMs } = parsed.data;

  const rows = await db
    .select()
    .from(schema.exercise)
    .where(
      and(
        eq(schema.exercise.id, exerciseId),
        or(
          isNull(schema.exercise.createdBy),
          eq(schema.exercise.createdBy, userId),
        ),
      ),
    )
    .limit(1);
  const row = rows[0];
  if (!row) {
    return NextResponse.json({ error: "Unknown exercise." }, { status: 404 });
  }

  const set = storedVocabSetSchema.safeParse(row.payload);
  if (!set.success) {
    return NextResponse.json(
      {
        error:
          "That exercise couldn't be read back. Start a new set — your answers weren't lost anywhere else.",
      },
      { status: 422 },
    );
  }

  const score = answers.filter((a) => a.correct).length;
  const attemptId = id();

  await db.insert(schema.attempt).values({
    id: attemptId,
    userId,
    exerciseId,
    skill: "vocabulary",
    response: answers,
    score,
    maxScore: answers.length,
    durationMs,
  });

  // Every miss becomes a row in the error log, tagged as a vocab gap.
  const misses = answers.filter((a) => !a.correct);
  if (misses.length > 0) {
    await db.insert(schema.errorLog).values(
      misses.map((m) => ({
        id: id(),
        userId,
        attemptId,
        skill: "vocabulary",
        questionRef: m.phrase,
        given: m.chosen,
        correct: m.phrase,
        cause: "vocab" as const,
        note: row.topic,
      })),
    );
  }

  // Every item seen becomes a card, due immediately — a phrase you met once
  // is not learned, and the first recall is what decides the schedule.
  // Phrases already in the deck are left alone so their interval survives.
  const day = today();
  const cards = set.data.items.map((item) => ({
    id: id(),
    userId,
    phrase: item.phrase,
    sentence: item.sentence,
    meaning: item.meaning,
    topic: set.data.topic,
    ease: NEW_CARD.ease,
    intervalDays: NEW_CARD.intervalDays,
    reps: NEW_CARD.reps,
    lapses: NEW_CARD.lapses,
    dueOn: day,
  }));

  const inserted = await db
    .insert(schema.srsCard)
    .values(cards)
    .onConflictDoNothing({
      target: [schema.srsCard.userId, schema.srsCard.phrase],
    })
    .returning({ id: schema.srsCard.id });

  await db
    .insert(schema.dailyLog)
    .values({
      id: id(),
      userId,
      on: day,
      minutes: Math.round(durationMs / 60_000),
      rituals: {},
    })
    .onConflictDoNothing({
      target: [schema.dailyLog.userId, schema.dailyLog.on],
    });

  return NextResponse.json({
    attemptId,
    score,
    max: answers.length,
    cardsAdded: inserted.length,
    cardsSeen: cards.length,
  });
}
