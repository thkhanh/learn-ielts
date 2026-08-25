import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthHeading, Notice } from "@/components/auth-shell";
import { ResendVerification } from "@/components/resend-verification";
import { buttonClass } from "@/components/ui";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Confirm your email" };

const MESSAGES: Record<string, string> = {
  TOKEN_EXPIRED: "That confirmation link has expired.",
  INVALID_TOKEN: "That confirmation link isn't valid any more.",
  USER_NOT_FOUND: "No account matches that link.",
};

/**
 * Where the confirmation link lands. better-auth verifies the token on its own
 * route first: on success it signs the user in and redirects here clean, on
 * failure it redirects here with `?error=…`.
 */
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  if (!error) {
    const session = await getSession();
    // autoSignInAfterVerification means the cookie is already set — go straight
    // in rather than making a confirmed user type their password again.
    if (session?.user) redirect("/today");

    return (
      <div>
        <AuthHeading title="Email confirmed">
          Your address is verified. Sign in and the twelve weeks start.
        </AuthHeading>
        <Link href="/sign-in" className={buttonClass("solid", "w-full")}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading title="Link didn’t work">
        {MESSAGES[error] ?? "That confirmation link couldn't be used."} Enter
        your address and we&rsquo;ll send another.
      </AuthHeading>

      <div className="mb-6">
        <Notice>Confirmation links last 24 hours and work once.</Notice>
      </div>

      <ResendVerification />

      <p className="mt-6 text-center text-[0.85rem] text-ink-3">
        <Link href="/sign-in" className="text-ink underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
