"use client";

import { useSyncExternalStore } from "react";
import {
  getThemeServerSnapshot,
  getThemeSnapshot,
  setTheme,
  subscribeTheme,
  type ThemeChoice,
} from "@/lib/theme";

const ORDER: ThemeChoice[] = ["light", "system", "dark"];
const LABEL: Record<ThemeChoice, string> = {
  light: "Light",
  system: "Auto",
  dark: "Dark",
};

export function ThemeToggle() {
  const choice = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );

  return (
    <div
      className="flex border border-rule"
      role="group"
      aria-label="Colour theme"
    >
      {ORDER.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setTheme(c)}
          aria-pressed={choice === c}
          className={
            "px-2 py-1 font-mono text-[0.62rem] font-semibold tracking-[0.08em] uppercase transition-colors " +
            (choice === c ? "bg-ink text-paper" : "text-ink-3 hover:text-ink")
          }
        >
          {LABEL[c]}
        </button>
      ))}
    </div>
  );
}
