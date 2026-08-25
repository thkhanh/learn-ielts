"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Tag } from "@/components/ui";
import { BandReport } from "@/components/writing/band-report";
import type {
  EssayFeedback,
  Level,
  Task2Prompt,
  Task2Type,
} from "@/lib/ai/schemas";
import { TASK2_TYPE_LABEL, TASK2_TYPES } from "@/lib/ai/schemas";
import { countWords, cn } from "@/lib/utils";

const LIMIT_SECONDS = 40 * 60;
const MIN_WORDS = 250;
const TARGET_WORDS = 280;

/** The four-box skeleton with its word and minute budgets. */
const SKELETON = [
  { box: "Box 1 — Introduction", title: "Paraphrase, position, preview", words: 45, minutes: 4 },
  { box: "Box 2 — Body one", title: "Your strongest reason", words: 100, minutes: 13 },
  { box: "Box 3 — Body two", title: "Your second reason", words: 100, minutes: 13 },
  { box: "Box 4 — Conclusion", title: "Restate, then widen", words: 40, minutes: 4 },
];

type Phase = "setup" | "writing" | "marking" | "marked";

function mmss(total: number) {
  const m = Math.floor(Math.abs(total) / 60);
  const s = Math.abs(total) % 60;
  return `${total < 0 ? "-" : ""}${m}:${String(s).padStart(2, "0")}`;
}

