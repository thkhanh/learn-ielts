"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/today", label: "Today" },
  { href: "/plan", label: "Plan" },
  { href: "/practice", label: "Practice" },
  { href: "/progress", label: "Progress" },
  { href: "/settings", label: "Settings" },
];

export function Nav({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleSignOut() {
    setBusy(true);
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-5 gap-y-1.5 px-6 py-2.5 font-mono text-[0.72rem] font-medium tracking-[0.09em] uppercase">
        <Link
          href="/today"
          className="mr-auto font-semibold text-write no-underline"
        >
          Band 7
        </Link>

        {LINKS.map((l) => {
          const active =
            pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "border-b py-0.5 no-underline transition-colors",
                active
                  ? "border-ink text-ink"
                  : "border-transparent text-ink-2 hover:border-ink hover:text-ink",
              )}
            >
              {l.label}
            </Link>
          );
        })}

        <ThemeToggle />

        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="text-ink-3 uppercase transition-colors hover:text-ink disabled:opacity-50"
          title={`Signed in as ${name}`}
        >
          {busy ? "…" : "Sign out"}
        </button>
      </div>
    </nav>
  );
}
