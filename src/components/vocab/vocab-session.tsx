"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { Button, Card, Empty, Tag } from "@/components/ui";
import type { VocabItem, VocabSet, Level } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

type Phase = "idle" | "loading" | "running" | "done";

interface Answer {
  phrase: string;
  chosen: string;
  correct: boolean;
}

/** Deterministic shuffle so options don't reorder on every re-render. */
function options(item: VocabItem): string[] {
  const all = [item.phrase, ...item.distractors];
  const seed = item.phrase
    .split("")
    .reduce((a, c) => a + c.charCodeAt(0), 0);
  return all
    .map((value, i) => ({ value, k: (seed * (i + 7)) % 97 }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.value);
}

export function VocabSession({
  topic,
  level,
}: {
  topic: string;
  level: Level;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [set, setSet] = useState<VocabSet | null>(null);
  const [exerciseId, setExerciseId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [saved, setSaved] = useState<{
    cardsAdded: number;
    cardsSeen: number;
  } | null>(null);
  const startedAt = useRef<number>(0);

  const item = set?.items[index] ?? null;
  const choices = useMemo(() => (item ? options(item) : []), [item]);

  const start = useCallback(async () => {
    setPhase("loading");
    setError(null);
    try {
      const res = await fetch("/api/practice/vocabulary/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, level, count: 6 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed.");
      setSet(data.set);
      setExerciseId(data.exerciseId);
      setIndex(0);
      setAnswers([]);
      setChosen(null);
      setSaved(null);
      startedAt.current = Date.now();
      setPhase("running");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setPhase("idle");
    }
  }, [topic, level]);

  function choose(option: string) {
    if (chosen || !item) return;
    setChosen(option);
    setAnswers((prev) => [
      ...prev,
      { phrase: item.phrase, chosen: option, correct: option === item.phrase },
    ]);
  }

  async function next() {
    if (!set) return;
    if (index + 1 < set.items.length) {
      setIndex(index + 1);
      setChosen(null);
      return;
    }
    setPhase("done");
    if (!exerciseId) return;
    try {
      const res = await fetch("/api/practice/vocabulary/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          exerciseId,
          durationMs: Date.now() - startedAt.current,
          answers,
        }),
      });
      const data = await res.json();
      if (res.ok)
        setSaved({ cardsAdded: data.cardsAdded, cardsSeen: data.cardsSeen });
      else setError(data.error ?? "Couldn't save this attempt.");
    } catch {
      setError("Couldn't save this attempt — your answers stayed local.");
    }
  }

  /* ------------------------------- idle ------------------------------- */

  if (phase === "idle" || phase === "loading") {
    return (
      <div>
        <Card skill="language">
          <h3 className="mb-2 text-[1.15rem]">
            Collocation drill — {topic}
          </h3>
          <p className="mb-5 text-[0.94rem] text-ink-2">
            Six gap-fill items, generated for your level on this week&rsquo;s
            topic. Every phrase you see becomes a card in your review deck, and
            every miss lands in the error log tagged as a vocabulary gap.
          </p>
          <Button onClick={start} disabled={phase === "loading"}>
            {phase === "loading" ? "Generating…" : "Start the drill"}
          </Button>
        </Card>
        {error ? (
          <p
            role="alert"
            className="mt-4 border-l-[3px] border-bad bg-card px-3.5 py-2.5 text-[0.9rem] text-ink-2"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  /* -------------------------------- done ------------------------------ */

  if (phase === "done" || !item) {
    const score = answers.filter((a) => a.correct).length;
    const missed = answers.filter((a) => !a.correct);

    return (
      <div>
        <Card skill="language">
          <Tag skill="language">Result</Tag>
          <p className="mt-3 font-display text-[2.6rem] leading-none font-bold">
            {score}
            <span className="text-[1.2rem] text-ink-3"> / {answers.length}</span>
          </p>
          <p className="mt-3 text-[0.94rem] text-ink-2">
            {saved
              ? saved.cardsAdded === 0
                ? "You already had all of these in your deck — their schedules are untouched."
                : `${saved.cardsAdded} new card${saved.cardsAdded === 1 ? "" : "s"} added to your review deck${
                    saved.cardsSeen > saved.cardsAdded
                      ? `; the other ${saved.cardsSeen - saved.cardsAdded} were already there.`
                      : "."
                  }`
              : "Saving…"}
          </p>
        </Card>

        {missed.length > 0 ? (
          <div className="mt-6">
            <h3 className="mb-3 text-[1.05rem]">Worth a second look</h3>
            <ul className="grid list-none gap-2 p-0">
              {missed.map((m) => {
                const original = set?.items.find((i) => i.phrase === m.phrase);
                return (
                  <li
                    key={m.phrase}
                    className="border border-rule border-l-[3px] border-l-bad bg-card p-3.5 text-[0.92rem]"
                  >
                    <p className="font-display font-semibold">{m.phrase}</p>
                    <p className="text-ink-2">{original?.meaning}</p>
                    <p className="mt-1.5 text-[0.86rem] text-ink-3">
                      You chose <em>{m.chosen}</em>.
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="mt-6">
            <Empty title="Clean sweep">
              Nothing to review from this set. The cards still enter your deck —
              recall in three days is the real test.
            </Empty>
          </div>
        )}

        <div className="mt-7 flex gap-3">
          <Button onClick={start}>Another set</Button>
          <Button
            variant="outline"
            onClick={() => router.push("/practice/vocabulary/review")}
          >
            Review due cards
          </Button>
        </div>
      </div>
    );
  }

  /* ------------------------------ running ----------------------------- */

  const correct = chosen === item.phrase;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between font-mono text-[0.7rem] font-semibold tracking-[0.1em] text-ink-3 uppercase">
        <span>
          Item {index + 1} of {set?.items.length}
        </span>
        <span>{topic}</span>
      </div>

      <div
        className="mb-6 flex h-1.5 w-full bg-card-2"
        role="progressbar"
        aria-valuenow={index + 1}
        aria-valuemin={1}
        aria-valuemax={set?.items.length ?? 1}
      >
        <span
          className="block bg-lang"
          style={{
            width: `${((index + (chosen ? 1 : 0)) / (set?.items.length ?? 1)) * 100}%`,
          }}
        />
      </div>

      <Card skill="language" className="mb-5">
        <p className="text-[1.15rem] leading-relaxed">
          {item.gapped.split("_____").map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 ? (
                <span
                  className={cn(
                    "mx-1 inline-block min-w-[7ch] border-b-2 px-1 text-center font-display font-semibold",
                    chosen
                      ? correct
                        ? "border-ok text-ok"
                        : "border-bad text-bad"
                      : "border-rule-2 text-ink-3",
                  )}
                >
                  {chosen ?? "?"}
                </span>
              ) : null}
            </span>
          ))}
        </p>
      </Card>

      <div className="grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
        {choices.map((option) => {
          const isAnswer = option === item.phrase;
          const isChosen = option === chosen;
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              disabled={Boolean(chosen)}
              className={cn(
                "border px-4 py-3 text-left text-[0.98rem] transition-colors",
                !chosen && "border-rule-2 bg-card hover:border-ink hover:bg-card-2",
                chosen && isAnswer && "border-ok bg-ok/12 text-ok",
                chosen &&
                  isChosen &&
                  !isAnswer &&
                  "border-bad bg-bad/12 text-bad line-through",
                chosen && !isAnswer && !isChosen && "border-rule bg-card opacity-50",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>

      {chosen ? (
        <div className="mt-6">
          <div className="border-l-[3px] border-lang bg-card px-4 py-3.5">
            <p className="mb-1.5 font-mono text-[0.66rem] font-semibold tracking-[0.11em] text-ink-3 uppercase">
              {correct ? "Correct" : `The collocation is “${item.phrase}”`}
            </p>
            <p className="text-[0.94rem]">{item.meaning}</p>
            <p className="mt-2 text-[0.92rem] text-ink-2 italic">
              {item.sentence}
            </p>
          </div>
          <Button className="mt-5" onClick={next}>
            {index + 1 < (set?.items.length ?? 0) ? "Next item" : "Finish"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
