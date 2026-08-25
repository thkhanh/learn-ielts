export const SKILLS = [
  "listening",
  "reading",
  "writing",
  "speaking",
  "language",
] as const;

export type Skill = (typeof SKILLS)[number];

export const SKILL_META: Record<
  Skill,
  { label: string; short: string; cssVar: string }
> = {
  listening: { label: "Listening", short: "Listen", cssVar: "var(--listen)" },
  reading: { label: "Reading", short: "Read", cssVar: "var(--read)" },
  writing: { label: "Writing", short: "Write", cssVar: "var(--write)" },
  speaking: { label: "Speaking", short: "Speak", cssVar: "var(--speak)" },
  language: { label: "Language lab", short: "Lab", cssVar: "var(--lang)" },
};

export type Phase = 1 | 2 | 3;

export interface PlanWeek {
  week: number;
  phase: Phase;
  slug: string;
  title: string;
  /** one-word handle shown in the week card's eyebrow */
  theme: string;
  focus: string;
  doThis: string;
  milestone: string;
  /** minutes split as percentages; must total 100 */
  split: Record<Skill, number>;
  topic: string;
  grammar: string;
  /** listening accent focus for the fortnight */
  accent: string;
}

export interface PhaseMeta {
  phase: Phase;
  title: string;
  weeks: [number, number];
  blurb: string;
}

export interface MenuBlock {
  id: string;
  label: string;
  skill: Skill;
  minutes: number;
  description: string;
  /** route of the practice module that implements this block, if built */
  href?: string;
}

export interface Ritual {
  id: "srs" | "dictation" | "speaking";
  label: string;
  minutes: number;
  description: string;
  href?: string;
}

export interface MockTarget {
  week: number;
  label: string;
  conditions: string;
  listening: number | null;
  reading: number | null;
  writing: number | null;
  speaking: number | null;
}
