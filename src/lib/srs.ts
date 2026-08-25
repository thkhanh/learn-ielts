import { addDays } from "@/lib/utils";

/**
 * SM-2, trimmed to the four buttons a learner actually uses.
 * `again` is a lapse; the rest promote the card.
 */
export type Grade = "again" | "hard" | "good" | "easy";

const QUALITY: Record<Grade, number> = {
  again: 2,
  hard: 3,
  good: 4,
  easy: 5,
};

export interface CardState {
  ease: number;
  intervalDays: number;
  reps: number;
  lapses: number;
}

export interface ScheduledCard extends CardState {
  dueOn: string;
}

export function schedule(
  card: CardState,
  grade: Grade,
  todayIso: string,
): ScheduledCard {
  const q = QUALITY[grade];

  if (q < 3) {
    // Lapse: back to the front of the queue tomorrow, ease knocked down.
    return {
      ease: Math.max(1.3, card.ease - 0.2),
      intervalDays: 0,
      reps: 0,
      lapses: card.lapses + 1,
      dueOn: addDays(todayIso, 1),
    };
  }

  const ease = Math.max(
    1.3,
    card.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
  );

  const reps = card.reps + 1;
  let intervalDays: number;
  if (reps === 1) intervalDays = 1;
  else if (reps === 2) intervalDays = 6;
  else intervalDays = Math.round(card.intervalDays * ease);

  if (grade === "hard") intervalDays = Math.max(1, Math.round(intervalDays * 0.6));
  if (grade === "easy") intervalDays = Math.round(intervalDays * 1.3);

  // A collocation you have not used in six months is not being learned.
  intervalDays = Math.min(intervalDays, 180);

  return {
    ease,
    intervalDays,
    reps,
    lapses: card.lapses,
    dueOn: addDays(todayIso, intervalDays),
  };
}

export const NEW_CARD: CardState = {
  ease: 2.5,
  intervalDays: 0,
  reps: 0,
  lapses: 0,
};

/** How many new cards to introduce per day. The plan says 15 a week. */
export const NEW_PER_DAY = 3;
export const REVIEW_CAP = 40;
