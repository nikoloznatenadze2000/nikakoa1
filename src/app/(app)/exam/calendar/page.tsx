import { Check, ChevronRight, Circle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExamDayForm } from "@/components/exam/exam-day-form";
import { Badge, PageHeader, Section } from "@/components/ui";
import { addDays, daysBetween, formatDay, localDay, weekStart } from "@/lib/dates";
import { examPlan, type PlanWeek } from "@/lib/exam-plan";
import { requireUser } from "@/server/auth/session";
import { examWeek } from "@/server/services/exam";
import { EXAM_PAPERS } from "../../../../../content/exam";

export const metadata: Metadata = { title: "მომზადების კალენდარი" };

const PAPER = EXAM_PAPERS[0]!;
const span = (week: PlanWeek) => `${formatDay(week.start)} - ${formatDay(addDays(week.start, 6))}`;
const iso = (day: Date) => day.toISOString().slice(0, 10);

export default async function ExamCalendarPage() {
  const { id, profile } = await requireUser();
  const today = localDay(profile.timezone);
  const examDay = profile.examDay && profile.examDay >= today ? profile.examDay : null;
  const [week, ...later] = examDay ? examPlan(today, examDay) : [];
  const done = await examWeek(id, profile.timezone, weekStart(today));
  const daysLeft = examDay ? daysBetween(today, examDay) : 0;
  const steps = week
    ? [
        { href: "/learn", label: `ივარჯიშე ${profile.weeklyGoalDays} დღე, ახლა ${Math.min(done.days, profile.weeklyGoalDays)}`, done: done.days >= profile.weeklyGoalDays },
        ...(week.practice ? [{ ...week.practice, done: null }] : []),
        ...(week.task ? [{ href: `/exam/${PAPER.id}/${week.task}`, label: `გამოცდის დავალება ${week.task}: ${PAPER.tasks[week.task - 1]!.titleKa}`, done: done.tasks.has(week.task) }] : []),
        ...(week.mock ? [{ href: `/exam/${PAPER.id}/mock`, label: "სრული საცდელი გამოცდა", done: done.mock }] : []),
        { href: "/exam/essay", label: week.left === 0 ? "გადახედე ესეს ნიმუშებს" : "დაწერე ერთი ესე", done: null },
      ]
    : [];
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/exam" className="text-primary underline-offset-4 hover:underline">ეროვნული გამოცდა</Link>
        <div className="mt-3"><PageHeader title={examDay ? (daysLeft === 0 ? "გამოცდა დღეს არის. წარმატება!" : `გამოცდამდე ${daysLeft} დღეა`) : "მომზადების კალენდარი"}>{examDay ? "თითო კვირას ერთი უნარი და თვეში ერთხელ სრული საცდელი." : "მიუთითე, როდის აბარებ, და გეგმას კვირების მიხედვით შევადგენთ."}</PageHeader></div>
        <ExamDayForm key={examDay ? iso(examDay) : "new"} initial={examDay ? iso(examDay) : ""} min={iso(today)} />
      </div>
      {week && (
        <Section title={`ეს კვირა: ${week.titleKa}`} action={<span className="text-muted">{span(week)}</span>}>
          <p className="mb-3">{week.aboutKa}</p>
          <ul aria-label="ამ კვირის საქმეები" className="card divide-y divide-line">
            {steps.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-primary-soft">
                  {s.done === null ? <ChevronRight className="size-5 shrink-0 text-primary" aria-hidden /> : s.done ? <Check className="size-5 shrink-0 text-good" aria-hidden /> : <Circle className="size-5 shrink-0 text-muted" aria-hidden />}
                  <span className={s.done ? "text-good" : ""}>{s.label}{s.done && <span className="sr-only">, შესრულებულია</span>}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {later.length > 0 && (
        <Section title="შემდეგი კვირები">
          <ol className="card divide-y divide-line px-5">
            {later.map((w) => (
              <li key={w.left} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                <span className="w-32 shrink-0 text-[15px] text-muted">{span(w)}</span>
                <span className="font-medium">{w.titleKa}</span>
                {w.mock && w.left > 1 && <Badge tone="saffron">საცდელი გამოცდა</Badge>}
              </li>
            ))}
          </ol>
        </Section>
      )}
    </div>
  );
}
