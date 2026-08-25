import type {
  MenuBlock,
  MockTarget,
  PhaseMeta,
  PlanWeek,
  Ritual,
} from "./types";

export const PHASES: PhaseMeta[] = [
  {
    phase: 1,
    title: "Diagnose & build the machine",
    weeks: [1, 4],
    blurb:
      "Learn what the test actually asks for, and set up the three systems you will run for twelve weeks: the error log, the collocation deck, the grammar sheets.",
  },
  {
    phase: 2,
    title: "Build accuracy and speed",
    weeks: [5, 8],
    blurb:
      "Everything moves under a clock. Essays get deeper, reading gets faster, and the accent ladder gets harder.",
  },
  {
    phase: 3,
    title: "Simulate and sharpen",
    weeks: [9, 12],
    blurb:
      "Full mocks in exam conditions, targeted work driven by your own error log, then a taper into test day.",
  },
];

export const WEEKS: PlanWeek[] = [
  {
    week: 1,
    phase: 1,
    slug: "baseline",
    theme: "baseline",
    title: "Find out exactly where you are",
    focus:
      "Take a full diagnostic test on day one, before you have learned a single trick. This is the honest number the whole plan is calibrated against.",
    doThis:
      "Learn to name all 11 question types. Build the three systems you will use for 12 weeks: error log, collocation deck, grammar sheet folder.",
    milestone:
      "Baseline four bands recorded. Error log has its first 20 rows, every one tagged.",
    split: { listening: 25, reading: 25, writing: 25, speaking: 15, language: 10 },
    topic: "Education",
    grammar: "Complex sentences",
    accent: "Standard British",
  },
  {
    week: 2,
    phase: 1,
    slug: "architecture",
    theme: "architecture",
    title: "The four-box essay",
    focus:
      "Task 2 structure, drilled until it is automatic. Three essays this week, all untimed — you are building the shape, not the speed.",
    doThis:
      "Mind-map every essay before writing; never start a paragraph without its topic sentence written first. Listening: Parts 1–2. Reading: skimming and True/False/Not Given. Speaking Part 1.",
    milestone:
      "Three essays with visible plans. You can draw the four-box skeleton from memory.",
    split: { listening: 25, reading: 20, writing: 35, speaking: 10, language: 10 },
    topic: "Environment",
    grammar: "Relative clauses",
    accent: "Standard British",
  },
  {
    week: 3,
    phase: 1,
    slug: "ideas",
    theme: "ideas",
    title: "Never run out of things to say",
    focus:
      "The six-lens wheel. Most Band 6 essays fail on thin ideas, not bad English — this week fixes the supply.",
    doThis:
      "Plan-only drills: 12 prompts, 12 mind maps, no prose. Reading: matching headings at 25 min per passage. Speaking Part 2 template.",
    milestone:
      "Four developed ideas for any unseen prompt, in five minutes, on paper.",
    split: { listening: 25, reading: 20, writing: 30, speaking: 15, language: 10 },
    topic: "Technology",
    grammar: "Conditionals",
    accent: "Australian / New Zealand",
  },
  {
    week: 4,
    phase: 1,
    slug: "consolidate",
    theme: "consolidate",
    title: "Task 1 charts and the first checkpoint",
    focus:
      "Academic Task 1 — the overview sentence, the language of change, and the 20-minute cap. Plus your first essay written against the clock.",
    doThis:
      "Listening: Part 3, two or three speakers overlapping. Reading: full timed passage set.",
    milestone:
      "Mock #1 (Listening + Reading, timed). Compare against Week 1. Expect +0.5 in Reading.",
    split: { listening: 25, reading: 25, writing: 30, speaking: 10, language: 10 },
    topic: "Health",
    grammar: "The passive & data language",
    accent: "Australian / New Zealand",
  },
  {
    week: 5,
    phase: 2,
    slug: "depth",
    theme: "depth",
    title: "Explain, then prove",
    focus:
      "Body-paragraph depth. Your idea is fine; the two sentences after it are what earn Band 7. Drill the explain-and-example chain.",
    doThis:
      "Paragraph isolation blocks: same idea, rewritten three ways. Reading: 22 min per passage.",
    milestone:
      "A 260+ word essay in 40 minutes, with every body paragraph carrying a real example.",
    split: { listening: 25, reading: 20, writing: 35, speaking: 10, language: 10 },
    topic: "Work & careers",
    grammar: "Articles",
    accent: "Irish & Scottish",
  },
  {
    week: 6,
    phase: 2,
    slug: "question-types",
    theme: "question types",
    title: "Five prompts, five different shapes",
    focus:
      "Stop writing the same essay for every prompt. Learn what each of the five Task 2 types actually demands, and what “all parts of the task” means for each.",
    doThis:
      "Listening: Part 4 monologues, no pauses to lean on. Reading: sentence and summary completion. Speaking Part 3.",
    milestone: "Mock #2 (full test). Target: L 7.0 / R 7.0 / W 6.0 / S 6.5.",
    split: { listening: 25, reading: 20, writing: 30, speaking: 15, language: 10 },
    topic: "Crime & law",
    grammar: "Comparatives",
    accent: "Irish & Scottish",
  },
  {
    week: 7,
    phase: 2,
    slug: "flow",
    theme: "flow",
    title: "Coherence without linking-word spam",
    focus:
      "Referencing, substitution, and paragraph progression. Examiners penalise mechanical Firstly / Secondly / Moreover — cohesion should be invisible.",
    doThis:
      "Listening: North American accents and fast connected speech. Reading: down to 20 min per passage.",
    milestone:
      "An essay you self-score at 6.5+ on all four criteria, with reasons you can point to.",
    split: { listening: 30, reading: 20, writing: 30, speaking: 10, language: 10 },
    topic: "Government & society",
    grammar: "Modals & hedging",
    accent: "North American",
  },
  {
    week: 8,
    phase: 2,
    slug: "precision",
    theme: "precision",
    title: "Halfway audit",
    focus:
      "Lexical precision: the right common word beats the wrong rare one, every time. Kill any big word you cannot collocate correctly.",
    doThis:
      "Listening: numbers, spellings, and distractor drills. Speaking: fluency over accuracy.",
    milestone:
      "Mock #3 (full test) + midpoint review. Rebalance the remaining four weeks around whatever is furthest behind.",
    split: { listening: 25, reading: 20, writing: 30, speaking: 15, language: 10 },
    topic: "Globalisation",
    grammar: "Punctuation",
    accent: "North American",
  },
  {
    week: 9,
    phase: 3,
    slug: "simulation",
    theme: "simulation",
    title: "Exam conditions, no exceptions",
    focus:
      "Saturday morning, at the real test's start time, all four skills back to back with no phone and no pausing. Stamina is trainable and this is the training.",
    doThis:
      "Get one essay marked by someone other than you — a tutor, a marking service, or a study partner using the public descriptors.",
    milestone:
      "Mock #4 under full conditions. Target: L 7.5 / R 7.5 / W 6.5 / S 7.0.",
    split: { listening: 25, reading: 25, writing: 30, speaking: 10, language: 10 },
    topic: "Media",
    grammar: "Cohesion devices",
    accent: "Mixed, no warning",
  },
  {
    week: 10,
    phase: 3,
    slug: "targeted",
    theme: "targeted",
    title: "Attack the tallest bar",
    focus:
      "By now your error log has nine weeks of tags. Whatever tag is tallest gets 40% of this week's hours — that is the whole plan for Week 10, and it is different for everyone.",
    doThis:
      "Mixed-accent listening only: no more single-accent comfort.",
    milestone:
      "Mock #5. Your top error tag appears 30% less often than it did in Week 4.",
    split: { listening: 30, reading: 20, writing: 30, speaking: 10, language: 10 },
    topic: "Family & society",
    grammar: "Nominalisation",
    accent: "Mixed, no warning",
  },
  {
    week: 11,
    phase: 3,
    slug: "exam-craft",
    theme: "exam craft",
    title: "Everything that isn't English",
    focus:
      "Timing under pressure, answer transfer, handwriting or typing speed, guessing policy, what to do when you lose your place in Part 4. Points get lost here, not in your vocabulary.",
    doThis:
      "Sit the real test this week or next. Book it now if you have not.",
    milestone:
      "Mock #6 hits every target band. If it does, you are ready — book the earliest date.",
    split: { listening: 25, reading: 25, writing: 25, speaking: 15, language: 10 },
    topic: "Transport & cities",
    grammar: "Tense consistency",
    accent: "Mixed, no warning",
  },
  {
    week: 12,
    phase: 3,
    slug: "taper",
    theme: "taper",
    title: "Peak, don't cram",
    focus:
      "No new material. You review what you already own: the error log, your essay bank, twelve topic maps, twelve grammar sheets, your own speaking recordings.",
    doThis:
      "One light mock early in the week, then nothing heavier than 90 minutes a day. Two days before the test: rest completely.",
    milestone: "Test day. Walk in having already done six of these.",
    split: { listening: 20, reading: 20, writing: 25, speaking: 20, language: 15 },
    topic: "Review",
    grammar: "Review",
    accent: "Mixed, no warning",
  },
];

