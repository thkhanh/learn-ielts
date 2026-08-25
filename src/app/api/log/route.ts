import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { id } from "@/lib/utils";

const bodySchema = z.object({
  on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  minutes: z.number().int().min(0).max(1440).optional(),
  rituals: z.record(z.string(), z.boolean()).optional(),
  note: z.string().max(2000).optional(),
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
  const { on, minutes, rituals, note } = parsed.data;

  const existing = await db
    .select()
    .from(schema.dailyLog)
    .where(and(eq(schema.dailyLog.userId, userId), eq(schema.dailyLog.on, on)))
    .limit(1);

  const current = existing[0];
  const mergedRituals = {
    ...((current?.rituals as Record<string, boolean>) ?? {}),
    ...(rituals ?? {}),
  };

  if (current) {
    await db
      .update(schema.dailyLog)
      .set({
        rituals: mergedRituals,
        minutes: (current.minutes ?? 0) + (minutes ?? 0),
        note: note ?? current.note,
      })
      .where(eq(schema.dailyLog.id, current.id));
  } else {
    await db.insert(schema.dailyLog).values({
      id: id(),
      userId,
      on,
      minutes: minutes ?? 0,
      rituals: mergedRituals,
      note,
    });
  }

  return NextResponse.json({ ok: true, rituals: mergedRituals });
}
