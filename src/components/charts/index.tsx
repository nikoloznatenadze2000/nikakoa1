"use client";

import { useState } from "react";
import type { Skill } from "@/generated/prisma/enums";
import { WEEKDAYS_KA, formatDay } from "@/lib/dates";
import { SKILL_KA, SKILLS } from "@/lib/labels";

export function Ring({ value, max, size = 132, label, children }: { value: number; max: number; size?: number; label: string; children: React.ReactNode }) {
  const share = max > 0 ? Math.min(1, value / max) : 0;
  const r = 52;
  const length = 2 * Math.PI * r;
  return (
    <div role="img" aria-label={label} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--sunken)" strokeWidth="11" />
        {share > 0 && <circle cx="60" cy="60" r={r} fill="none" stroke="var(--saffron)" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${length * share} ${length}`} className="transition-[stroke-dasharray] duration-700" />}
      </svg>
      <div className="text-center">{children}</div>
    </div>
  );
}

interface Day {
  day: string;
  xp: number;
  minutes: number;
}

/** XP per day with the daily goal as a reference line. One series, so the title names it and no legend is needed. */
export function ActivityChart({ days, goal, today }: { days: Day[]; goal: number; today: string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(goal * 1.25, ...days.map((d) => d.xp), 10);
  const weekly = days.length === 7;
  const shown = active === null ? null : days[active]!;
  const dateLabel = (d: Day) => formatDay(new Date(d.day));

  return (
    <figure>
      <div className="mb-2 min-h-6 text-sm text-muted" aria-live="polite">
        {shown ? <span><strong className="text-ink">{dateLabel(shown)}</strong>: {shown.xp} XP, {shown.minutes} წთ</span> : <span>დღის მიზანი: {goal} XP</span>}
      </div>
      <div className="relative h-44" onMouseLeave={() => setActive(null)}>
        <div className="absolute inset-x-0 border-t border-dashed border-control" style={{ bottom: `${(goal / top) * 100}%` }} aria-hidden />
        <div className="absolute inset-0 flex items-end border-b border-line">
          {days.map((d, i) => (
            <button
              key={d.day}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`${dateLabel(d)}: ${d.xp} XP, ${d.minutes} წუთი`}
              className="group flex h-full flex-1 items-end justify-center px-[1px]"
            >
              <span
                className={`block w-full max-w-9 rounded-t-[4px] transition-colors ${active === i ? "bg-primary-hover" : d.xp >= goal ? "bg-primary" : "bg-primary/55"}`}
                style={{ height: d.xp > 0 ? `max(3px, ${(d.xp / top) * 100}%)` : 0 }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex text-center text-[13px] text-muted" aria-hidden>
        {days.map((d, i) => (
          <span key={d.day} className={`flex-1 ${d.day === today ? "font-bold text-ink" : ""}`}>
            {weekly ? WEEKDAYS_KA[i] : i % 7 === 0 ? <span className="block w-0 whitespace-nowrap">{dateLabel(d)}</span> : ""}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** One bar per skill. Skills without data say so instead of showing a zero. */
export function SkillBars({ scores }: { scores: Record<Skill, number | null> }) {
  return (
    <dl className="space-y-4">
      {SKILLS.map((skill) => {
        const score = scores[skill];
        return (
          <div key={skill}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[15px]">
              <dt>{SKILL_KA[skill]}</dt>
              <dd className={score === null ? "text-sm text-muted" : "font-semibold tabular-nums"}>{score === null ? "ჯერ არ არის მონაცემი" : `${score}%`}</dd>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sunken">
              {score !== null && <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(2, score)}%` }} />}
            </div>
          </div>
        );
      })}
    </dl>
  );
}