export const RITUALS: Ritual[] = [
  {
    id: "srs",
    label: "Collocation review",
    minutes: 10,
    description:
      "Spaced repetition on everything due today. Never skip; never let it pile up.",
    href: "/practice/vocabulary",
  },
  {
    id: "dictation",
    label: "Dictation drill",
    minutes: 15,
    description:
      "Two minutes of unfamiliar-accent audio, transcribed word for word, then checked and every miss tagged.",
  },
  {
    id: "speaking",
    label: "Speak out loud",
    minutes: 10,
    description: "Two questions, recorded, no script. Listen back once.",
  },
];

export const MENU: MenuBlock[] = [
  {
    id: "essay-timed",
    label: "Full essay, timed",
    skill: "writing",
    minutes: 60,
    description:
      "Task 2 under the exam clock, then marked against the four public criteria.",
    href: "/practice/writing",
  },
  {
    id: "essay-plan",
    label: "Plan-only drill",
    skill: "writing",
    minutes: 25,
    description:
      "Three prompts, three mind maps, no prose. Trains idea generation in isolation.",
  },
  {
    id: "paragraph",
    label: "Paragraph isolation",
    skill: "writing",
    minutes: 20,
    description:
      "One body paragraph, rewritten three times, each version deeper than the last.",
  },
  {
    id: "task1",
    label: "Task 1 chart",
    skill: "writing",
    minutes: 25,
    description: "20 minutes writing, 5 checking. The overview sentence is not optional.",
  },
  {
    id: "reading-timed",
    label: "Passage, timed + review",
    skill: "reading",
    minutes: 40,
    description:
      "One passage at exam pace, then find the exact line that gave each answer.",
  },
  {
    id: "reading-drill",
    label: "Question-type drill",
    skill: "reading",
    minutes: 25,
    description: "Twelve questions of one type only, back to back.",
  },
  {
    id: "listening-section",
    label: "Section + review",
    skill: "listening",
    minutes: 32,
    description:
      "One IELTS listening section, then replay every miss until you hear the word.",
  },
  {
    id: "accent",
    label: "Accent immersion",
    skill: "listening",
    minutes: 25,
    description:
      "Podcast in this week's accent, plus five minutes shadowing the speaker aloud.",
  },
  {
    id: "cue-card",
    label: "Cue-card cycle",
    skill: "speaking",
    minutes: 20,
    description:
      "Part 2: one minute prep, two minutes recorded, then mark every hesitation.",
  },
  {
    id: "part3",
    label: "Part 3 discussion",
    skill: "speaking",
    minutes: 20,
    description: "Six abstract questions, 45-second answers, no notes.",
  },
  {
    id: "grammar-sheet",
    label: "Grammar sheet build",
    skill: "language",
    minutes: 25,
    description:
      "Draw this week's structure on one page: colour-coded sentence trees, five examples.",
  },
  {
    id: "vocab-session",
    label: "Collocation session",
    skill: "language",
    minutes: 30,
    description:
      "Generated gap-fill and matching drills on this week's topic, feeding new cards into your deck.",
    href: "/practice/vocabulary",
  },
];

