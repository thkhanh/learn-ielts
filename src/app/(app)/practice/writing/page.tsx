import type { Metadata } from "next";
import { WritingWorkspace } from "@/components/writing/writing-workspace";
import { Eyebrow } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { weekByNumber } from "@/lib/plan/data";
import { planWeekFor, today } from "@/lib/utils";
import type { Level } from "@/lib/ai/schemas";

export const metadata: Metadata = { title: "Writing Task 2" };
export const dynamic = "force-dynamic";

export default async function WritingPage() {
  const user = await requireUser();
  const weekNumber = planWeekFor(user.profile.planStart, today());
  const week = weekNumber ? weekByNumber(weekNumber) : undefined;
  const topic = week && week.topic !== "Review" ? week.topic : "Education";

  return (
    <>
      <header className="mb-8 border-b-2 border-ink pb-6">
        <Eyebrow>Writing · Task 2 · worth double Task 1</Eyebrow>
        <h1 className="mb-4 text-[clamp(1.9rem,4.6vw,2.9rem)] leading-[1.03]">
          Structure is a shape you can draw
        </h1>
        <p className="measure text-[1.04rem] text-ink-2">
          A fresh prompt on this week&rsquo;s topic, forty minutes on the clock,
          and marking that quotes the descriptor it matched rather than handing
          you a number. Every line edit becomes a tagged row in your error log.
        </p>
      </header>

      <WritingWorkspace topic={topic} level={user.profile.level as Level} />
    </>
  );
}
