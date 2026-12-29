const DAY = 86_400_000;

/** The learner's calendar day, stored as UTC midnight so it maps to a Postgres DATE. */
export function localDay(timezone: string, at = new Date()): Date {
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
  return new Date(`${iso}T00:00:00Z`);
}

export const addDays = (day: Date, days: number) => new Date(day.getTime() + days * DAY);
export const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / DAY);

/** Monday of the week that contains `day`. */
export const weekStart = (day: Date) => addDays(day, -((day.getUTCDay() + 6) % 7));

export interface StreakState {
  streak: number;
  lastActiveDay: Date | null;
  /** The last missed day that was forgiven. */
  streakSavedDay: Date | null;
}

/** One missed day in any seven is forgiven. */
export const SHIELD_DAYS = 7;

export const shieldReady = ({ streakSavedDay }: Pick<StreakState, "streakSavedDay">, missed: Date) =>
  !streakSavedDay || daysBetween(streakSavedDay, missed) >= SHIELD_DAYS;

/** Yesterday was missed, but the streak lives on if the learner studies today. */
export const streakAtRisk = (state: StreakState, today: Date) =>
  state.streak > 0 && state.lastActiveDay !== null && daysBetween(state.lastActiveDay, today) === 2 && shieldReady(state, addDays(today, -1));

/** The streak after studying today. A forgiven day keeps the streak but does not add to it. */
export function nextStreak(state: StreakState, today: Date): Pick<StreakState, "streak" | "streakSavedDay"> {
  const { streak, lastActiveDay, streakSavedDay } = state;
  if (!lastActiveDay) return { streak: 1, streakSavedDay };
  const gap = daysBetween(lastActiveDay, today);
  if (gap <= 0) return { streak: Math.max(1, streak), streakSavedDay };
  if (gap === 1) return { streak: streak + 1, streakSavedDay };
  return streakAtRisk(state, today) ? { streak: streak + 1, streakSavedDay: addDays(today, -1) } : { streak: 1, streakSavedDay };
}

/** The stored streak goes stale once it is lost; this is the value to show. */
export function visibleStreak(state: StreakState, today: Date): number {
  const { streak, lastActiveDay } = state;
  return lastActiveDay && (daysBetween(lastActiveDay, today) <= 1 || streakAtRisk(state, today)) ? streak : 0;
}

export const WEEKDAYS_KA = ["ორშ", "სამ", "ოთხ", "ხუთ", "პარ", "შაბ", "კვი"];

const MONTHS_KA = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];
export const formatDay = (d: Date) => `${d.getUTCDate()} ${MONTHS_KA[d.getUTCMonth()]}`;

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} წთ`;
  return `${Math.floor(minutes / 60)} სთ ${minutes % 60} წთ`;
}

/** The same day of a later month, or that month's last day when it is shorter. */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return result;
}
