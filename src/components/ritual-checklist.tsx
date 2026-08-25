"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { RITUALS } from "@/lib/plan/data";
import { cn } from "@/lib/utils";

export function RitualChecklist({
  day,
  initial,
}: {
  day: string;
  initial: Record<string, boolean>;
}) {
  const [state, setState] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    const next = { ...state, [id]: !state[id] };
    setState(next);
    setError(null);

    startTransition(async () => {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ on: day, rituals: next }),
      });
      if (!res.ok) {
        setState(state);
        setError("Couldn't save that. Check your connection and try again.");
      }
    });
  }

  const done = RITUALS.filter((r) => state[r.id]).length;

  return (
    <div>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
        {RITUALS.map((ritual) => {
          const checked = Boolean(state[ritual.id]);
          return (
            <div
              key={ritual.id}
              className={cn(
                "border border-rule bg-card p-4 transition-colors",
                checked && "border-ok/50 bg-ok/8",
              )}
            >
              <button
                type="button"
                onClick={() => toggle(ritual.id)}
                aria-pressed={checked}
                disabled={pending}
                className="flex w-full items-start gap-3 text-left disabled:opacity-60"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1 flex h-4 w-4 shrink-0 items-center justify-center border",
                    checked
                      ? "border-ok bg-ok text-paper"
                      : "border-rule-2 bg-transparent",
                  )}
                >
                  {checked ? (
                    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                      <path
                        d="M2.5 6.2 4.8 8.5 9.5 3.8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="square"
                      />
                    </svg>
                  ) : null}
                </span>
                <span className="min-w-0">
                  <span className="flex items-baseline gap-2">
                    <span className="font-display text-[1rem] font-bold">
                      {ritual.label}
                    </span>
                    <span className="tnum font-mono text-[0.68rem] font-semibold text-ink-3">
                      {ritual.minutes}m
                    </span>
                  </span>
                  <span className="mt-1 block text-[0.86rem] leading-snug text-ink-2">
                    {ritual.description}
                  </span>
                </span>
              </button>

              {ritual.href ? (
                <Link
                  href={ritual.href}
                  className="mt-3 inline-block font-mono text-[0.66rem] font-semibold tracking-[0.1em] text-ink uppercase underline"
                >
                  Open →
                </Link>
              ) : null}
            </div>
          );
        })}
      </div>

      <p className="mt-3 font-mono text-[0.7rem] tracking-[0.08em] text-ink-3 uppercase">
        {done} of {RITUALS.length} paid today
        {error ? (
          <span role="alert" className="ml-3 text-bad normal-case">
            {error}
          </span>
        ) : null}
      </p>
    </div>
  );
}