export const MOCK_SCHEDULE: MockTarget[] = [
  {
    week: 1,
    label: "Diagnostic",
    conditions: "Full test, relaxed timing. Honesty over score.",
    listening: null,
    reading: null,
    writing: null,
    speaking: null,
  },
  {
    week: 4,
    label: "Mock #1",
    conditions: "Listening + Reading only, timed",
    listening: 6.5,
    reading: 6.5,
    writing: null,
    speaking: null,
  },
  {
    week: 6,
    label: "Mock #2",
    conditions: "Full test, one sitting",
    listening: 7,
    reading: 7,
    writing: 6,
    speaking: 6.5,
  },
  {
    week: 8,
    label: "Mock #3",
    conditions: "Full test + midpoint audit",
    listening: 7,
    reading: 7.5,
    writing: 6.5,
    speaking: 6.5,
  },
  {
    week: 9,
    label: "Mock #4",
    conditions: "Exam conditions, real start time",
    listening: 7.5,
    reading: 7.5,
    writing: 6.5,
    speaking: 7,
  },
  {
    week: 10,
    label: "Mock #5",
    conditions: "Exam conditions",
    listening: 7.5,
    reading: 8,
    writing: 7,
    speaking: 7,
  },
  {
    week: 11,
    label: "Mock #6",
    conditions: "Exam conditions — the readiness check",
    listening: 7.5,
    reading: 8,
    writing: 7,
    speaking: 7,
  },
];

/** The six lenses used for both essay planning and vocabulary branches. */
export const LENSES = [
  { key: "economic", label: "Economic", question: "Who pays, who profits, what does it cost the state?" },
  { key: "social", label: "Social", question: "Who is included, who is left out, what changes between generations?" },
  { key: "environment", label: "Environment", question: "What resource is consumed, what is emitted, what is sustainable?" },
  { key: "health", label: "Health", question: "Physical and mental, individual and public." },
  { key: "education", label: "Education", question: "What skills are needed, who gets trained, what is lost?" },
  { key: "ethics", label: "Ethics / Tech", question: "Is it fair? Is it private? What does automation do to it?" },
] as const;

export const TOPICS = WEEKS.map((w) => w.topic).filter(
  (t, i, a) => t !== "Review" && a.indexOf(t) === i,
);

export function weekBySlug(slug: string): PlanWeek | undefined {
  return WEEKS.find((w) => w.slug === slug);
}

export function weekByNumber(n: number): PlanWeek | undefined {
  return WEEKS.find((w) => w.week === n);
}
