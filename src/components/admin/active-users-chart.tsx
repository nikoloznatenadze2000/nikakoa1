"use client";

import { useState } from "react";
import { formatDay } from "@/lib/dates";

/** Learners who earned XP, per day. One series: the heading names it. */
export function ActiveUsersChart({ days }: { days: { day: string; users: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(4, ...days.map((d) => d.users));
  const shown = days[active ?? days.length - 1]!;
  const label = (day: string) => formatDay(new Date(day));
  return (
    <figure>
      <p className="mb-2 text-sm text-muted" aria-live="polite"><strong className="text-ink">{label(shown.day)}</strong>: {shown.users} მოსწავლე</p>
      <div className="flex h-40 items-end border-b border-line" onMouseLeave={() => setActive(null)}>
        {days.map((d, i) => (
          <button key={d.day} type="button" aria-label={`${label(d.day)}: ${d.users} მოსწავლე`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="flex h-full flex-1 items-end px-px">
            <span className={`block w-full rounded-t-[4px] ${active === i ? "bg-primary-hover" : "bg-primary"}`} style={{ height: d.users > 0 ? `max(3px, ${(d.users / top) * 100}%)` : 0 }} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex text-[13px] text-muted" aria-hidden>
        {days.map((d, i) => <span key={d.day} className="flex-1">{i % 7 === 0 && <span className="block w-0 whitespace-nowrap">{label(d.day)}</span>}</span>)}
      </div>
    </figure>
  );
}
