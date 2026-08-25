import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ *
 * Auth tables — shape required by better-auth's drizzle adapter.
 * Do not rename columns; better-auth maps onto them by name.
 * ------------------------------------------------------------------ */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}).enableRLS();

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
).enableRLS();

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    /** since better-auth 1.7 an account identity is scoped by issuer */
    issuer: text("issuer").notNull(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
).enableRLS();

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}).enableRLS();

/* ------------------------------------------------------------------ *
 * Learner profile
 * ------------------------------------------------------------------ */

export const profile = pgTable("profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  /** "academic" | "general" */
  testType: varchar("test_type", { length: 16 }).notNull().default("academic"),
  /** CEFR-ish self-assessment: a2 | b1 | b2 | c1 */
  level: varchar("level", { length: 8 }).notNull().default("b2"),
  targetBand: real("target_band").notNull().default(7.5),
  /** Monday of week 1. Everything in the plan is derived from this. */
  planStart: date("plan_start"),
  testDate: date("test_date"),
  dailyMinutes: integer("daily_minutes").notNull().default(150),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}).enableRLS();

/* ------------------------------------------------------------------ *
 * Exercises — generated once, then reusable and reviewable.
 * `payload` holds a skill-specific, zod-validated body.
 * ------------------------------------------------------------------ */

export const exercise = pgTable(
  "exercise",
  {
    id: text("id").primaryKey(),
    /** vocabulary | reading | grammar | writing | speaking | listening */
    skill: varchar("skill", { length: 16 }).notNull(),
    /** e.g. collocation_gap, task2_prompt — namespaced within a skill */
    kind: varchar("kind", { length: 40 }).notNull(),
    level: varchar("level", { length: 8 }).notNull(),
    topic: varchar("topic", { length: 48 }).notNull(),
    payload: jsonb("payload").notNull(),
    /** model id, or "seed" for hand-authored content */
    source: varchar("source", { length: 48 }).notNull().default("seed"),
    /** null for shared//seeded content, set for user-specific generations */
    createdBy: text("created_by").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("exercise_lookup_idx").on(t.skill, t.kind, t.level, t.topic),
    index("exercise_creator_idx").on(t.createdBy),
  ],
).enableRLS();

export const attempt = pgTable(
  "attempt",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id")
      .notNull()
      .references(() => exercise.id, { onDelete: "cascade" }),
    skill: varchar("skill", { length: 16 }).notNull(),
    response: jsonb("response").notNull(),
    score: integer("score").notNull().default(0),
    maxScore: integer("max_score").notNull().default(0),
    durationMs: integer("duration_ms").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("attempt_user_time_idx").on(t.userId, t.createdAt)],
).enableRLS();

/* ------------------------------------------------------------------ *
 * Error log — the heart of the review ritual. Every mistake gets
 * exactly one cause tag; the tallest bar becomes next week's syllabus.
 * ------------------------------------------------------------------ */

export const CAUSE_TAGS = [
  "paraphrase",
  "vocab",
  "misheard",
  "time",
  "distractor",
  "spelling",
  "instruction",
  "careless",
  "grammar",
] as const;

export type CauseTag = (typeof CAUSE_TAGS)[number];

export const errorLog = pgTable(
  "error_log",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    attemptId: text("attempt_id").references(() => attempt.id, {
      onDelete: "cascade",
    }),
    skill: varchar("skill", { length: 16 }).notNull(),
    questionRef: text("question_ref"),
    given: text("given"),
    correct: text("correct"),
    cause: varchar("cause", { length: 16 }).notNull(),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("error_log_user_time_idx").on(t.userId, t.createdAt)],
).enableRLS();

/* ------------------------------------------------------------------ *
 * Spaced repetition — one card per collocation, SM-2 lite.
 * ------------------------------------------------------------------ */

export const srsCard = pgTable(
  "srs_card",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** the target collocation, e.g. "curb emissions" */
    phrase: text("phrase").notNull(),
    /** a full sentence with the phrase in it, used as the prompt */
    sentence: text("sentence").notNull(),
    meaning: text("meaning").notNull(),
    topic: varchar("topic", { length: 48 }).notNull(),
    /** SM-2 state */
    ease: real("ease").notNull().default(2.5),
    intervalDays: integer("interval_days").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    dueOn: date("due_on").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("srs_due_idx").on(t.userId, t.dueOn),
    uniqueIndex("srs_user_phrase_idx").on(t.userId, t.phrase),
  ],
).enableRLS();

/* ------------------------------------------------------------------ *
 * Writing — essays and their per-criterion marking.
 * ------------------------------------------------------------------ */

export const essay = pgTable(
  "essay",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id").references(() => exercise.id, {
      onDelete: "set null",
    }),
    /** task2 | task1 */
    task: varchar("task", { length: 8 }).notNull().default("task2"),
    prompt: text("prompt").notNull(),
    body: text("body").notNull(),
    wordCount: integer("word_count").notNull(),
    durationMs: integer("duration_ms").notNull().default(0),
    /** four public band descriptor criteria, 0–9 in half bands */
    bandTaskResponse: real("band_task_response"),
    bandCoherence: real("band_coherence"),
    bandLexical: real("band_lexical"),
    bandGrammar: real("band_grammar"),
    bandOverall: real("band_overall"),
    /** structured marker output: per-criterion evidence + fixes */
    feedback: jsonb("feedback"),
    gradedAt: timestamp("graded_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("essay_user_time_idx").on(t.userId, t.createdAt)],
).enableRLS();

/* ------------------------------------------------------------------ *
 * Daily activity — powers the streak and the "did you pay the
 * non-negotiables today" check on the dashboard.
 * ------------------------------------------------------------------ */

export const dailyLog = pgTable(
  "daily_log",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    on: date("on").notNull(),
    minutes: integer("minutes").notNull().default(0),
    /** which non-negotiables were paid: { srs, dictation, speaking } */
    rituals: jsonb("rituals").notNull().default({}),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("daily_log_user_day_idx").on(t.userId, t.on)],
).enableRLS();

/* ------------------------------------------------------------------ *
 * Mock tests — the milestone table from the study plan, made real.
 * ------------------------------------------------------------------ */

export const mockResult = pgTable(
  "mock_result",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    takenOn: date("taken_on").notNull(),
    planWeek: integer("plan_week"),
    listening: real("listening"),
    reading: real("reading"),
    writing: real("writing"),
    speaking: real("speaking"),
    overall: real("overall"),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("mock_user_time_idx").on(t.userId, t.takenOn)],
).enableRLS();
