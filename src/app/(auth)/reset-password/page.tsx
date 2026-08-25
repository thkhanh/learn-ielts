import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading, Notice } from "@/components/auth-shell";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Reset password" };

/**
 * The link in the email doesn't point here — it points at better-auth's
 * /api/auth/reset-password/<token>, which checks the token is still live and
 * only then redirects here with `?token=…`. A dead link arrives as
 * `?error=INVALID_TOKEN` instead, which is why this page can trust a token it
 * is handed and still has an error branch to render.
 */
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  if (!token) {
    return (
      <div>
        <AuthHeading title="This link has expired">
          Reset links last an hour and work once. Ask for a fresh one and it
          will be in your inbox in a moment.
        </AuthHeading>

        {error ? (
          <div className="mb-6">
            <Notice>
              {error === "INVALID_TOKEN"
                ? "The link was already used, or it timed out."
                : error}
            </Notice>
          </div>
        ) : null}

        <Link href="/forgot-password" className={buttonClass("solid", "w-full")}>
          Send a new link
        </Link>

        <p className="mt-6 text-center text-[0.85rem] text-ink-3">
          <Link href="/sign-in" className="text-ink underline">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}
