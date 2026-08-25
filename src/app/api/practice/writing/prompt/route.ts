import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { currentUserId } from "@/lib/session";
import { recentPrompts } from "@/lib/queries";
import { generateTask2Prompt } from "@/lib/ai/writing";
import { MissingApiKeyError, MODEL, hasApiKey } from "@/lib/ai/client";
import { LEVELS, TASK2_TYPES } from "@/lib/ai/schemas";
import { id } from "@/lib/utils";

export const maxDuration = 60;

const bodySchema = z.object({
  topic: z.string().min(2).max(48),
  level: z.enum(LEVELS),
  type: z.enum(TASK2_TYPES).optional(),
});

export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  if (!hasApiKey()) {
    return NextResponse.json(
      { error: "Set ANTHROPIC_API_KEY in .env.local to generate prompts.", code: "no_api_key" },
      { status: 503 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const { topic, level, type } = parsed.data;

  try {
    const avoid = await recentPrompts(userId);
    const generated = await generateTask2Prompt({ topic, level, type, avoid });

    const exerciseId = id();
    await db.insert(schema.exercise).values({
      id: exerciseId,
      skill: "writing",
      kind: "task2_prompt",
      level,
      topic,
      payload: generated,
      source: MODEL,
      createdBy: userId,
    });

    return NextResponse.json({ exerciseId, prompt: generated });
  } catch (error) {
    if (error instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: error.message, code: "no_api_key" },
        { status: 503 },
      );
    }
    console.error("writing/prompt", error);
    return NextResponse.json(
      { error: "Couldn't generate a prompt right now. Try again." },
      { status: 502 },
    );
  }
}
