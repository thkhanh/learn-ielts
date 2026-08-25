"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthHeading, Notice } from "@/components/auth-shell";
import { Button, Field, inputClass } from "@/components/ui";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    const email = String(
      new FormData(event.currentTarget).get("email") ?? "",
    ).trim();

    /**
     * `redirectTo` is where better-auth sends the browser once it has checked
     * the token is still valid — it arrives at /reset-password?token=…
     */
    const result = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });

    setBusy(false);

    if (result.error) {
      setError(
        result.error.message ?? "Couldn't send the email. Try again in a moment.",
      );
      return;
    }

    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div>
        <AuthHeading title="Check your inbox">
          If an account exists for <strong className="text-ink">{sentTo}</strong>
          , a reset link is on its way. It expires in an hour.
        </AuthHeading>

        <p className="mb-7 text-[0.88rem] text-ink-3">
          Nothing after a minute or two? Look in spam, then try again — the
          address has to match the one you signed up with.
        </p>

        <div className="grid gap-3">
          <Button variant="outline" onClick={() => setSentTo(null)}>
            Use a different address
          </Button>
          <Link href="/sign-in" className="text-center text-[0.85rem] text-ink-3 underline">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading title="Forgot your password?">
        Give us the address on the account and we&rsquo;ll email you a link to
        set a new one.
      </AuthHeading>

      <form onSubmit={onSubmit} className="grid gap-4">
        <Field label="Email">
          <input
            name="email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            className={inputClass}
            placeholder="you@example.com"
          />
        </Field>

        {error ? <Notice>{error}</Notice> : null}

        <Button type="submit" disabled={busy} className="mt-1 w-full">
          {busy ? "Sending…" : "Send reset link"}
        </Button>
      </form>

      <p className="mt-6 text-center text-[0.85rem] text-ink-3">
        Remembered it?{" "}
        <Link href="/sign-in" className="text-ink underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
