"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, Empty, Tag } from "@/components/ui";
import type { Grade } from "@/lib/srs";
import { cn } from "@/lib/utils";

interface DueCard {
  id: string;
  phrase: string;
  sentence: string;
  meaning: string;
  topic: string;
  reps: number;
}

const GRADES: Array<{ grade: Grade; label: string; hint: string; tone: string }> =
  [
    { grade: "again", label: "Again", hint: "no idea", tone: "border-bad text-bad hover:bg-bad/12" },
    { grade: "hard", label: "Hard", hint: "slow, unsure", tone: "border-warn text-warn hover:bg-warn/12" },
    { grade: "good", label: "Good", hint: "recalled it", tone: "border-ok text-ok hover:bg-ok/12" },
    { grade: "easy", label: "Easy", hint: "instant", tone: "border-listen text-listen hover:bg-listen/12" },
  ];

export function ReviewSession() {
  const [cards, setCards] = useState<DueCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [graded, setGraded] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/practice/vocabulary/review")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setCards(data.cards ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load your review queue.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function grade(g: Grade) {
    const card = cards?.[index];
    if (!card || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/practice/vocabulary/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cardId: card.id, grade: g }),
      });
      if (!res.ok) throw new Error();
      setGraded((n) => n + 1);
      setRevealed(false);
      setIndex((i) => i + 1);
    } catch {
      setError("Couldn't save that grade. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (cards === null) {
    return (
      <p className="font-mono text-[0.72rem] tracking-[0.1em] text-ink-3 uppercase">
        Loading queue…
      </p>
    );
  }

  if (cards.length === 0) {
    return (
      <Empty title="Nothing due today">
        <p>
          The queue is empty, which is exactly what a well-run deck looks like
          most days. Add new cards by running a{" "}
          <Link href="/practice/vocabulary" className="text-ink underline">
            collocation drill
          </Link>
          .
        </p>
      </Empty>
    );
  }

  const card = cards[index];

  if (!card) {
    return (
      <Card skill="language">
        <Tag skill="language">Queue clear</Tag>
        <p className="mt-3 font-display text-[2.4rem] leading-none font-bold">
          {graded}
        </p>
        <p className="mt-2 text-[0.94rem] text-ink-2">
          cards reviewed. They&rsquo;ll come back on their own schedule — the
          ones you found hard will come back soonest.
        </p>
        <div className="mt-5 flex gap-3">
          <Link href="/practice/vocabulary" className="no-underline">
            <Button>New drill</Button>
          </Link>
          <Link href="/today" className="no-underline">
            <Button variant="outline">Back to today</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const gapped = card.sentence.replace(
    new RegExp(card.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
    "_____",
  );

  return (
    <div>
      <div className="mb-5 flex items-center justify-between font-mono text-[0.7rem] font-semibold tracking-[0.1em] text-ink-3 uppercase">
        <span>
          {index + 1} of {cards.length} due
        </span>
        <span>{card.topic}</span>
      </div>

      <Card skill="language" className="mb-6">
        <p className="text-[1.15rem] leading-relaxed">
          {gapped.split("_____").map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 ? (
                <span
                  className={cn(
                    "mx-1 inline-block min-w-[8ch] border-b-2 px-1 text-center font-display font-semibold",
                    revealed ? "border-lang text-lang" : "border-rule-2 text-ink-3",
                  )}
                >
                  {revealed ? card.phrase : "?"}
                </span>
              ) : null}
            </span>
          ))}
        </p>

        {revealed ? (
          <p className="mt-4 border-t border-rule pt-3.5 text-[0.94rem] text-ink-2">
            {card.meaning}
          </p>
        ) : null}
      </Card>

      {!revealed ? (
        <Button onClick={() => setRevealed(true)}>Show the phrase</Button>
      ) : (
        <div>
          <p className="eyebrow mb-2.5">How hard was that?</p>
          <div className="grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(130px,1fr))]">
            {GRADES.map((g) => (
              <button
                key={g.grade}
                type="button"
                onClick={() => grade(g.grade)}
                disabled={busy}
                className={cn(
                  "border bg-card px-3 py-2.5 text-left transition-colors disabled:opacity-50",
                  g.tone,
                )}
              >
                <span className="block font-display text-[0.95rem] font-bold">
                  {g.label}
                </span>
                <span className="block font-mono text-[0.64rem] tracking-[0.08em] text-ink-3 uppercase">
                  {g.hint}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {error ? (
        <p role="alert" className="mt-4 text-[0.9rem] text-bad">
          {error}
        </p>
      ) : null}
    </div>
  );
}
