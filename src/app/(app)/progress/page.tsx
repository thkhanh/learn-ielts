import type { Metadata } from "next";
import Link from "next/link";
import {
  Bar,
  Card,
  Empty,
  Eyebrow,
  SectionHead,
  Stat,
  StatRow,
  Table,
  tdClass,
  thClass,
} from "@/components/ui";
import { MockRecorder } from "@/components/mock-recorder";
import { requireUser } from "@/lib/session";
import {
  attemptStats,
  deckSize,
  dueCardCount,
  errorTagCounts,
  mockResults,
  recentEssays,
  streak,
} from "@/lib/queries";
import { MOCK_SCHEDULE, weekByNumber } from "@/lib/plan/data";
import type { Skill } from "@/lib/plan/types";
import { cn, overallBand, planWeekFor, today } from "@/lib/utils";
import type { CauseTag } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Progress" };
export const dynamic = "force-dynamic";

const CAUSE_LABEL: Record<CauseTag, string> = {
  paraphrase: "Paraphrase miss",
  vocab: "Vocabulary gap",
  misheard: "Misheard",
  time: "Ran out of time",
  distractor: "Distractor trap",
  spelling: "Spelling / plurals",
  instruction: "Misread instruction",
  careless: "Careless",
  grammar: "Grammar",
};

const CAUSE_SKILL: Record<CauseTag, Skill> = {
  paraphrase: "reading",
  vocab: "language",
  misheard: "listening",
  time: "speaking",
  distractor: "reading",
  spelling: "language",
  instruction: "reading",
  careless: "speaking",
  grammar: "writing",
};

