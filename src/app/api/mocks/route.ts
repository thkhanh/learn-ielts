import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { id, overallBand } from "@/lib/utils";

const band = z.number().min(0).max(9).nullable();

const bodySchema = z.object({
  label: z.string().min(1).max(80),
  takenOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  planWeek: z.number().int().min(1).max(12).nullable(),
  listening: band,
  reading: band,
  writing: band,
  speaking: band,
  note: z.string().max(2000).nullable(),
});

export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the values and try again." },
      { status: 400 },
    );
  }
  const v = parsed.data;

  await db.insert(schema.mockResult).values({
    id: id(),
    userId,
    label: v.label,
    takenOn: v.takenOn,
    planWeek: v.planWeek,
    listening: v.listening,
    reading: v.reading,
    writing: v.writing,
    speaking: v.speaking,
    overall: overallBand([v.listening, v.reading, v.writing, v.speaking]),
    note: v.note,
  });

  return NextResponse.json({ ok: true });
}
