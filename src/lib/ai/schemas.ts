import { z } from "zod";

export const LEVELS = ["a2", "b1", "b2", "c1"] as const;
export type Level = (typeof LEVELS)[number];

export const LEVEL_LABEL: Record<Level, string> = {
  a2: "A2 — elementary",
  b1: "B1 — intermediate",
  b2: "B2 — upper intermediate",
  c1: "C1 — advanced",
};

/** Roughly the band each level is working toward, used in prompts. */
export const LEVEL_TARGET_BAND: Record<Level, string> = {
  a2: "4.0–5.0",
  b1: "5.0–6.0",
  b2: "6.0–7.0",
  c1: "7.0–8.0",
};

/* ------------------------------------------------------------------ *
 * Vocabulary — a set of collocation gap-fill items on one topic.
 * ------------------------------------------------------------------ */

export const vocabItemSchema = z.object({
  phrase: z
    .string()
    .min(2)
    .max(60)
    .describe("The target collocation, lower case, e.g. 'curb emissions'"),
  meaning: z
    .string()
    .min(5)
    .max(180)
    .describe("A one-line gloss in plain English"),
  sentence: z
    .string()
    .min(20)
    .max(320)
    .describe(
      "A full IELTS-register sentence containing the phrase exactly as written in `phrase`",
    ),
  gapped: z
    .string()
    .min(20)
    .max(320)
    .describe(
      "The same sentence with the phrase replaced by '_____' (five underscores)",
    ),
  distractors: z
    .array(z.string().min(2).max(60))
    .length(3)
    .describe(
      "Three plausible but wrong collocations of the same shape. Never synonyms that would also be correct.",
    ),
  lens: z
    .enum(["economic", "social", "environment", "health", "education", "ethics"])
    .describe("Which of the six planning lenses this phrase belongs under"),
});

/**
 * What we demand of a *freshly generated* set. Deliberately strict — if the
 * model can't produce four usable items, we'd rather retry than ship a
 * two-question drill.
 */
export const vocabSetSchema = z.object({
  topic: z.string().min(2).max(48),
  items: z.array(vocabItemSchema).min(4).max(10),
});

/**
 * What we accept when reading a set back out of the database. Looser on
 * count only: `sanitiseVocabSet` drops items that fail their invariants, so a
 * stored set can legitimately hold fewer than the generation minimum, and it
 * must still be replayable and reviewable.
 */
export const storedVocabSetSchema = z.object({
  topic: z.string().min(2).max(48),
  items: z.array(vocabItemSchema).min(1).max(10),
});

export type VocabItem = z.infer<typeof vocabItemSchema>;
export type VocabSet = z.infer<typeof vocabSetSchema>;

export const vocabSetJsonSchema = {
  type: "object",
  properties: {
    topic: { type: "string" },
    items: {
      type: "array",
      minItems: 4,
      maxItems: 10,
      items: {
        type: "object",
        properties: {
          phrase: {
            type: "string",
            description: "The target collocation, lower case",
          },
          meaning: { type: "string", description: "One-line plain-English gloss" },
          sentence: {
            type: "string",
            description:
              "A full IELTS-register sentence containing the phrase verbatim",
          },
          gapped: {
            type: "string",
            description:
              "The same sentence with the phrase replaced by _____ (five underscores)",
          },
          distractors: {
            type: "array",
            minItems: 3,
            maxItems: 3,
            items: { type: "string" },
            description:
              "Three wrong collocations of the same shape; none may also be correct",
          },
          lens: {
            type: "string",
            enum: [
              "economic",
              "social",
              "environment",
              "health",
              "education",
              "ethics",
            ],
          },
        },
        required: [
          "phrase",
          "meaning",
          "sentence",
          "gapped",
          "distractors",
          "lens",
        ],
      },
    },
  },
  required: ["topic", "items"],
} as const;

/* ------------------------------------------------------------------ *
 * Writing Task 2 — a prompt, and a marked essay.
 * ------------------------------------------------------------------ */

export const TASK2_TYPES = [
  "opinion",
  "discussion",
  "problem_solution",
  "advantage_disadvantage",
  "two_part",
] as const;

export type Task2Type = (typeof TASK2_TYPES)[number];

