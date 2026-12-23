export const MAX_HEARTS = 5;
export const HEART_MINUTES = 30;
const REFILL_MS = HEART_MINUTES * 60_000;

export interface Hearts {
  count: number;
  /** When the next heart arrives; null when all hearts are full. */
  nextAt: Date | null;
}

/** Hearts are stored with the time they were last counted, and grow back one at a time from there. */
export function heartsNow({ hearts, heartsAt }: { hearts: number; heartsAt: Date }, now = new Date()): Hearts {
  const grown = Math.max(0, Math.floor((now.getTime() - heartsAt.getTime()) / REFILL_MS));
  const count = Math.min(MAX_HEARTS, hearts + grown);
  return { count, nextAt: count === MAX_HEARTS ? null : new Date(heartsAt.getTime() + (grown + 1) * REFILL_MS) };
}

/** The row to store after gaining or losing hearts. Time already waited for the next heart is kept. */
export function changeHearts(row: { hearts: number; heartsAt: Date }, delta: number, now = new Date()): { hearts: number; heartsAt: Date } {
  const { count, nextAt } = heartsNow(row, now);
  return {
    hearts: Math.min(MAX_HEARTS, Math.max(0, count + delta)),
    heartsAt: nextAt ? new Date(nextAt.getTime() - REFILL_MS) : now,
  };
}

/** "12 წუთში", rounded up so that it never promises a heart too early. */
export const waitText = (nextAt: Date | string, now = Date.now()) => `${Math.max(1, Math.ceil((new Date(nextAt).getTime() - now) / 60_000))} წუთში`;
