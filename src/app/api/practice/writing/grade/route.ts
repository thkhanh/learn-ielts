import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { markEssay } from "@/lib/ai/writing";
import { MissingApiKeyError, hasApiKey } from "@/lib/ai/client";
import { LEVELS, task2PromptSchema } from "@/lib/ai/schemas";
import { countWords, id, today } from "@/lib/utils";

export const maxDuration = 120;

const bodySchema = z.object({
  exerciseId: z.string().min(1).optional(),
  prompt: z.string().min(20).max(1200),
  parts: z.array(z.string()).max(4).default([]),
  essay: z.string().min(40).max(20_000),
  level: z.enum(LEVELS),
  durationMs: z.number().int().min(0).max(7_200_000).default(0),
});

export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  if (!hasApiKey()) {
    return NextResponse.json(
      {
        error:
          "Set ANTHROPIC_API_KEY in .env.local to have essays marked. Your draft has still been saved.",
        code: "no_api_key",
      },
      { status: 503 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const { exerciseId, prompt, essay, level, durationMs } = parsed.data;
  let { parts } = parsed.data;

  // Prefer the marking key stored with the prompt over anything the client sent.
  if (exerciseId) {
    const rows = await db
      .select()
      .from(schema.exercise)
      .where(eq(schema.exercise.id, exerciseId))
      .limit(1);
    const stored = rows[0]
      ? task2PromptSchema.safeParse(rows[0].payload)
      : null;
    if (stored?.success) parts = stored.data.parts;
  }

  const wordCount = countWords(essay);
  const essayId = id();

  await db.insert(schema.essay).values({
    id: essayId,
    userId,
    exerciseId: exerciseId ?? null,
    task: "task2",
    prompt,
    body: essay,
    wordCount,
    durationMs,
  });

  try {
    const feedback = await markEssay({ prompt, parts, essay, level });

    await db
      .update(schema.essay)
      .set({
        bandTaskResponse: feedback.taskResponse.band,
        bandCoherence: feedback.coherence.band,
        bandLexical: feedback.lexical.band,
        bandGrammar: feedback.grammar.band,
        bandOverall: feedback.overall,
        feedback,
        gradedAt: new Date(),
      })
      .where(eq(schema.essay.id, essayId));

    if (feedback.corrections.length > 0) {
      await db.insert(schema.errorLog).values(
        feedback.corrections.map((c) => ({
          id: id(),
          userId,
          attemptId: null,
          skill: "writing",
          questionRef: c.original.slice(0, 200),
          given: c.original.slice(0, 500),
          correct: c.suggestion.slice(0, 500),
          cause: c.cause,
          note: c.why.slice(0, 500),
        })),
      );
    }

    await db
      .insert(schema.dailyLog)
      .values({
        id: id(),
        userId,
        on: today(),
        minutes: Math.round(durationMs / 60_000),
        rituals: {},
      })
      .onConflictDoNothing({
        target: [schema.dailyLog.userId, schema.dailyLog.on],
      });

    return NextResponse.json({ essayId, feedback });
  } catch (error) {
    if (error instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: error.message, code: "no_api_key", essayId },
        { status: 503 },
      );
    }
    console.error("writing/grade", error);
    return NextResponse.json(
      {
        error:
          "Marking failed, but your essay is saved. Open it from the progress page to try again.",
        essayId,
      },
      { status: 502 },
    );
  }
}
