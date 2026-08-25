"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthHeading, Notice } from "@/components/auth-shell";
import { Button, Field, inputClass } from "@/components/ui";

const MIN_LENGTH = 10;

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    // Checked here rather than by the browser so the message reads like ours.
    if (newPassword !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    if (newPassword.length < MIN_LENGTH) {
      setError(`Use at least ${MIN_LENGTH} characters.`);
      return;
    }

    setBusy(true);
    const result = await authClient.resetPassword({ newPassword, token });
    setBusy(false);

    if (result.error) {
      setError(
        result.error.message ??
          "That link is no longer valid. Ask for a new one.",
      );
      return;
    }

    // Resetting invalidates every existing session, so this is a fresh sign-in.
    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <div>
        <AuthHeading title="Password changed">
          You&rsquo;re signed out everywhere else. Sign in with the new password
          and the plan picks up where it was.
        </AuthHeading>
        <Button onClick={() => router.push("/sign-in")} className="w-full">
          Go to sign in
        </Button>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading title="Set a new password">
        Pick something you haven&rsquo;t used elsewhere. This also signs out any
        other device still holding a session.
      </AuthHeading>

      <form onSubmit={onSubmit} className="grid gap-4">
        <Field label="New password" hint={`At least ${MIN_LENGTH} characters.`}>
          <input
            name="password"
            type="password"
            required
            autoFocus
            minLength={MIN_LENGTH}
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>

        <Field label="Confirm new password">
          <input
            name="confirm"
            type="password"
            required
            minLength={MIN_LENGTH}
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>

        {error ? <Notice>{error}</Notice> : null}

        <Button type="submit" disabled={busy} className="mt-1 w-full">
          {busy ? "Saving…" : "Save new password"}
        </Button>
      </form>

      <p className="mt-6 text-center text-[0.85rem] text-ink-3">
        <Link href="/sign-in" className="text-ink underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
