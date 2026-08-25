import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LENSES, MENU, WEEKS, weekBySlug } from "@/lib/plan/data";
import { SKILL_META, type Skill } from "@/lib/plan/types";
import {
  Card,
  Eyebrow,
  Legend,
  Note,
  SplitBar,
  Tag,
} from "@/components/ui";
import { addDays, cn, formatMinutes } from "@/lib/utils";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ week: string }>;
}): Promise<Metadata> {
  const { week: slug } = await params;
  const week = weekBySlug(slug);
  return { title: week ? `Week ${week.week} — ${week.title}` : "Week" };
}

function formatDay(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export default async function WeekPage({
  params,
}: {
  params: Promise<{ week: string }>;
}) {
  const { week: slug } = await params;
  const week = weekBySlug(slug);
  if (!week) notFound();

  const user = await requireUser();
  const start = user.profile.planStart;
  const weekStart = start ? addDays(start, (week.week - 1) * 7) : null;

  const prev = WEEKS.find((w) => w.week === week.week - 1);
  const next = WEEKS.find((w) => w.week === week.week + 1);

  const order: Skill[] = [
    "listening",
    "reading",
    "writing",
    "speaking",
    "language",
  ];
  const budget = user.profile.dailyMinutes;

  return (
    <>
      <p className="mb-6">
        <Link
          href="/plan"
          className="font-mono text-[0.7rem] font-semibold tracking-[0.1em] text-ink-2 uppercase no-underline hover:text-ink"
        >
          ← All twelve weeks
        </Link>
      </p>

      <header className="mb-9 border-b-2 border-ink pb-7">
        <Eyebrow>
          Week {String(week.week).padStart(2, "0")} · phase {week.phase} ·{" "}
          {week.theme}
          {weekStart
            ? ` · ${formatDay(weekStart)} – ${formatDay(addDays(weekStart, 6))}`
            : ""}
        </Eyebrow>
        <h1 className="mb-5 text-[clamp(2rem,5vw,3.1rem)] leading-[1.03]">
          {week.title}
        </h1>
        <p className="measure text-[1.08rem] text-ink-2">{week.focus}</p>
        <SplitBar split={week.split} height={10} className="mt-7" />
      </header>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]">
        <Card>
          <Eyebrow>Do this</Eyebrow>
          <p className="text-[0.94rem]">{week.doThis}</p>
        </Card>
        <Card skill="writing">
          <Eyebrow>Milestone</Eyebrow>
          <p className="text-[0.94rem]">{week.milestone}</p>
        </Card>
        <Card skill="language">
          <Eyebrow>Topic & grammar</Eyebrow>
          <p className="text-[0.94rem]">
            <strong className="font-display">{week.topic}</strong> — one mind
            map, six lens branches, 15–20 collocations.
          </p>
          <p className="mt-2 text-[0.94rem]">
            <strong className="font-display">{week.grammar}</strong> — one
            grammar sheet, colour-coded, five of your own examples.
          </p>
        </Card>
        <Card skill="listening">
          <Eyebrow>Accent focus</Eyebrow>
          <p className="text-[0.94rem]">
            <strong className="font-display">{week.accent}</strong>
          </p>
          <p className="mt-2 text-[0.9rem] text-ink-2">
            Two minutes of audio, transcribed word for word. Tag every miss:
            unknown word, connected speech, vowel shift, or lost concentration.
          </p>
        </Card>
      </div>

      <section className="pt-14">
        <h2 className="mb-3 text-[1.5rem]">How to spend {formatMinutes(budget)} a day</h2>
        <p className="measure mb-5 text-ink-2">
          Pay the non-negotiables first, then take blocks in roughly this
          proportion. Blocks with a link have a built module; the rest are
          pen-and-paper work.
        </p>

        <Legend />

        <div className="mb-8 grid gap-px border border-rule bg-rule [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
          {order.map((skill) => {
            const pct = week.split[skill];
            return (
              <div key={skill} className="bg-card p-3.5">
                <Tag skill={skill}>{SKILL_META[skill].label}</Tag>
                <p className="mt-2.5 font-display text-[1.3rem] font-bold">
                  {Math.round((budget * pct) / 100)}
                  <span className="ml-1 text-[0.8rem] font-medium text-ink-3">
                    min
                  </span>
                </p>
                <p className="tnum font-mono text-[0.68rem] text-ink-3">
                  {pct}% of the week
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
          {MENU.filter((b) => week.split[b.skill] >= 20).map((block) => {
            const body = (
              <>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <Tag skill={block.skill}>{SKILL_META[block.skill].short}</Tag>
                  <span className="tnum font-mono text-[0.7rem] font-semibold text-ink-3">
                    {block.minutes} min
                  </span>
                </div>
                <h3 className="mb-1 text-[0.98rem]">{block.label}</h3>
                <p className="text-[0.86rem] leading-snug text-ink-2">
                  {block.description}
                </p>
              </>
            );
            const cls = cn(
              "block border border-rule border-l-[3px] border-l-skill bg-card p-3.5 no-underline",
              block.href && "transition-colors hover:bg-card-2",
            );
            return block.href ? (
              <Link
                key={block.id}
                href={block.href}
                className={cls}
                style={{ "--c": SKILL_META[block.skill].cssVar } as React.CSSProperties}
              >
                {body}
              </Link>
            ) : (
              <div
                key={block.id}
                className={cls}
                style={{ "--c": SKILL_META[block.skill].cssVar } as React.CSSProperties}
              >
                {body}
              </div>
            );
          })}
        </div>
      </section>

      {week.week === 3 ? (
        <section className="pt-14">
          <h2 className="mb-3 text-[1.5rem]">The six-lens wheel</h2>
          <p className="measure mb-5 text-ink-2">
            Run any prompt through all six lenses in the margin of your answer
            sheet. You need two you can support with examples — take those,
            discard the rest.
          </p>
          <ul className="grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
            {LENSES.map((lens, i) => (
              <li
                key={lens.key}
                className="border-l-[3px] py-1 pl-3.5 text-[0.92rem]"
                style={{
                  borderColor: [
                    "var(--write)",
                    "var(--listen)",
                    "var(--read)",
                    "var(--speak)",
                    "var(--lang)",
                    "var(--ink-2)",
                  ][i],
                }}
              >
                <span className="block font-mono text-[0.68rem] font-semibold tracking-[0.09em] text-ink-2 uppercase">
                  {lens.label}
                </span>
                {lens.question}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {week.week === 12 ? (
        <Note skill="speaking">
          <p>
            <b>Taper week.</b> No new material. One light mock early, then
            nothing heavier than 90 minutes a day. Two days before the test,
            rest completely — cramming the night before costs more than it
            gives.
          </p>
        </Note>
      ) : null}

      <nav className="mt-16 flex justify-between border-t border-ink pt-4 font-mono text-[0.7rem] font-semibold tracking-[0.1em] uppercase">
        {prev ? (
          <Link href={`/plan/${prev.slug}`} className="text-ink-2 no-underline hover:text-ink">
            ← Week {prev.week}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/plan/${next.slug}`} className="text-ink-2 no-underline hover:text-ink">
            Week {next.week} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
