import { NextResponse } from "next/server";
import { z } from "zod";
import { and, asc, eq, lte } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { REVIEW_CAP, schedule } from "@/lib/srs";
import { today } from "@/lib/utils";

/** GET — the queue of cards due today. */
export async function GET() {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const day = today();
  const cards = await db
    .select({
      id: schema.srsCard.id,
      phrase: schema.srsCard.phrase,
      sentence: schema.srsCard.sentence,
      meaning: schema.srsCard.meaning,
      topic: schema.srsCard.topic,
      reps: schema.srsCard.reps,
    })
    .from(schema.srsCard)
    .where(
      and(eq(schema.srsCard.userId, userId), lte(schema.srsCard.dueOn, day)),
    )
    .orderBy(asc(schema.srsCard.dueOn), asc(schema.srsCard.createdAt))
    .limit(REVIEW_CAP);

  return NextResponse.json({ cards, day });
}

const gradeSchema = z.object({
  cardId: z.string().min(1),
  grade: z.enum(["again", "hard", "good", "easy"]),
});

/** POST — grade one card and reschedule it. */
export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const parsed = gradeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const { cardId, grade } = parsed.data;

  const rows = await db
    .select()
    .from(schema.srsCard)
    .where(and(eq(schema.srsCard.id, cardId), eq(schema.srsCard.userId, userId)))
    .limit(1);

  const card = rows[0];
  if (!card) {
    return NextResponse.json({ error: "Card not found." }, { status: 404 });
  }

  const next = schedule(
    {
      ease: card.ease,
      intervalDays: card.intervalDays,
      reps: card.reps,
      lapses: card.lapses,
    },
    grade,
    today(),
  );

  await db
    .update(schema.srsCard)
    .set({
      ease: next.ease,
      intervalDays: next.intervalDays,
      reps: next.reps,
      lapses: next.lapses,
      dueOn: next.dueOn,
      updatedAt: new Date(),
    })
    .where(eq(schema.srsCard.id, cardId));

  return NextResponse.json({ ok: true, dueOn: next.dueOn, intervalDays: next.intervalDays });
}
