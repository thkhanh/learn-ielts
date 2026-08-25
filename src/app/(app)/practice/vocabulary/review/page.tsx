import type { Metadata } from "next";
import Link from "next/link";
import { ReviewSession } from "@/components/vocab/review-session";
import { Eyebrow } from "@/components/ui";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Review" };
export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  await requireUser();

  return (
    <>
      <p className="mb-6">
        <Link
          href="/practice/vocabulary"
          className="font-mono text-[0.7rem] font-semibold tracking-[0.1em] text-ink-2 uppercase no-underline hover:text-ink"
        >
          ← Vocabulary
        </Link>
      </p>

      <header className="mb-8 border-b-2 border-ink pb-6">
        <Eyebrow>Ten minutes · every day · never skipped</Eyebrow>
        <h1 className="mb-4 text-[clamp(1.9rem,4.6vw,2.9rem)] leading-[1.03]">
          Today&rsquo;s review
        </h1>
        <p className="measure text-[1.04rem] text-ink-2">
          Read the sentence, recall the missing phrase, then grade yourself
          honestly. Grading everything &ldquo;easy&rdquo; only pushes the
          reckoning further out.
        </p>
      </header>

      <ReviewSession />
    </>
  );
}
