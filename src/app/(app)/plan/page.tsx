import type { Metadata } from "next";
import Link from "next/link";
import {
  MOCK_SCHEDULE,
  PHASES,
  WEEKS,
} from "@/lib/plan/data";
import {
  Eyebrow,
  Legend,
  SectionHead,
  SplitBar,
  Table,
  Tag,
  tdClass,
  thClass,
} from "@/components/ui";
import { requireUser } from "@/lib/session";
import { addDays, cn, planWeekFor, today } from "@/lib/utils";

export const metadata: Metadata = { title: "The plan" };
export const dynamic = "force-dynamic";

function formatDay(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export default async function PlanPage() {
  const user = await requireUser();
  const start = user.profile.planStart;
  const currentWeek = planWeekFor(start, today());

  return (
    <>
      <header className="mb-10 border-b-2 border-ink pb-8">
        <Eyebrow>IELTS Academic · twelve weeks · three phases</Eyebrow>
        <h1 className="mb-5 text-[clamp(2.2rem,5.5vw,3.4rem)] leading-[1.02]">
          Diagnose, build, simulate.
        </h1>
        <p className="measure text-[1.08rem] text-ink-2">
          The coloured bar under each week shows how your hours divide that
          week. Writing stays heavy throughout; Speaking rises only at the end,
          when fluency polish pays best.
        </p>
      </header>

      <Legend />

      {PHASES.map((phase) => (
        <section key={phase.phase} className="mb-12">
          <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-rule-2 pb-2">
            <h2 className="text-[1.35rem]">
              Phase {phase.phase} — {phase.title}
            </h2>
            <span className="font-mono text-[0.7rem] font-semibold tracking-[0.12em] text-ink-3 uppercase">
              Weeks {phase.weeks[0]}–{phase.weeks[1]}
              {start
                ? ` · ${formatDay(addDays(start, (phase.weeks[0] - 1) * 7))} – ${formatDay(
                    addDays(start, phase.weeks[1] * 7 - 1),
                  )}`
                : ""}
            </span>
          </div>
          <p className="measure mb-5 text-ink-2">{phase.blurb}</p>

          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
            {WEEKS.filter((w) => w.phase === phase.phase).map((week) => {
              const isCurrent = currentWeek === week.week;
              const isPast = currentWeek !== null && week.week < currentWeek;
              return (
                <Link
                  key={week.week}
                  href={`/plan/${week.slug}`}
                  className={cn(
                    "flex flex-col border bg-card no-underline transition-colors hover:bg-card-2",
                    isCurrent ? "border-ink shadow-[0_0_0_1px_var(--ink)]" : "border-rule",
                    isPast && "opacity-70",
                  )}
                >
                  <div className="border-b border-rule px-4 pt-3.5 pb-3">
                    <span className="mb-1.5 flex items-center justify-between font-mono text-[0.68rem] font-semibold tracking-[0.13em] text-ink-3 uppercase">
                      <span>
                        Week {String(week.week).padStart(2, "0")} · {week.theme}
                      </span>
                      {isCurrent ? (
                        <span className="text-write">Now</span>
                      ) : null}
                    </span>
                    <h3 className="text-[1.1rem] leading-tight">{week.title}</h3>
                  </div>
                  <div className="flex-1 px-4 pt-3 pb-4 text-[0.9rem]">
                    <p className="text-ink-2">{week.focus}</p>
                    <p className="mt-3 border-t border-dashed border-rule-2 pt-2.5 text-[0.86rem]">
                      <span className="mb-1 block font-display text-[0.66rem] font-bold tracking-[0.11em] text-ink-3 uppercase">
                        Milestone
                      </span>
                      {week.milestone}
                    </p>
                    <SplitBar split={week.split} className="mt-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      <section className="pt-6">
        <SectionHead index="Milestones" title="The mock test schedule">
          <p>
            Seven tests, spent carefully. Record each result on the{" "}
            <Link href="/progress" className="text-ink underline">
              progress page
            </Link>{" "}
            to see it against the target.
          </p>
        </SectionHead>

        <Table>
          <thead>
            <tr>
              <th className={thClass}>Week</th>
              <th className={thClass}>Test</th>
              <th className={thClass}>Conditions</th>
              <th className={thClass}>L</th>
              <th className={thClass}>R</th>
              <th className={thClass}>W</th>
              <th className={thClass}>S</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_SCHEDULE.map((m) => (
              <tr key={m.label}>
                <td className={cn(tdClass, "tnum")}>{m.week}</td>
                <td className={tdClass}>
                  <strong className="font-display font-semibold">
                    {m.label}
                  </strong>
                </td>
                <td className={tdClass}>{m.conditions}</td>
                {(
                  [m.listening, m.reading, m.writing, m.speaking] as const
                ).map((band, i) => (
                  <td key={i} className={cn(tdClass, "tnum")}>
                    {band === null ? (
                      <span className="text-ink-3">—</span>
                    ) : (
                      band.toFixed(1)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>

        <div className="mt-6 flex flex-wrap gap-2">
          <Tag skill="listening">Target 7.5 · 32–34 raw</Tag>
          <Tag skill="reading">Target 8.0 · 35–36 raw</Tag>
          <Tag skill="writing">Target 6.5–7.0</Tag>
          <Tag skill="speaking">Target 7.0</Tag>
        </div>
        <p className="measure mt-3 text-[0.86rem] text-ink-3">
          Raw-score conversions are indicative and vary slightly between papers.
          Treat 30/40 as the floor for Band 7 in Listening and Academic Reading.
        </p>
      </section>
    </>
  );
}
