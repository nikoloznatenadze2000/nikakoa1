export const PERFECT_BONUS = 10;

/** XP needed to reach a rank grows quadratically: 0, 50, 200, 450, 800 … */
export function rankFor(xp: number): { rank: number; into: number; needed: number } {
  const rank = Math.floor(Math.sqrt(xp / 50)) + 1;
  const floor = 50 * (rank - 1) ** 2;
  return { rank, into: xp - floor, needed: 50 * rank ** 2 - floor };
}

/** Repeating finished material still pays, but only half. */
export function sessionXp(points: number, score: number, repeated: boolean): number {
  const total = points + (score === 100 ? PERFECT_BONUS : 0);
  return repeated ? Math.floor(total / 2) : total;
}
