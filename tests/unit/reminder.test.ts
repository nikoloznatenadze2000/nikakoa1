import { describe, expect, it } from "vitest";
import { calendarFile, googleCalendarLink, REMINDER_DAYS } from "@/lib/reminder";

const SITE = "https://example.com";
// A Thursday.
const from = "2026-12-24";

describe("a reminder", () => {
  it("starts today and repeats daily", () => {
    const file = calendarFile({ time: "19:00", days: [...REMINDER_DAYS], from }, SITE, "id@linguapro", new Date("2026-12-24T10:00:00Z"));
    const lines = file.replace(/\r\n /g, "").split("\r\n");
    expect(lines).toEqual(expect.arrayContaining(["UID:id@linguapro", "DTSTAMP:20261224T100000Z", "DTSTART:20261224T190000", "DTEND:20261224T191500", "RRULE:FREQ=DAILY", "TRIGGER:PT0M", "URL:https://example.com/learn"]));
    for (const line of file.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  });

  it("waits for the first chosen day, also past midnight and the end of the year", () => {
    const link = new URL(googleCalendarLink({ time: "23:50", days: ["MO", "WE"], from: "2026-12-31" }, SITE, "Asia/Tbilisi"));
    expect(link.searchParams.get("dates")).toBe("20270104T235000/20270105T000500");
    expect(link.searchParams.get("recur")).toBe("RRULE:FREQ=WEEKLY;BYDAY=MO,WE");
    expect(link.searchParams.get("ctz")).toBe("Asia/Tbilisi");
  });
});
