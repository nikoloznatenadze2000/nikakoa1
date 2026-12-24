/** Two-letter weekday codes of the calendar standard, Monday first. */
export const REMINDER_DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"] as const;
export type ReminderDay = (typeof REMINDER_DAYS)[number];

export interface Reminder {
  /** HH:MM on the learner's own clock. */
  time: string;
  days: ReminderDay[];
  /** YYYY-MM-DD, the learner's today. */
  from: string;
}

const TITLE = "LinguaPro: ინგლისურის დრო";
const TEXT = "10 წუთი საკმარისია. გახსენი და გააგრძელე:";
const MINUTES = 15;

const stamp = (at: Date) => at.toISOString().slice(0, 19).replace(/[-:]/g, "");
const rule = (days: ReminderDay[]) => (days.length === 7 ? "FREQ=DAILY" : `FREQ=WEEKLY;BYDAY=${days.join(",")}`);

/** The first chosen day from today on. Written without a time zone, so 19:00 stays 19:00 wherever the phone is. */
function firstEvent({ time, days, from }: Reminder) {
  const start = new Date(`${from}T${time}:00Z`);
  while (!days.includes(REMINDER_DAYS[(start.getUTCDay() + 6) % 7]!)) start.setUTCDate(start.getUTCDate() + 1);
  return { start: stamp(start), end: stamp(new Date(start.getTime() + MINUTES * 60_000)) };
}

export function googleCalendarLink(reminder: Reminder, site: string, timezone: string): string {
  const { start, end } = firstEvent(reminder);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: TITLE, details: `${TEXT} ${site}/learn`, dates: `${start}/${end}`, recur: `RRULE:${rule(reminder.days)}`, ctz: timezone })}`;
}

/** Lines of a calendar file may hold 75 bytes; the rest continues after a space. */
function fold(line: string): string {
  const parts: string[] = [];
  let part = "";
  for (const char of line) {
    if (Buffer.byteLength(part + char) > (parts.length ? 74 : 75)) {
      parts.push(part);
      part = "";
    }
    part += char;
  }
  return [...parts, part].join("\r\n ");
}

/** A calendar file for iPhone, Outlook and others. `id` stays the same for a learner, so a new file replaces the old reminder. */
export function calendarFile(reminder: Reminder, site: string, id: string, now = new Date()): string {
  const { start, end } = firstEvent(reminder);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LinguaPro//Reminder//KA",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${id}`,
    `DTSTAMP:${stamp(now)}Z`,
    `SEQUENCE:${Math.floor(now.getTime() / 1000)}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `RRULE:${rule(reminder.days)}`,
    `SUMMARY:${TITLE}`,
    `DESCRIPTION:${TEXT} ${site}/learn`,
    `URL:${site}/learn`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${TITLE}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].map(fold).join("\r\n");
}
