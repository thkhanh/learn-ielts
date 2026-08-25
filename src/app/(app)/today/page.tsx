import type { Metadata } from "next";
import Link from "next/link";
import { MENU, RITUALS, weekByNumber } from "@/lib/plan/data";
import { SKILL_META } from "@/lib/plan/types";
import {
  Card,
  Empty,
  Eyebrow,
  Legend,
  SectionHead,
  SkillScope,
  SplitBar,
  Stat,
  StatRow,
  Tag,
} from "@/components/ui";
import { RitualChecklist } from "@/components/ritual-checklist";
import { requireUser } from "@/lib/session";
import { dueCardCount, deckSize, streak, todayLog } from "@/lib/queries";
import { daysBetween, formatMinutes, planWeekFor, today } from "@/lib/utils";

export const metadata: Metadata = { title: "Today" };
export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const user = await requireUser();
  const day = today();
  const weekNumber = planWeekFor(user.profile.planStart, day);
  const week = weekNumber ? weekByNumber(weekNumber) : undefined;

  // planStart set but still in the future — a countdown, not a missing setting.
  const daysUntilStart = user.profile.planStart
    ? daysBetween(day, user.profile.planStart)
    : null;
  const notYetStarted = daysUntilStart !== null && daysUntilStart > 0;

  const [due, deck, currentStreak, log] = await Promise.all([
    dueCardCount(user.id, day),
    deckSize(user.id),
    streak(user.id, day),
    todayLog(user.id, day),
  ]);

  const rituals = (log?.rituals ?? {}) as Record<string, boolean>;
  const ritualMinutes = RITUALS.reduce((a, r) => a + r.minutes, 0);
  const budget = user.profile.dailyMinutes;

  return (
    <>
      <header className="mb-10 border-b-2 border-ink pb-8">
        <Eyebrow>
          {week
            ? `Week ${week.week} of 12 · phase ${week.phase} · ${week.theme}`
            : notYetStarted
              ? `Week 1 begins ${user.profile.planStart}`
              : "The plan hasn't started yet"}
        </Eyebrow>
        <h1 className="mb-5 text-[clamp(2.2rem,5.5vw,3.4rem)] leading-[1.02]">
          {week
            ? week.title
            : notYetStarted
              ? `${daysUntilStart} ${daysUntilStart === 1 ? "day" : "days"} until week 1`
              : "Set your start date to begin"}
        </h1>
        {week ? (
          <p className="measure mb-7 text-[1.08rem] text-ink-2">{week.focus}</p>
        ) : notYetStarted ? (
          <p className="measure mb-7 text-[1.08rem] text-ink-2">
            Nothing to do yet — but the diagnostic test on day one is the number
            everything else is measured against, so book two clear hours for it.
            Browse the{" "}
            <Link href="/plan" className="text-ink underline">
              twelve weeks
            </Link>{" "}
            in the meantime, or start a{" "}
            <Link href="/practice/vocabulary" className="text-ink underline">
              collocation drill
            </Link>{" "}
            early.
          </p>
        ) : (
          <p className="measure mb-7 text-[1.08rem] text-ink-2">
            Head to{" "}
            <Link href="/settings" className="text-ink underline">
              settings
            </Link>{" "}
            and pick the Monday you want week 1 to start on. Everything else is
            derived from that date.
          </p>
        )}

        {week ? <SplitBar split={week.split} height={10} className="mb-7" /> : null}

        <StatRow>
          <Stat
            label="Cards due"
            value={due}
            hint={deck > 0 ? `${deck} in the deck` : "deck is empty"}
          />
          <Stat
            label="Streak"
            value={`${currentStreak} ${currentStreak === 1 ? "day" : "days"}`}
            hint={currentStreak === 0 ? "start it today" : "don't break it"}
          />
          <Stat label="Today's budget" value={formatMinutes(budget)} />
          <Stat
            label="Target band"
            value={user.profile.targetBand.toFixed(1)}
            hint={user.profile.testDate ? `test ${user.profile.testDate}` : "no date booked"}
          />
        </StatRow>
      </header>

      <section>
        <SectionHead index="01 / Pay these first" title="The non-negotiables">
          <p>
            About {ritualMinutes} minutes, every day, before anything else. A
            short honest session beats a skipped ambitious one.
          </p>
        </SectionHead>
        <RitualChecklist day={day} initial={rituals} />
      </section>

      {week ? (
        <section className="pt-16">
          <SectionHead
            index="02 / Then fill the rest"
            title="This week's menu"
          >
            <p>
              Pick blocks until your time is full, weighted toward this week&rsquo;s
              focus. Never take more than three of the same skill in one day.
            </p>
          </SectionHead>

          <Legend />

          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
            {MENU.map((block) => {
              const meta = SKILL_META[block.skill];
              const emphasis = week.split[block.skill];
              const inner = (
                <>
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <Tag skill={block.skill}>{meta.short}</Tag>
                    <span className="tnum font-mono text-[0.7rem] font-semibold text-ink-3">
                      {block.minutes} min
                    </span>
                  </div>
                  <h3 className="mb-1.5 text-[1.02rem]">{block.label}</h3>
                  <p className="text-[0.88rem] leading-snug text-ink-2">
                    {block.description}
                  </p>
                  {block.href ? (
                    <p className="mt-3 font-mono text-[0.66rem] font-semibold tracking-[0.1em] text-skill uppercase">
                      Start →
                    </p>
                  ) : (
                    <p className="mt-3 font-mono text-[0.66rem] font-semibold tracking-[0.1em] text-ink-3 uppercase">
                      Offline block
                    </p>
                  )}
                </>
              );

              const className =
                "block border border-rule border-t-[3px] border-t-skill bg-card p-4 no-underline transition-colors" +
                (block.href ? " hover:bg-card-2" : "") +
                (emphasis >= 30 ? " outline outline-1 outline-rule-2" : "");

              return block.href ? (
                <SkillScope key={block.id} skill={block.skill}>
                  <Link href={block.href} className={className}>
                    {inner}
                  </Link>
                </SkillScope>
              ) : (
                <SkillScope
                  key={block.id}
                  skill={block.skill}
                  className={className}
                >
                  {inner}
                </SkillScope>
              );
            })}
          </div>

          <div className="mt-8 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]">
            <Card skill="language">
              <Tag skill="language">This week&rsquo;s topic</Tag>
              <h3 className="mt-3 mb-1.5 text-[1.1rem]">{week.topic}</h3>
              <p className="text-[0.9rem] text-ink-2">
                Every generated exercise this week draws on this topic, so your
                deck, your essays and your mind map all reinforce each other.
              </p>
            </Card>
            <Card skill="language">
              <Tag skill="language">Grammar sheet</Tag>
              <h3 className="mt-3 mb-1.5 text-[1.1rem]">{week.grammar}</h3>
              <p className="text-[0.9rem] text-ink-2">
                One page, hand-drawn: colour-coded sentence trees plus five
                examples of your own.
              </p>
            </Card>
            <Card skill="listening">
              <Tag skill="listening">Accent focus</Tag>
              <h3 className="mt-3 mb-1.5 text-[1.1rem]">{week.accent}</h3>
              <p className="text-[0.9rem] text-ink-2">
                Today&rsquo;s dictation should be two minutes of this accent.
                Tag every miss by cause, not just by word.
              </p>
            </Card>
          </div>
        </section>
      ) : (
        <section className="pt-16">
          <Empty
            title={
              notYetStarted ? "The menu unlocks on day one" : "No week to show yet"
            }
          >
            Once week 1 begins, this page becomes your daily worksheet: the
            week&rsquo;s focus, the menu of blocks priced in minutes, and
            everything due.
          </Empty>
        </section>
      )}
    </>
  );
}