export const TASK2_TYPE_LABEL: Record<Task2Type, string> = {
  opinion: "Opinion (agree / disagree)",
  discussion: "Discussion (both views + your opinion)",
  problem_solution: "Problem & solution",
  advantage_disadvantage: "Advantages & disadvantages",
  two_part: "Two-part question",
};

export const task2PromptSchema = z.object({
  statement: z.string().min(40).max(600),
  question: z.string().min(10).max(300),
  type: z.enum(TASK2_TYPES),
  topic: z.string().min(2).max(48),
  /** what "addresses all parts of the task" means for this exact prompt */
  parts: z.array(z.string().min(5).max(200)).min(1).max(4),
});

export type Task2Prompt = z.infer<typeof task2PromptSchema>;

export const task2PromptJsonSchema = {
  type: "object",
  properties: {
    statement: {
      type: "string",
      description: "The situation statement, exactly as IELTS would word it",
    },
    question: {
      type: "string",
      description: "The instruction line, e.g. 'To what extent do you agree?'",
    },
    type: { type: "string", enum: [...TASK2_TYPES] },
    topic: { type: "string" },
    parts: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: { type: "string" },
      description:
        "Each thing the response must cover to count as addressing all parts of the task",
    },
  },
  required: ["statement", "question", "type", "topic", "parts"],
} as const;

const BAND = z
  .number()
  .min(0)
  .max(9)
  .refine((n) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9, {
    message: "bands are awarded in whole or half bands",
  });

export const criterionSchema = z.object({
  band: BAND,
  /** the descriptor phrase the essay actually matched */
  evidence: z.string().min(10).max(500),
  /** the single change that would move this criterion up half a band */
  nextStep: z.string().min(10).max(400),
});

export const essayFeedbackSchema = z.object({
  taskResponse: criterionSchema,
  coherence: criterionSchema,
  lexical: criterionSchema,
  grammar: criterionSchema,
  overall: BAND,
  summary: z.string().min(20).max(700),
  /** concrete line edits, quoting the learner's own words */
  corrections: z
    .array(
      z.object({
        original: z.string().min(3).max(300),
        suggestion: z.string().min(3).max(300),
        why: z.string().min(5).max(240),
        cause: z.enum([
          "grammar",
          "vocab",
          "paraphrase",
          "spelling",
          "instruction",
          "careless",
        ]),
      }),
    )
    .max(8),
  /** did it actually answer everything the prompt asked? */
  partsAddressed: z.array(
    z.object({ part: z.string().min(3).max(200), addressed: z.boolean() }),
  ),
});

export type EssayFeedback = z.infer<typeof essayFeedbackSchema>;

const criterionJsonSchema = {
  type: "object",
  properties: {
    band: {
      type: "number",
      description: "Whole or half band from 0 to 9",
    },
    evidence: {
      type: "string",
      description:
        "Which descriptor this essay matched and the wording in the essay that shows it",
    },
    nextStep: {
      type: "string",
      description: "The one change that would move this criterion up half a band",
    },
  },
  required: ["band", "evidence", "nextStep"],
} as const;

export const essayFeedbackJsonSchema = {
  type: "object",
  properties: {
    taskResponse: criterionJsonSchema,
    coherence: criterionJsonSchema,
    lexical: criterionJsonSchema,
    grammar: criterionJsonSchema,
    overall: {
      type: "number",
      description:
        "The mean of the four criteria, rounded to the nearest half band",
    },
    summary: {
      type: "string",
      description: "Two or three sentences addressed to the writer",
    },
    corrections: {
      type: "array",
      maxItems: 8,
      items: {
        type: "object",
        properties: {
          original: {
            type: "string",
            description: "The learner's exact words, quoted verbatim",
          },
          suggestion: { type: "string" },
          why: { type: "string" },
          cause: {
            type: "string",
            enum: [
              "grammar",
              "vocab",
              "paraphrase",
              "spelling",
              "instruction",
              "careless",
            ],
          },
        },
        required: ["original", "suggestion", "why", "cause"],
      },
    },
    partsAddressed: {
      type: "array",
      items: {
        type: "object",
        properties: {
          part: { type: "string" },
          addressed: { type: "boolean" },
        },
        required: ["part", "addressed"],
      },
    },
  },
  required: [
    "taskResponse",
    "coherence",
    "lexical",
    "grammar",
    "overall",
    "summary",
    "corrections",
    "partsAddressed",
  ],
} as const;
