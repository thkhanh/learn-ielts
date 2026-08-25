import type { Metadata } from "next";
import Link from "next/link";
import { Card, Eyebrow, SectionHead, Tag } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { dueCardCount, deckSize } from "@/lib/queries";
import { hasApiKey } from "@/lib/ai/client";
import type { Skill } from "@/lib/plan/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Practice" };
export const dynamic = "force-dynamic";

type Module = {
  href: string | null;
  skill: Skill;
  title: string;
  blurb: string;
  status: "ready" | "planned";
};

const MODULES: Module[] = [
  {
    href: "/practice/vocabulary",
    skill: "language",
    title: "Vocabulary",
    blurb:
      "Collocation gap-fills generated on this week's topic, then a spaced-repetition queue that keeps them.",
    status: "ready",
  },
  {
    href: "/practice/writing",
    skill: "writing",
    title: "Writing Task 2",
    blurb:
      "A fresh prompt, a timed editor, and marking against the four public band descriptors with per-criterion next steps.",
    status: "ready",
  },
  {
    href: null,
    skill: "reading",
    title: "Reading comprehension",
    blurb:
      "Generated passages with the real question types — True/False/Not Given, matching headings, completion — under a 20-minute clock.",
    status: "planned",
  },
  {
    href: null,
    skill: "language",
    title: "Grammar",
    blurb:
      "Targeted drills on the week's structure, seeded from the grammar errors your own essays keep producing.",
    status: "planned",
  },
  {
    href: null,
    skill: "speaking",
    title: "Speaking",
    blurb:
      "Part 1–3 question sets, browser recording, and fluency feedback on hesitation and self-correction.",
    status: "planned",
  },
  {
    href: null,
    skill: "listening",
    title: "Listening & dictation",
    blurb:
      "Accent-laddered dictation with automatic diffing, so every miss is tagged by cause rather than just marked wrong.",
    status: "planned",
  },
];

export default async function PracticePage() {
  const user = await requireUser();
  const [due, deck] = await Promise.all([
    dueCardCount(user.id),
    deckSize(user.id),
  ]);
  const keyed = hasApiKey();

  return (
    <>
      <header className="mb-9 border-b-2 border-ink pb-7">
        <Eyebrow>Daily practice · generated fresh each time</Eyebrow>
        <h1 className="mb-4 text-[clamp(2rem,5vw,3.1rem)] leading-[1.03]">
          Practice
        </h1>
        <p className="measure text-[1.06rem] text-ink-2">
          Exercises are generated for your level and this week&rsquo;s topic, then
          stored — so every attempt is reviewable and every mistake lands in your
          error log.
        </p>
      </header>

      {!keyed ? (
        <div className="mb-8 border-l-[3px] border-warn bg-card px-4 py-3.5">
          <p className="text-[0.94rem]">
            <strong className="font-display">No API key configured.</strong>{" "}
            Generated exercises and essay marking need{" "}
            <code className="font-mono text-[0.85rem]">ANTHROPIC_API_KEY</code>{" "}
            in <code className="font-mono text-[0.85rem]">.env.local</code>.
            Everything else — the plan, your deck reviews, the error log — works
            without it.
          </p>
        </div>
      ) : null}

      <SectionHead index="Built" title="Ready to use">
        <p>
          Two modules are complete end to end. They set the pattern the rest
          follow: generate → attempt → store → log the errors.
        </p>
      </SectionHead>

      <div className="mb-14 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]">
        {MODULES.filter((m) => m.status === "ready").map((m) => (
          <Link
            key={m.title}
            href={m.href!}
            className="block border border-rule border-t-[3px] border-t-skill bg-card p-5 no-underline transition-colors hover:bg-card-2"
            style={
              {
                "--c":
                  m.skill === "writing" ? "var(--write)" : "var(--lang)",
              } as React.CSSProperties
            }
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <Tag skill={m.skill}>{m.skill === "writing" ? "Write" : "Lab"}</Tag>
              {m.title === "Vocabulary" && deck > 0 ? (
                <span className="tnum font-mono text-[0.7rem] font-semibold text-ink-3">
                  {due} due / {deck}
                </span>
              ) : null}
            </div>
            <h3 className="mb-2 text-[1.15rem]">{m.title}</h3>
            <p className="text-[0.92rem] text-ink-2">{m.blurb}</p>
            <p className="mt-4 font-mono text-[0.68rem] font-semibold tracking-[0.1em] text-skill uppercase">
              Start →
            </p>
          </Link>
        ))}
      </div>

      <SectionHead index="Next" title="Coming to this shelf">
        <p>
          Each one plugs into the same exercise table and the same error log, so
          adding a module is content and a runner — not new plumbing.
        </p>
      </SectionHead>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
        {MODULES.filter((m) => m.status === "planned").map((m) => (
          <Card key={m.title} skill={m.skill} className={cn("opacity-75")}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <Tag skill={m.skill}>{m.skill}</Tag>
              <span className="font-mono text-[0.64rem] font-semibold tracking-[0.11em] text-ink-3 uppercase">
                Planned
              </span>
            </div>
            <h3 className="mb-2 text-[1.08rem]">{m.title}</h3>
            <p className="text-[0.9rem] text-ink-2">{m.blurb}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
