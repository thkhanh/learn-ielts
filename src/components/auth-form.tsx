"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button, Field, inputClass } from "@/components/ui";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();

    const result =
      mode === "sign-up"
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });

    if (result.error) {
      setError(result.error.message ?? "Something went wrong. Try again.");
      setBusy(false);
      return;
    }

    router.push("/today");
    router.refresh();
  }

  return (
    <div>
      <h1 className="mb-2 text-[2.1rem] leading-[1.05]">
        {mode === "sign-up" ? "Start the twelve weeks" : "Welcome back"}
      </h1>
      <p className="mb-7 text-[0.95rem] text-ink-2">
        {mode === "sign-up"
          ? "One account holds your plan, your error log, your collocation deck and every essay you write."
          : "Pick up where the plan left off."}
      </p>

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

        {error ? (
          <p
            role="alert"
            className="border-l-[3px] border-bad bg-card px-3 py-2 text-[0.88rem] text-ink-2"
          >
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={busy} className="mt-1 w-full">
          {busy
            ? "Working…"
            : mode === "sign-up"
              ? "Create account"
              : "Sign in"}
        </Button>
      </form>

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
