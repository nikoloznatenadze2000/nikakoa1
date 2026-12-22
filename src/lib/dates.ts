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

export function nextStreak(streak: number, lastActive: Date | null, today: Date): number {
  if (!lastActive) return 1;
  const gap = daysBetween(lastActive, today);
  if (gap <= 0) return Math.max(1, streak);
  return gap === 1 ? streak + 1 : 1;
}

/** The stored streak goes stale when a day is missed; this is the value to show. */
export function visibleStreak(streak: number, lastActive: Date | null, today: Date): number {
  return lastActive && daysBetween(lastActive, today) <= 1 ? streak : 0;
}

export const WEEKDAYS_KA = ["ორშ", "სამ", "ოთხ", "ხუთ", "პარ", "შაბ", "კვი"];

const MONTHS_KA = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];
export const formatDay = (d: Date) => `${d.getUTCDate()} ${MONTHS_KA[d.getUTCMonth()]}`;

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} წთ`;
  return `${Math.floor(minutes / 60)} სთ ${minutes % 60} წთ`;
}
