import { generateObject } from "./client";
import { descriptorsAsText } from "./descriptors";
import {
  essayFeedbackJsonSchema,
  essayFeedbackSchema,
  task2PromptJsonSchema,
  task2PromptSchema,
  TASK2_TYPE_LABEL,
  type EssayFeedback,
  type Level,
  type Task2Prompt,
  type Task2Type,
} from "./schemas";
import { countWords, roundBand } from "@/lib/utils";

/* ---------------------------- prompt generation --------------------------- */

const PROMPT_SYSTEM = `You write IELTS Academic Writing Task 2 questions.

Rules:
- Word the question the way Cambridge does: a situation statement in one or two sentences, then a separate instruction line.
- Keep the topic general enough that a well-read non-specialist can argue both sides without technical knowledge.
- Do not reuse the tired stock prompts (television, mobile phones in class, space exploration budgets). Prefer current, concrete framings.
- The "parts" array is the marking key for Task Response: list every distinct thing the answer must do. A discussion prompt has three parts (view A, view B, own opinion); an opinion prompt has one (a clear position, supported).
- Never include instructions about word count or timing; those are fixed and live outside the prompt.`;

export async function generateTask2Prompt(opts: {
  topic: string;
  type?: Task2Type;
  level: Level;
  avoid?: string[];
}): Promise<Task2Prompt> {
  const prompt = [
    `Topic area: ${opts.topic}`,
    opts.type
      ? `Question type: ${TASK2_TYPE_LABEL[opts.type]}. The instruction line must unambiguously be this type.`
      : "Choose whichever of the five Task 2 types suits the topic best.",
    `Learner level: ${opts.level.toUpperCase()}.`,
    opts.avoid?.length
      ? `Avoid repeating the angle of these recent prompts:\n${opts.avoid.map((a) => `- ${a}`).join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return generateObject({
    schema: task2PromptSchema,
    jsonSchema: task2PromptJsonSchema as unknown as Record<string, unknown>,
    toolName: "emit_task2_prompt",
    toolDescription: "Return one IELTS Academic Writing Task 2 question.",
    system: PROMPT_SYSTEM,
    prompt,
    maxTokens: 1024,
  });
}

/* -------------------------------- marking -------------------------------- */

const MARKER_SYSTEM = `You are a trained IELTS Writing examiner marking Task 2 against the public band descriptors.

${descriptorsAsText()}

How to mark:
- Award each criterion independently. Do not let a strong criterion pull up a weak one.
- Quote the descriptor language you matched in the "evidence" field, and point at the actual text that shows it.
- Be accurate, not kind. Inflated marking is the single most damaging thing you can do to a candidate — they will walk into the real test expecting a band they have not earned. Most confident, fluent-sounding B2 writing is a 6.0 or 6.5, not a 7.
- Band 7 grammar requires FREQUENT ERROR-FREE SENTENCES. Count them. If most sentences carry an error, grammar is 6 or below however ambitious the structures are.
- Band 7 task response requires a clear position held THROUGHOUT. A position that appears in the introduction and drifts afterwards is a 6.
- Under 250 words is an automatic penalty on Task Response; say so explicitly and cap that criterion at 5.
- Memorised template language ("In this contemporary era, it is an undeniable fact that...") must be discounted, not rewarded. Say when you have discounted it.
- "corrections" must quote the candidate's own words verbatim in "original", so the app can locate them in the text. Never paraphrase what they wrote.
- "overall" is the mean of the four criteria rounded to the nearest half band.`;

export async function markEssay(opts: {
  prompt: string;
  parts: string[];
  essay: string;
  level: Level;
}): Promise<EssayFeedback> {
  const words = countWords(opts.essay);

  const prompt = [
    "TASK 2 QUESTION",
    opts.prompt,
    "",
    "WHAT COUNTS AS ADDRESSING ALL PARTS OF THE TASK",
    opts.parts.map((p, i) => `${i + 1}. ${p}`).join("\n"),
    "",
    `CANDIDATE RESPONSE (${words} words)`,
    opts.essay,
    "",
    words < 250
      ? "Note: this response is under the 250-word minimum. Apply the under-length penalty."
      : "",
    "Mark this response now.",
  ]
    .filter(Boolean)
    .join("\n");

  const feedback = await generateObject({
    schema: essayFeedbackSchema,
    jsonSchema: essayFeedbackJsonSchema as unknown as Record<string, unknown>,
    toolName: "emit_marking",
    toolDescription:
      "Return the completed band marking and feedback for this essay.",
    system: MARKER_SYSTEM,
    prompt,
    maxTokens: 4000,
    temperature: 0.2,
  });

  // Recompute overall ourselves: the model is marking, not doing arithmetic.
  const overall = roundBand(
    (feedback.taskResponse.band +
      feedback.coherence.band +
      feedback.lexical.band +
      feedback.grammar.band) /
      4,
  );

  return { ...feedback, overall };
}
