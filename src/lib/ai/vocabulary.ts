import { generateObject } from "./client";
import {
  LEVEL_LABEL,
  LEVEL_TARGET_BAND,
  vocabSetJsonSchema,
  vocabSetSchema,
  type Level,
  type VocabSet,
} from "./schemas";

const SYSTEM = `You write IELTS vocabulary exercises for a specific learner.

Non-negotiable rules:
- Teach COLLOCATIONS, never isolated words. "curb emissions" and "a sedentary lifestyle" are collocations; "mitigate" and "ubiquitous" are not.
- Every phrase must be one a Band 7 candidate would plausibly use in Writing Task 2 or Speaking Part 3 on the given topic. No literary or archaic register.
- The example sentence must contain the phrase EXACTLY as written in the phrase field — same words, same order, same inflection.
- The gapped sentence must be the example sentence with that phrase replaced by exactly five underscores (_____), and nothing else changed.
- Distractors must be wrong. A distractor that would also be acceptable in the gap is a defect. Prefer near-miss collocations that break a real collocation rule (wrong verb for the noun, wrong preposition, wrong register).
- Vary the six planning lenses across the set rather than putting everything under one.
- Never use the same phrase twice in one set, and avoid any phrase in the "already known" list.`;

export interface VocabRequest {
  topic: string;
  level: Level;
  count: number;
  /** phrases the learner already has cards for; do not repeat them */
  known?: string[];
}

export async function generateVocabSet(req: VocabRequest): Promise<VocabSet> {
  const known = (req.known ?? []).slice(0, 120);

  const prompt = [
    `Topic: ${req.topic}`,
    `Learner level: ${LEVEL_LABEL[req.level]} (working toward Band ${LEVEL_TARGET_BAND[req.level]})`,
    `Produce exactly ${req.count} items.`,
    known.length
      ? `Already known — do not use any of these, or a trivial variant:\n${known.map((k) => `- ${k}`).join("\n")}`
      : "The learner has no cards yet, so start with the highest-frequency collocations for this topic.",
    "",
    "Pitch the difficulty at the learner's level: at B1 favour two-word verb+noun pairs; at B2 and C1 include noun phrases and adjective+noun pairs a Band 7–8 answer would use.",
  ].join("\n");

  return generateObject({
    schema: vocabSetSchema,
    jsonSchema: vocabSetJsonSchema as unknown as Record<string, unknown>,
    toolName: "emit_vocabulary_set",
    toolDescription:
      "Return the finished set of IELTS collocation exercises for this topic.",
    system: SYSTEM,
    prompt,
    maxTokens: 3000,
  });
}

/**
 * Post-generation sanity checks the model can't be trusted to enforce.
 * Anything that fails is dropped rather than shown — a broken gap-fill
 * teaches the wrong answer.
 */
export function sanitiseVocabSet(set: VocabSet): VocabSet {
  const seen = new Set<string>();
  const items = set.items.filter((item) => {
    const phrase = item.phrase.trim().toLowerCase();
    if (seen.has(phrase)) return false;
    if (!item.sentence.toLowerCase().includes(phrase)) return false;
    if (!item.gapped.includes("_____")) return false;
    const bad = item.distractors.some(
      (d) => d.trim().toLowerCase() === phrase,
    );
    if (bad) return false;
    seen.add(phrase);
    return true;
  });
  return { ...set, items };
}
