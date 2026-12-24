import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ActivityChart } from "@/components/charts";
import { EmptyState, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import type { SessionKind, Skill } from "@/generated/prisma/enums";
import { formatDay, formatDuration, localDay } from "@/lib/dates";
import { SKILL_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { weekReview } from "@/server/services/week-review";

export const metadata: Metadata = { title: "კვირის შეჯამება" };

const SHOWN_WORDS = 12;
const SHOWN_MISTAKES = 5;

const KIND_KA: Record<Exclude<SessionKind, "LESSON">, string> = {
  LESSON_TEST: "გაკვეთილის ტესტი",
  GRAMMAR_PRACTICE: "გრამატიკის ვარჯიში",
  GRAMMAR_TEST: "გრამატიკის ტესტი",
  LISTENING: "მოსმენა",
  READING: "კითხვა",
  ASSESSMENT: "ტესტი ან გამოცდა",
  DAILY_QUIZ: "დღის ქვიზი",
  MISTAKES: "შეცდომების გამეორება",
  AI_PRACTICE: "პერსონალური ვარჯიში",
  FILM: "ფილმი",
};

const SKILL_HREF: Record<Skill, string> = { VOCABULARY: "/vocabulary", GRAMMAR: "/grammar", LISTENING: "/listening", READING: "/reading", WRITING: "/writing", SPEAKING: "/speaking" };

const weekHref = (back: number) => (back === 0 ? "/progress/week" : `/progress/week?back=${back}`);
const LINK = "inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline";

function Words({ words }: { words: { id: string; word: string; translationKa: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {words.map((w) => <li key={w.id} className="rounded-[10px] bg-sunken px-3 py-1.5"><span lang="en" className="font-semibold">{w.word}</span> <span className="text-muted">{w.translationKa}</span></li>)}
    </ul>
  );
}

export default async function WeekPage({ searchParams }: { searchParams: Promise<{ back?: string }> }) {
  const user = await requireUser();
  const { back } = await searchParams;
  const week = await weekReview(user, /^\d{1,4}$/.test(back ?? "") ? Number(back) : 0);
  const current = week.weeksBack === 0;
  const learned = week.lessons.length + week.practice.length + week.examTasks + week.words.length > 0;
  const active = learned || week.xp > 0 || week.minutes > 0;
  const review = week.mistakes.length > 0 || week.due > 0 || week.hardWords.length > 0 || week.weakest !== null;

  const stats = [
    { label: "XP", value: week.xp, note: `წინა კვირას: ${week.before.xp}` },
    { label: "სწავლის დრო", value: formatDuration(week.minutes * 60), note: `წინა კვირას: ${formatDuration(week.before.minutes * 60)}` },
    { label: "დღე მიზნით", value: `${week.met} / ${user.profile.weeklyGoalDays}`, note: `წინა კვირას: ${week.before.met}` },
    { label: "ახალი სიტყვა", value: week.words.length, note: `გასამეორებელი: ${week.due}` },
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard" className="text-primary underline-offset-4 hover:underline">მიზნები</Link>
        <div className="mt-3"><PageHeader title="კვირის შეჯამება">{formatDay(week.from)} - {formatDay(week.to)}{current && ", ეს კვირა"}</PageHeader></div>
        <nav aria-label="კვირები" className="flex flex-wrap justify-between gap-x-6">
          {week.hasOlder && <Link href={weekHref(week.weeksBack + 1)} className={LINK}><ChevronLeft className="size-5" aria-hidden />წინა კვირა</Link>}
          {!current && <Link href={weekHref(week.weeksBack - 1)} className={`${LINK} ml-auto`}>შემდეგი კვირა<ChevronRight className="size-5" aria-hidden /></Link>}
        </nav>
      </div>

      {active ? (
        <>
          <dl className="card grid grid-cols-2 gap-px overflow-hidden bg-line md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col bg-surface p-4">
                <dt className="text-sm text-muted">{s.label}</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums">{s.value}</dd>
                <dd className="text-sm text-muted">{s.note}</dd>
              </div>
            ))}
          </dl>
          <div className="card p-5"><ActivityChart days={week.days} goal={user.profile.dailyGoalXp} today={localDay(user.profile.timezone).toISOString().slice(0, 10)} /></div>
        </>
      ) : (
        <EmptyState title={current ? "ეს კვირა ჯერ ცარიელია" : "ამ კვირაში არ გივარჯიშია"} action={current && <ButtonLink href="/learn">დაიწყე გაკვეთილი</ButtonLink>}>
          {current ? "რასაც ისწავლი, აქ გამოჩნდება." : "გადახედე სხვა კვირას."}
        </EmptyState>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-2">
        {learned && (
          <Section title="რა ისწავლე">
            <div className="card divide-y divide-line">
              {week.lessons.length > 0 && (
                <div className="p-5">
                  <h3 className="mb-2 font-semibold">დასრულებული გაკვეთილები: {week.lessons.length}</h3>
                  <ul className="list-disc space-y-1 pl-5">{week.lessons.map((l) => <li key={l.id}><Link href={`/learn/lesson/${l.id}`} className="text-primary underline underline-offset-4">{l.titleKa}</Link></li>)}</ul>
                </div>
              )}
              {week.words.length > 0 && (
                <div className="p-5">
                  <h3 className="mb-3 font-semibold">ახალი სიტყვები: {week.words.length}</h3>
                  <Words words={week.words.slice(0, SHOWN_WORDS)} />
                  {week.words.length > SHOWN_WORDS && <p className="mt-3 text-muted">და კიდევ {week.words.length - SHOWN_WORDS}.</p>}
                </div>
              )}
              {(week.practice.length > 0 || week.examTasks > 0) && (
                <div className="p-5">
                  <h3 className="mb-2 font-semibold">ვარჯიში</h3>
                  <ul className="space-y-1">
                    {week.practice.map((p) => <li key={p.kind} className="flex justify-between gap-4"><span>{KIND_KA[p.kind as Exclude<SessionKind, "LESSON">]}: {p.count}</span><span className="shrink-0 text-muted tabular-nums">საშუალოდ {p.score}%</span></li>)}
                    {week.examTasks > 0 && <li>ეროვნული გამოცდის დავალება: {week.examTasks}</li>}
                  </ul>
                </div>
              )}
            </div>
          </Section>
        )}

        {(active || review) && (
          <Section title="რა გასამეორებელია">
            {review ? (
              <div className="card divide-y divide-line">
                {week.mistakes.length > 0 && (
                  <div className="p-5">
                    <h3 className="mb-2 font-semibold">{current ? "ამ კვირის" : "იმ კვირის"} გაუსწორებელი შეცდომები: {week.mistakes.length}</h3>
                    <ul className="mb-4 space-y-2">{week.mistakes.slice(0, SHOWN_MISTAKES).map((m) => <li key={m.id} className="break-words"><span className="text-muted">{m.prompt}</span>{m.answer && m.answer !== m.prompt && <span className="block font-medium">{m.answer}</span>}</li>)}</ul>
                    <ButtonLink href="/play?kind=MISTAKES">გაიმეორე შეცდომები</ButtonLink>
                  </div>
                )}
                {(week.due > 0 || week.hardWords.length > 0) && (
                  <div className="space-y-3 p-5">
                    <h3 className="font-semibold">სიტყვები</h3>
                    {week.hardWords.length > 0 && <><p className="text-muted">ყველაზე ხშირად გავიწყდება:</p><Words words={week.hardWords} /></>}
                    {week.due > 0 && <><p>დღეს გასამეორებელია {week.due} სიტყვა.</p><ButtonLink href="/vocabulary/review" variant={week.mistakes.length > 0 ? "secondary" : "primary"}>გაიმეორე სიტყვები</ButtonLink></>}
                  </div>
                )}
                {week.weakest && (
                  <div className="p-5">
                    <h3 className="font-semibold">უნარი, რომელსაც მეტი ვარჯიში სჭირდება</h3>
                    <p className="mt-1">{SKILL_KA[week.weakest.skill]}: პასუხების საშუალო ქულა {week.weakest.score}%.</p>
                    <Link href={SKILL_HREF[week.weakest.skill]} className={LINK}>ივარჯიშე<ChevronRight className="size-5" aria-hidden /></Link>
                  </div>
                )}
              </div>
            ) : <p className="card p-5">გასამეორებელი არაფერი დაგრჩა. გააგრძელე სასწავლო გზა.</p>}
          </Section>
        )}
      </div>
    </div>
  );
}