export default async function ProgressPage() {
  const user = await requireUser();
  const day = today();
  const currentWeek = planWeekFor(user.profile.planStart, day);

  const [tags, essays, mocks, stats, deck, due, currentStreak] =
    await Promise.all([
      errorTagCounts(user.id),
      recentEssays(user.id, 8),
      mockResults(user.id),
      attemptStats(user.id),
      deckSize(user.id),
      dueCardCount(user.id, day),
      streak(user.id, day),
    ]);

  const totalErrors = tags.reduce((a, t) => a + t.n, 0);
  const maxTag = tags[0]?.n ?? 0;
  const latestEssay = essays.find((e) => e.bandOverall !== null);
  const vocabStats = stats.find((s) => s.skill === "vocabulary");

  return (
    <>
      <header className="mb-9 border-b-2 border-ink pb-7">
        <Eyebrow>
          {currentWeek ? `Week ${currentWeek} of 12` : "Plan not started"} · the
          review ritual
        </Eyebrow>
        <h1 className="mb-4 text-[clamp(2rem,5vw,3.1rem)] leading-[1.03]">
          Progress
        </h1>
        <p className="measure text-[1.06rem] text-ink-2">
          The tallest bar below is next week&rsquo;s syllabus. Nothing else
          decides it.
        </p>
      </header>

      <StatRow>
        <Stat
          label="Streak"
          value={`${currentStreak} ${currentStreak === 1 ? "day" : "days"}`}
        />
        <Stat label="Deck" value={deck} hint={`${due} due today`} />
        <Stat
          label="Vocab accuracy"
          value={
            vocabStats?.accuracy !== null && vocabStats?.accuracy !== undefined
              ? `${Math.round(vocabStats.accuracy * 100)}%`
              : "—"
          }
          hint={vocabStats ? `${vocabStats.attempts} sets` : "no drills yet"}
        />
        <Stat
          label="Latest essay"
          value={latestEssay?.bandOverall?.toFixed(1) ?? "—"}
          hint={`${essays.length} written`}
        />
        <Stat label="Errors logged" value={totalErrors} />
      </StatRow>

      <section className="pt-14">
        <SectionHead index="01 / The heat map" title="Where your marks go">
          <p>
            Every mistake carries exactly one cause tag. Counted across
            everything you&rsquo;ve done, the distribution is never even — and
            the cure differs completely by tag.
          </p>
        </SectionHead>

        {totalErrors === 0 ? (
          <Empty title="No errors logged yet">
            <p>
              Run a{" "}
              <Link href="/practice/vocabulary" className="text-ink underline">
                vocabulary drill
              </Link>{" "}
              or submit an essay for marking, and every miss lands here
              automatically, tagged by cause.
            </p>
          </Empty>
        ) : (
          <Card>
            <div className="grid gap-2">
              {tags
                .filter((t) => t.n > 0)
                .map((t) => (
                  <Bar
                    key={t.cause}
                    label={CAUSE_LABEL[t.cause]}
                    value={t.n}
                    max={maxTag}
                    skill={CAUSE_SKILL[t.cause]}
                  />
                ))}
            </div>
            <p className="measure mt-5 border-t border-rule pt-3.5 text-[0.88rem] text-ink-3">
              {tags[0]
                ? `Your tallest bar is “${CAUSE_LABEL[tags[0].cause]}”. In week 10 that tag gets 40% of your hours.`
                : null}
            </p>
          </Card>
        )}
      </section>

      <section className="pt-14">
        <SectionHead index="02 / Mock tests" title="Bands against target">
          <p>
            Record each mock as you take it. Targets come from the plan&rsquo;s
            milestone table.
          </p>
        </SectionHead>

        <div className="mb-7">
          <MockRecorder
            suggestions={MOCK_SCHEDULE.map((m) => ({
              label: m.label,
              week: m.week,
            }))}
            defaultWeek={currentWeek ?? 1}
          />
        </div>

        {mocks.length === 0 ? (
          <Empty title="No results recorded yet">
            The diagnostic in week 1 is the one that matters most — it is the
            number everything else is measured against.
          </Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={thClass}>Test</th>
                <th className={thClass}>Taken</th>
                <th className={thClass}>Wk</th>
                <th className={thClass}>L</th>
                <th className={thClass}>R</th>
                <th className={thClass}>W</th>
                <th className={thClass}>S</th>
                <th className={thClass}>Overall</th>
                <th className={thClass}>vs target</th>
              </tr>
            </thead>
            <tbody>
              {mocks.map((m) => {
                const target = MOCK_SCHEDULE.find(
                  (t) => t.week === m.planWeek,
                );
                const overall =
                  m.overall ??
                  overallBand([m.listening, m.reading, m.writing, m.speaking]);
                const targetOverall = target
                  ? overallBand([
                      target.listening,
                      target.reading,
                      target.writing,
                      target.speaking,
                    ])
                  : null;
                const delta =
                  overall !== null && targetOverall !== null
                    ? overall - targetOverall
                    : null;
                return (
                  <tr key={m.id}>
                    <td className={tdClass}>
                      <strong className="font-display font-semibold">
                        {m.label}
                      </strong>
                    </td>
                    <td className={cn(tdClass, "tnum")}>{m.takenOn}</td>
                    <td className={cn(tdClass, "tnum")}>{m.planWeek ?? "—"}</td>
                    {[m.listening, m.reading, m.writing, m.speaking].map(
                      (b, i) => (
                        <td key={i} className={cn(tdClass, "tnum")}>
                          {b === null ? (
                            <span className="text-ink-3">—</span>
                          ) : (
                            b.toFixed(1)
                          )}
                        </td>
                      ),
                    )}
                    <td className={cn(tdClass, "tnum font-semibold")}>
                      {overall?.toFixed(1) ?? "—"}
                    </td>
                    <td className={cn(tdClass, "tnum")}>
                      {delta === null ? (
                        <span className="text-ink-3">—</span>
                      ) : (
                        <span
                          className={
                            delta >= 0 ? "text-ok" : delta >= -0.5 ? "text-warn" : "text-bad"
                          }
                        >
                          {delta > 0 ? "+" : ""}
                          {delta.toFixed(1)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </section>

      <section className="pt-14">
        <SectionHead index="03 / Writing" title="Essays and their bands">
          <p>
            Four criteria, marked independently. Watch whether the gap sits in
            one criterion or spreads across all four — the fix is different.
          </p>
        </SectionHead>

        {essays.length === 0 ? (
          <Empty title="No essays yet">
            <p>
              <Link href="/practice/writing" className="text-ink underline">
                Write one
              </Link>{" "}
              — forty minutes, and you get a band on each criterion with the
              evidence for it.
            </p>
          </Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th className={thClass}>Prompt</th>
                <th className={thClass}>Words</th>
                <th className={thClass}>TR</th>
                <th className={thClass}>CC</th>
                <th className={thClass}>LR</th>
                <th className={thClass}>GRA</th>
                <th className={thClass}>Overall</th>
              </tr>
            </thead>
            <tbody>
              {essays.map((e) => (
                <tr key={e.id}>
                  <td className={cn(tdClass, "max-w-[34ch]")}>
                    <span className="line-clamp-2 text-[0.9rem]">
                      {e.prompt}
                    </span>
                    <span className="mt-1 block font-mono text-[0.66rem] text-ink-3">
                      {new Date(e.createdAt).toLocaleDateString("en-GB")}
                    </span>
                  </td>
                  <td className={cn(tdClass, "tnum")}>
                    <span className={e.wordCount < 250 ? "text-bad" : undefined}>
                      {e.wordCount}
                    </span>
                  </td>
                  {[
                    e.bandTaskResponse,
                    e.bandCoherence,
                    e.bandLexical,
                    e.bandGrammar,
                  ].map((b, i) => (
                    <td key={i} className={cn(tdClass, "tnum")}>
                      {b === null ? (
                        <span className="text-ink-3">—</span>
                      ) : (
                        <span className={b >= 7 ? "text-ok" : b >= 6 ? "text-warn" : "text-bad"}>
                          {b.toFixed(1)}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className={cn(tdClass, "tnum font-semibold")}>
                    {e.bandOverall?.toFixed(1) ?? (
                      <span className="text-ink-3">unmarked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>

      {currentWeek ? (
        <section className="pt-14">
          <SectionHead index="04 / This week" title="Review day checklist">
            <p>
              Ninety minutes, once a week, no new material. This is where the
              band score actually comes from.
            </p>
          </SectionHead>
          <Card skill="reading">
            <ol className="m-0 pl-5 text-[0.94rem]">
              <li>
                <b>20 min</b> — Move every error from the week into the log, one
                row each with a cause tag.
              </li>
              <li>
                <b>15 min</b> — Read the heat map above. Circle the top two.
              </li>
              <li>
                <b>20 min</b> — Rewrite one body paragraph that lost you marks.
                The paragraph, not the essay.
              </li>
              <li>
                <b>15 min</b> — Replay every audio clip where you missed a word.
                Transcribe the exact phrase.
              </li>
              <li>
                <b>10 min</b> — Retire any grammar error you haven&rsquo;t made
                in two weeks.
              </li>
              <li>
                <b>10 min</b> — Write three targets for next week where you can
                see them.
              </li>
            </ol>
            {weekByNumber(currentWeek) ? (
              <p className="mt-4 border-t border-rule pt-3.5 text-[0.9rem] text-ink-2">
                Next week&rsquo;s milestone:{" "}
                {weekByNumber(Math.min(12, currentWeek + 1))?.milestone}
              </p>
            ) : null}
          </Card>
        </section>
      ) : null}
    </>
  );
}
