import { CRITERION_LABEL, type CriterionKey } from "@/lib/ai/descriptors";
import type { EssayFeedback } from "@/lib/ai/schemas";
import { Card, Tag } from "@/components/ui";
import { cn } from "@/lib/utils";

const CRITERIA: CriterionKey[] = [
  "taskResponse",
  "coherence",
  "lexical",
  "grammar",
];

function bandTone(band: number) {
  if (band >= 7) return "text-ok";
  if (band >= 6) return "text-warn";
  return "text-bad";
}

/** A 0–9 scale with the awarded band marked, so the gap to 7 is visible. */
function BandScale({ band }: { band: number }) {
  return (
    <div className="mt-2.5" aria-hidden="true">
      <div className="flex h-2 w-full gap-px">
        {Array.from({ length: 9 }, (_, i) => {
          const n = i + 1;
          const filled = band >= n;
          const half = !filled && band >= n - 0.5;
          return (
            <span
              key={n}
              className={cn(
                "flex-1",
                filled ? "bg-skill" : half ? "bg-skill/50" : "bg-card-2",
                n === 7 && "outline outline-1 outline-ink-3",
              )}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[0.58rem] text-ink-3">
        <span>1</span>
        <span>Band 7 target</span>
        <span>9</span>
      </div>
    </div>
  );
}

export function BandReport({ feedback }: { feedback: EssayFeedback }) {
  const missed = feedback.partsAddressed.filter((p) => !p.addressed);

  return (
    <div>
      <Card skill="writing" className="mb-6">
        <Tag skill="writing">Overall</Tag>
        <p className={cn("mt-3 font-display text-[3rem] leading-none font-bold", bandTone(feedback.overall))}>
          {feedback.overall.toFixed(1)}
        </p>
        <p className="measure mt-3 text-[0.98rem] text-ink-2">
          {feedback.summary}
        </p>
      </Card>

      <div className="mb-8 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(270px,1fr))]">
        {CRITERIA.map((key) => {
          const c = feedback[key];
          return (
            <div
              key={key}
              className="border border-rule border-t-[3px] border-t-skill bg-card p-4"
              style={{ "--c": "var(--write)" } as React.CSSProperties}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[0.98rem]">{CRITERION_LABEL[key]}</h3>
                <span
                  className={cn(
                    "tnum font-display text-[1.5rem] font-bold",
                    bandTone(c.band),
                  )}
                >
                  {c.band.toFixed(1)}
                </span>
              </div>
              <BandScale band={c.band} />
              <p className="mt-3 text-[0.88rem] text-ink-2">{c.evidence}</p>
              <p className="mt-3 border-t border-dashed border-rule-2 pt-2.5 text-[0.88rem]">
                <span className="mb-1 block font-mono text-[0.62rem] font-semibold tracking-[0.11em] text-ink-3 uppercase">
                  To gain half a band
                </span>
                {c.nextStep}
              </p>
            </div>
          );
        })}
      </div>

      {feedback.partsAddressed.length > 0 ? (
        <section className="mb-8">
          <h3 className="mb-3 text-[1.1rem]">Did you answer all of it?</h3>
          <ul className="grid list-none gap-2 p-0">
            {feedback.partsAddressed.map((p, i) => (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-3 border border-rule bg-card px-3.5 py-2.5 text-[0.92rem]",
                  p.addressed ? "border-l-[3px] border-l-ok" : "border-l-[3px] border-l-bad",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 font-mono text-[0.66rem] font-semibold tracking-[0.1em] uppercase",
                    p.addressed ? "text-ok" : "text-bad",
                  )}
                >
                  {p.addressed ? "Yes" : "No"}
                </span>
                <span>{p.part}</span>
              </li>
            ))}
          </ul>
          {missed.length > 0 ? (
            <p className="measure mt-3 text-[0.88rem] text-ink-3">
              Task Response is capped at Band 6 while any part of the prompt is
              unanswered, however good the English is.
            </p>
          ) : null}
        </section>
      ) : null}

      {feedback.corrections.length > 0 ? (
        <section>
          <h3 className="mb-1.5 text-[1.1rem]">Line edits</h3>
          <p className="measure mb-4 text-[0.9rem] text-ink-3">
            Each of these is now a row in your error log, tagged by cause. Count
            the tags on review day — the tallest bar is next week&rsquo;s syllabus.
          </p>
          <ul className="grid list-none gap-3 p-0">
            {feedback.corrections.map((c, i) => (
              <li key={i} className="border border-rule bg-card p-4">
                <div className="mb-2.5">
                  <Tag>{c.cause}</Tag>
                </div>
                <p className="text-[0.94rem] text-bad line-through decoration-bad/40">
                  {c.original}
                </p>
                <p className="mt-1.5 text-[0.94rem] text-ok">{c.suggestion}</p>
                <p className="mt-2.5 border-t border-rule pt-2.5 text-[0.88rem] text-ink-2">
                  {c.why}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
