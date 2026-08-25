import type { Metadata } from "next";
import Link from "next/link";
import { VocabSession } from "@/components/vocab/vocab-session";
import { Eyebrow } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { dueCardCount, deckSize } from "@/lib/queries";
import { weekByNumber } from "@/lib/plan/data";
import { planWeekFor, today } from "@/lib/utils";
import type { Level } from "@/lib/ai/schemas";

export const metadata: Metadata = { title: "Vocabulary" };
export const dynamic = "force-dynamic";

export default async function VocabularyPage() {
  const user = await requireUser();
  const weekNumber = planWeekFor(user.profile.planStart, today());
  const week = weekNumber ? weekByNumber(weekNumber) : undefined;
  const topic = week && week.topic !== "Review" ? week.topic : "Education";

  const [due, deck] = await Promise.all([
    dueCardCount(user.id),
    deckSize(user.id),
  ]);

  return (
    <>
      <header className="mb-8 border-b-2 border-ink pb-6">
        <Eyebrow>Language lab · collocations, not word lists</Eyebrow>
        <h1 className="mb-4 text-[clamp(1.9rem,4.6vw,2.9rem)] leading-[1.03]">
          Vocabulary
        </h1>
        <p className="measure text-[1.04rem] text-ink-2">
          Word lists don&rsquo;t survive test-day pressure because they store
          words without their neighbours. Everything here stores relationships:
          a phrase, the sentence it lives in, and three near-misses that break a
          real collocation rule.
        </p>
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[0.7rem] font-semibold tracking-[0.1em] text-ink-3 uppercase">
          <span>{deck} cards in deck</span>
          <span>{due} due today</span>
          {due > 0 ? (
            <Link
              href="/practice/vocabulary/review"
              className="text-ink underline"
            >
              Review them →
            </Link>
          ) : null}
        </p>
      </header>

      <VocabSession topic={topic} level={user.profile.level as Level} />
    </>
  );
}
