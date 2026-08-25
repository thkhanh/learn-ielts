import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { Card, Eyebrow, SectionHead } from "@/components/ui";
import { SettingsForm } from "@/components/settings-form";
import { requireUser } from "@/lib/session";
import { db, schema } from "@/lib/db";
import { hasApiKey, MODEL } from "@/lib/ai/client";
import { planWeekFor, today } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();

  async function save(formData: FormData) {
    "use server";
    const me = await requireUser();

    const planStart = String(formData.get("planStart") ?? "").trim();
    const testDate = String(formData.get("testDate") ?? "").trim();
    const level = String(formData.get("level") ?? "b2");
    const testType = String(formData.get("testType") ?? "academic");
    const targetBand = Number(formData.get("targetBand") ?? 7.5);
    const dailyMinutes = Number(formData.get("dailyMinutes") ?? 150);

    await db
      .update(schema.profile)
      .set({
        planStart: planStart || null,
        testDate: testDate || null,
        level: ["a2", "b1", "b2", "c1"].includes(level) ? level : "b2",
        testType: testType === "general" ? "general" : "academic",
        targetBand: Number.isFinite(targetBand)
          ? Math.min(9, Math.max(4, targetBand))
          : 7.5,
        dailyMinutes: Number.isFinite(dailyMinutes)
          ? Math.min(480, Math.max(30, Math.round(dailyMinutes)))
          : 150,
        updatedAt: new Date(),
      })
      .where(eq(schema.profile.userId, me.id));

    revalidatePath("/settings");
    revalidatePath("/today");
    revalidatePath("/plan");
  }

  const currentWeek = planWeekFor(user.profile.planStart, today());

  return (
    <>
      <header className="mb-9 border-b-2 border-ink pb-7">
        <Eyebrow>Signed in as {user.email}</Eyebrow>
        <h1 className="mb-4 text-[clamp(2rem,5vw,3.1rem)] leading-[1.03]">
          Settings
        </h1>
        <p className="measure text-[1.06rem] text-ink-2">
          Everything the plan shows you is derived from these five values. The
          start date is the important one — it decides which week you are in and
          which topic your exercises use.
        </p>
      </header>

      <SectionHead index="01 / Your plan" title="Dates, level, and budget">
        <p>
          {currentWeek
            ? `You are currently in week ${currentWeek} of 12.`
            : "No start date set yet, so the plan has no current week."}
        </p>
      </SectionHead>

      <SettingsForm
        action={save}
        profile={{
          planStart: user.profile.planStart,
          testDate: user.profile.testDate,
          level: user.profile.level,
          testType: user.profile.testType,
          targetBand: user.profile.targetBand,
          dailyMinutes: user.profile.dailyMinutes,
        }}
      />

      <section className="pt-14">
        <SectionHead index="02 / Generation" title="How exercises are made">
          <p>
            Exercises and essay marking are generated on demand and stored, so
            every attempt stays reviewable.
          </p>
        </SectionHead>
        <Card skill={hasApiKey() ? "language" : "writing"}>
          <p className="text-[0.95rem]">
            <strong className="font-display">
              {hasApiKey() ? "Connected" : "Not configured"}
            </strong>{" "}
            —{" "}
            {hasApiKey() ? (
              <>
                using model{" "}
                <code className="font-mono text-[0.88rem]">{MODEL}</code>. Change
                it with the{" "}
                <code className="font-mono text-[0.88rem]">ANTHROPIC_MODEL</code>{" "}
                environment variable.
              </>
            ) : (
              <>
                set{" "}
                <code className="font-mono text-[0.88rem]">
                  ANTHROPIC_API_KEY
                </code>{" "}
                in <code className="font-mono text-[0.88rem]">.env.local</code>{" "}
                and restart the dev server. The plan, your deck reviews and the
                error log all work without it.
              </>
            )}
          </p>
        </Card>
      </section>
    </>
  );
}
