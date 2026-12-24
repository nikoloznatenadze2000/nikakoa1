"use client";

import { CalendarPlus, Download } from "lucide-react";
import { useState } from "react";
import { Field, Input } from "@/components/ui";
import { buttonClass } from "@/components/ui/button";
import { WEEKDAYS_KA } from "@/lib/dates";
import { googleCalendarLink, REMINDER_DAYS, type ReminderDay } from "@/lib/reminder";

export function ReminderForm({ today, site, timezone }: { today: string; site: string; timezone: string }) {
  const [time, setTime] = useState("19:00");
  const [days, setDays] = useState<ReminderDay[]>([...REMINDER_DAYS]);
  const ready = time !== "" && days.length > 0;
  const toggle = (day: ReminderDay) => setDays(REMINDER_DAYS.filter((d) => (d === day ? !days.includes(d) : days.includes(d))));
  return (
    <div className="card space-y-5 p-5">
      <div className="max-w-40"><Field label="დრო"><Input type="time" required value={time} onChange={(e) => setTime(e.target.value)} /></Field></div>
      <div>
        <p className="mb-1.5 text-[15px] font-medium">დღეები</p>
        <div role="group" aria-label="დღეები" className="flex flex-wrap gap-2">
          {REMINDER_DAYS.map((day, i) => (
            <button key={day} type="button" aria-pressed={days.includes(day)} onClick={() => toggle(day)} className={`min-h-11 min-w-12 rounded-lg px-2 font-medium ${days.includes(day) ? "bg-primary text-on-primary" : "bg-sunken hover:bg-primary-soft"}`}>{WEEKDAYS_KA[i]}</button>
          ))}
        </div>
      </div>
      {ready ? (
        <div className="flex flex-wrap gap-3">
          <a href={googleCalendarLink({ time, days, from: today }, site, timezone)} target="_blank" rel="noreferrer" className={buttonClass("primary", "lg")}><CalendarPlus className="size-5" aria-hidden />Google Calendar</a>
          <a href={`/api/reminder?${new URLSearchParams({ time, days: days.join(",") })}`} className={buttonClass("secondary", "lg")}><Download className="size-5" aria-hidden />iPhone და სხვა კალენდარი</a>
        </div>
      ) : (
        <p className="text-muted">აირჩიე დრო და ერთი დღე მაინც.</p>
      )}
    </div>
  );
}
