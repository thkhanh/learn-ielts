import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

export const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5";

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      "ANTHROPIC_API_KEY is not set. Add it to .env.local to enable generated exercises and essay marking.",
    );
    this.name = "MissingApiKeyError";
  }
}

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) throw new MissingApiKeyError();
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

/**
 * Ask the model for one structured object.
 *
 * Structure is enforced by forcing a single tool call whose input schema is
 * the JSON Schema we hand it, then re-validating with zod on the way out —
 * the model can still produce a well-formed-but-wrong object, and zod is
 * what stops that reaching the database.
 */
export async function generateObject<T extends z.ZodType>({
  schema,
  jsonSchema,
  toolName,
  toolDescription,
  system,
  prompt,
  maxTokens = 2048,
  temperature = 1,
}: {
  schema: T;
  jsonSchema: Record<string, unknown>;
  toolName: string;
  toolDescription: string;
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<z.infer<T>> {
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    temperature,
    system,
    tools: [
      {
        name: toolName,
        description: toolDescription,
        input_schema: jsonSchema as Anthropic.Tool.InputSchema,
      },
    ],
    tool_choice: { type: "tool", name: toolName },
    messages: [{ role: "user", content: prompt }],
  });

  const block = response.content.find((c) => c.type === "tool_use");
  if (!block || block.type !== "tool_use") {
    throw new Error("The model did not return structured output.");
  }

  const parsed = schema.safeParse(block.input);
  if (!parsed.success) {
    throw new Error(
      `Generated content failed validation: ${parsed.error.issues
        .map((i) => `${i.path.join(".")} ${i.message}`)
        .join("; ")}`,
    );
  }
  return parsed.data;
}
