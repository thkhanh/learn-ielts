import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, isNull, or } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { knownPhrases } from "@/lib/queries";
import { generateVocabSet, sanitiseVocabSet } from "@/lib/ai/vocabulary";
import { MissingApiKeyError, MODEL, hasApiKey } from "@/lib/ai/client";
import { LEVELS } from "@/lib/ai/schemas";
import { id } from "@/lib/utils";

export const maxDuration = 60;

const bodySchema = z.object({
  topic: z.string().min(2).max(48),
  level: z.enum(LEVELS),
  count: z.number().int().min(4).max(10).default(6),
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
          "Set ANTHROPIC_API_KEY in .env.local to generate exercises.",
        code: "no_api_key",
      },
      { status: 503 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const { topic, level, count } = parsed.data;

  try {
    const known = await knownPhrases(userId);

    // Sanitising drops items whose gap doesn't actually contain the target
    // phrase, or whose distractors would also be correct. If that leaves too
    // thin a set, one retry is cheaper than showing a two-question drill.
    let set = sanitiseVocabSet(
      await generateVocabSet({ topic, level, count, known }),
    );
    if (set.items.length < Math.min(3, count)) {
      set = sanitiseVocabSet(
        await generateVocabSet({ topic, level, count, known }),
      );
    }

    if (set.items.length === 0) {
      return NextResponse.json(
        {
          error:
            "Every generated item failed its checks. Try again — this is usually transient.",
        },
        { status: 502 },
      );
    }

    const exerciseId = id();
    await db.insert(schema.exercise).values({
      id: exerciseId,
      skill: "vocabulary",
      kind: "collocation_gap",
      level,
      topic,
      payload: set,
      source: MODEL,
      createdBy: userId,
    });

    return NextResponse.json({ exerciseId, set });
  } catch (error) {
    if (error instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: error.message, code: "no_api_key" },
        { status: 503 },
      );
    }
    console.error("vocabulary/generate", error);
    return NextResponse.json(
      { error: "Couldn't generate exercises right now. Try again." },
      { status: 502 },
    );
  }
}

/** Fetch a previously generated set, so a refresh doesn't cost a new call. */
export async function GET(request: Request) {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const url = new URL(request.url);
  const exerciseId = url.searchParams.get("id");
  if (!exerciseId) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(schema.exercise)
    .where(
      and(
        eq(schema.exercise.id, exerciseId),
        // shared/seeded content, or something this user generated
        or(
          isNull(schema.exercise.createdBy),
          eq(schema.exercise.createdBy, userId),
        ),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({ exerciseId: row.id, set: row.payload });
}
