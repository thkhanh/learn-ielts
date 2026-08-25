import type { Skill } from "@/lib/plan/types";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** ISO date (YYYY-MM-DD) in the given IANA zone, for day-boundary logic. */
export function today(timeZone = "UTC"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

/** Which plan week (1–12) a date falls in. Clamped; null before the start. */
export function planWeekFor(planStart: string | null, iso: string): number | null {
  if (!planStart) return null;
  const diff = daysBetween(planStart, iso);
  if (diff < 0) return null;
  return Math.min(12, Math.floor(diff / 7) + 1);
}

/** IELTS rounds an average to the nearest half band, .25 and .75 rounding up. */
export function roundBand(n: number): number {
  return Math.round(n * 2) / 2;
}

export function overallBand(
  bands: Array<number | null | undefined>,
): number | null {
  const present = bands.filter((b): b is number => typeof b === "number");
  if (present.length === 0) return null;
  const avg = present.reduce((a, b) => a + b, 0) / present.length;
  return roundBand(avg);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export const SKILL_VAR: Record<Skill, string> = {
  listening: "var(--listen)",
  reading: "var(--read)",
  writing: "var(--write)",
  speaking: "var(--speak)",
  language: "var(--lang)",
};

export function id(): string {
  return crypto.randomUUID();
}
