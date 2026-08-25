"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Notice } from "@/components/auth-shell";
import { Button, Field, inputClass } from "@/components/ui";

/** Where better-auth lands the browser after the link in the mail is clicked. */
export const VERIFY_CALLBACK = "/verify-email";

/**
 * Asks for a fresh confirmation link. Used in two places: under a sign-in that
 * was refused for an unconfirmed address (where the email is already known),
 * and on the verify-email page when the link had expired (where it isn't).
 */
export function ResendVerification({ email }: { email?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function resend(address: string) {
    setError(null);
    setState("busy");
    const result = await authClient.sendVerificationEmail({
      email: address,
      callbackURL: VERIFY_CALLBACK,
    });
    if (result.error) {
      setError(result.error.message ?? "Couldn't send it. Try again shortly.");
      setState("idle");
      return;
    }
    setState("sent");
  }

  if (state === "sent") {
    return <Notice tone="ok">A new confirmation link is on its way.</Notice>;
  }

  if (email) {
    return (
      <div className="grid gap-3">
        {error ? <Notice>{error}</Notice> : null}
        <Button
          variant="outline"
          disabled={state === "busy"}
          onClick={() => resend(email)}
        >
          {state === "busy" ? "Sending…" : "Send a new link"}
        </Button>
      </div>
    );
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const value = String(
          new FormData(event.currentTarget).get("email") ?? "",
        ).trim();
        void resend(value);
      }}
    >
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
      {error ? <Notice>{error}</Notice> : null}
      <Button type="submit" disabled={state === "busy"} className="w-full">
        {state === "busy" ? "Sending…" : "Send a new link"}
      </Button>
    </form>
  );
}
