"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthHeading, Notice } from "@/components/auth-shell";
import {
  ResendVerification,
  VERIFY_CALLBACK,
} from "@/components/resend-verification";
import { Button, Field, inputClass } from "@/components/ui";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /** Set when the account exists but the address hasn't been confirmed yet. */
  const [unverified, setUnverified] = useState<string | null>(null);
  /** Set after a successful sign-up: no session yet, the link is in the post. */
  const [pending, setPending] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setUnverified(null);
    setBusy(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();

    const result =
      mode === "sign-up"
        ? await authClient.signUp.email({
            email,
            password,
            name,
            callbackURL: VERIFY_CALLBACK,
          })
        : await authClient.signIn.email({
            email,
            password,
            callbackURL: VERIFY_CALLBACK,
          });

    if (result.error) {
      setBusy(false);
      // Signing in with an unconfirmed address already re-sent the link, so
      // this is a nudge to go and look, not a dead end.
      if (result.error.code === "EMAIL_NOT_VERIFIED") {
        setUnverified(email);
        return;
      }
      setError(result.error.message ?? "Something went wrong. Try again.");
      return;
    }

    // With email verification on, sign-up creates no session — the account
    // isn't usable until the link is clicked.
    if (mode === "sign-up") {
      setBusy(false);
      setPending(email);
      return;
    }

    router.push("/today");
    router.refresh();
  }

  if (pending) {
    return (
      <div>
        <AuthHeading title="Confirm your email">
          We sent a link to{" "}
          <strong className="text-ink">{pending}</strong>. Click it and you
          land straight in the plan.
        </AuthHeading>
        <p className="mb-7 text-[0.88rem] text-ink-3">
          Nothing after a minute? Check spam, then send another.
        </p>
        <ResendVerification email={pending} />
      </div>
    );
  }

  return (
    <div>
      <AuthHeading
        title={mode === "sign-up" ? "Start the twelve weeks" : "Welcome back"}
      >
        {mode === "sign-up"
          ? "One account holds your plan, your error log, your collocation deck and every essay you write."
          : "Pick up where the plan left off."}
      </AuthHeading>

      <form onSubmit={onSubmit} className="grid gap-4">
        {mode === "sign-up" ? (
          <Field label="Name">
            <input
              name="name"
              required
              autoComplete="name"
              className={inputClass}
              placeholder="Khanh"
            />
          </Field>
        ) : null}

        <Field label="Email">
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputClass}
            placeholder="you@example.com"
          />
        </Field>

        <Field
          label="Password"
          hint={mode === "sign-up" ? "At least 10 characters." : undefined}
        >
          <input
            name="password"
            type="password"
            required
            minLength={mode === "sign-up" ? 10 : 1}
            autoComplete={
              mode === "sign-up" ? "new-password" : "current-password"
            }
            className={inputClass}
          />
        </Field>

        {mode === "sign-in" ? (
          <p className="-mt-2 text-right text-[0.82rem]">
            <Link href="/forgot-password" className="text-ink-3 underline hover:text-ink">
              Forgot your password?
            </Link>
          </p>
        ) : null}

        {error ? <Notice>{error}</Notice> : null}

        <Button type="submit" disabled={busy} className="mt-1 w-full">
          {busy
            ? "Working…"
            : mode === "sign-up"
              ? "Create account"
              : "Sign in"}
        </Button>
      </form>

      {unverified ? (
        <div className="mt-5 grid gap-3">
          <Notice>
            This address hasn&rsquo;t been confirmed yet. We&rsquo;ve just sent
            the link again — click it and you&rsquo;re in.
          </Notice>
          <ResendVerification email={unverified} />
        </div>
      ) : null}

      <p className="mt-6 text-center text-[0.85rem] text-ink-3">
        {mode === "sign-up" ? (
          <>
            Already have an account?{" "}
            <Link href="/sign-in" className="text-ink underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            No account yet?{" "}
            <Link href="/sign-up" className="text-ink underline">
              Create one
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