export function WritingWorkspace({
  topic,
  level,
}: {
  topic: string;
  level: Level;
}) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [type, setType] = useState<Task2Type | "">("");
  const [prompt, setPrompt] = useState<Task2Prompt | null>(null);
  const [exerciseId, setExerciseId] = useState<string | null>(null);
  const [essay, setEssay] = useState("");
  const [feedback, setFeedback] = useState<EssayFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(LIMIT_SECONDS);
  const [timerOn, setTimerOn] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!timerOn) return;
    const t = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [timerOn]);

  const words = countWords(essay);

  const getPrompt = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/practice/writing/prompt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, level, type: type || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't get a prompt.");
      setPrompt(data.prompt);
      setExerciseId(data.exerciseId);
      setPhase("writing");
      setRemaining(LIMIT_SECONDS);
      setTimerOn(true);
      startedAt.current = Date.now();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }, [topic, level, type]);

  async function submit() {
    if (!prompt) return;
    setTimerOn(false);
    setPhase("marking");
    setError(null);
    try {
      const res = await fetch("/api/practice/writing/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          exerciseId,
          prompt: `${prompt.statement}\n\n${prompt.question}`,
          parts: prompt.parts,
          essay,
          level,
          durationMs: Date.now() - startedAt.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Marking failed.");
      setFeedback(data.feedback);
      setPhase("marked");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Marking failed.");
      setPhase("writing");
      setTimerOn(false);
    }
  }

  /* ------------------------------- setup ------------------------------ */

  if (phase === "setup") {
    return (
      <div>
        <Card skill="writing" className="mb-6">
          <h3 className="mb-2 text-[1.15rem]">A fresh Task 2 prompt</h3>
          <p className="mb-5 text-[0.94rem] text-ink-2">
            Forty minutes on the clock, 250 words minimum, then marked against
            the four public band descriptors with a specific next step for each.
            The topic follows your current plan week.
          </p>

          <fieldset className="mb-5 border-0 p-0">
            <legend className="eyebrow mb-2">Question type</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setType("")}
                className={cn(
                  "border px-3 py-1.5 font-mono text-[0.68rem] font-semibold tracking-[0.08em] uppercase transition-colors",
                  type === ""
                    ? "border-ink bg-ink text-paper"
                    : "border-rule-2 bg-card text-ink-2 hover:border-ink hover:text-ink",
                )}
              >
                Surprise me
              </button>
              {TASK2_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    "border px-3 py-1.5 font-mono text-[0.68rem] font-semibold tracking-[0.08em] uppercase transition-colors",
                    type === t
                      ? "border-ink bg-ink text-paper"
                      : "border-rule-2 bg-card text-ink-2 hover:border-ink hover:text-ink",
                  )}
                >
                  {TASK2_TYPE_LABEL[t]}
                </button>
              ))}
            </div>
          </fieldset>

          <Button onClick={getPrompt} disabled={busy}>
            {busy ? "Writing your prompt…" : "Start · 40 minutes"}
          </Button>
        </Card>

        <section>
          <p className="eyebrow mb-3">
            The four-box skeleton · 40 minutes · ~280 words
          </p>
          <div className="grid gap-px border border-rule bg-rule [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
            {SKELETON.map((s) => (
              <div
                key={s.box}
                className="border-t-[3px] border-t-write bg-card p-4"
              >
                <span className="mb-1.5 block font-mono text-[0.62rem] font-semibold tracking-[0.12em] text-write uppercase">
                  {s.box}
                </span>
                <h4 className="mb-2 text-[0.98rem]">{s.title}</h4>
                <p className="tnum flex gap-3 border-t border-rule pt-2 font-mono text-[0.66rem] font-semibold text-ink-3">
                  <span>≈{s.words} words</span>
                  <span>{s.minutes} min</span>
                </p>
              </div>
            ))}
          </div>
          <p className="measure mt-3 text-[0.86rem] text-ink-3">
            Remaining 6 minutes: 5 to plan before you start, 1 to count words and
            fix articles at the end.
          </p>
        </section>

        {error ? (
          <p
            role="alert"
            className="mt-5 border-l-[3px] border-bad bg-card px-3.5 py-2.5 text-[0.9rem] text-ink-2"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  /* ------------------------------ marked ------------------------------ */

  if (phase === "marked" && feedback && prompt) {
    return (
      <div>
        <Card className="mb-7">
          <Tag skill="writing">{TASK2_TYPE_LABEL[prompt.type]}</Tag>
          <p className="mt-3 text-[1rem] leading-relaxed">{prompt.statement}</p>
          <p className="mt-2 font-display font-semibold">{prompt.question}</p>
        </Card>

        <BandReport feedback={feedback} />

        <details className="mt-8 border border-rule bg-card p-4">
          <summary className="cursor-pointer font-mono text-[0.7rem] font-semibold tracking-[0.1em] text-ink-2 uppercase">
            Your essay ({words} words)
          </summary>
          <p className="mt-4 whitespace-pre-wrap text-[0.96rem] leading-relaxed">
            {essay}
          </p>
        </details>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            onClick={() => {
              setPhase("setup");
              setPrompt(null);
              setEssay("");
              setFeedback(null);
              setExerciseId(null);
            }}
          >
            Write another
          </Button>
        </div>
      </div>
    );
  }

  /* --------------------------- writing / marking ---------------------- */

  const overtime = remaining < 0;
  const short = words < MIN_WORDS;

  return (
    <div>
      <div className="sticky top-[45px] z-30 -mx-6 mb-6 flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-rule bg-paper px-6 py-2 font-mono text-[0.72rem] font-semibold tracking-[0.09em] uppercase">
        <span className={cn("tnum text-[0.95rem]", overtime ? "text-bad" : "text-ink")}>
          {mmss(remaining)}
        </span>
        <span className={cn("tnum", short ? "text-warn" : "text-ok")}>
          {words} words
          {short ? ` · ${MIN_WORDS - words} short` : ""}
        </span>
        <span className="text-ink-3">target {TARGET_WORDS}</span>
        <button
          type="button"
          onClick={() => setTimerOn((t) => !t)}
          className="ml-auto text-ink-2 uppercase hover:text-ink"
        >
          {timerOn ? "Pause" : "Resume"}
        </button>
      </div>

      {prompt ? (
        <Card skill="writing" className="mb-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Tag skill="writing">{TASK2_TYPE_LABEL[prompt.type]}</Tag>
            <Tag>{prompt.topic}</Tag>
          </div>
          <p className="text-[1.05rem] leading-relaxed">{prompt.statement}</p>
          <p className="mt-2.5 font-display text-[1.02rem] font-semibold">
            {prompt.question}
          </p>
          <details className="mt-4 border-t border-rule pt-3">
            <summary className="cursor-pointer font-mono text-[0.66rem] font-semibold tracking-[0.1em] text-ink-3 uppercase">
              What counts as answering all of it
            </summary>
            <ul className="mt-2.5 pl-4 text-[0.9rem] text-ink-2">
              {prompt.parts.map((p, i) => (
                <li key={i} className="mb-1">
                  {p}
                </li>
              ))}
            </ul>
          </details>
        </Card>
      ) : null}

      <textarea
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
        disabled={phase === "marking"}
        spellCheck={false}
        placeholder="Plan for five minutes first — six lenses in the margin, pick two, write your position. Then start here."
        className="min-h-[52vh] w-full resize-y border border-rule-2 bg-card p-5 text-[1.02rem] leading-relaxed focus:border-ink focus:outline-none disabled:opacity-60"
      />

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button onClick={submit} disabled={phase === "marking" || words < 40}>
          {phase === "marking" ? "Marking…" : "Submit for marking"}
        </Button>
        {short && words >= 40 ? (
          <p className="text-[0.88rem] text-warn">
            Under 250 words is an automatic penalty. The marker will apply it.
          </p>
        ) : null}
      </div>

      {phase === "marking" ? (
        <p className="mt-4 font-mono text-[0.72rem] tracking-[0.1em] text-ink-3 uppercase">
          Marking against four criteria — this takes up to a minute.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-5 border-l-[3px] border-bad bg-card px-3.5 py-2.5 text-[0.9rem] text-ink-2"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
