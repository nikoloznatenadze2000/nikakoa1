import { Check, ClipboardCheck, Hourglass, Lock, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, FilterLinks, Notice, PageHeader, ProgressBar } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { SKILL_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { getLearningPath, type LessonState, type PathLesson } from "@/server/services/path";

export const metadata: Metadata = { title: "სასწავლო გზა" };

const STATE: Record<LessonState, { icon: typeof Check; look: string; label: string }> = {
  completed: { icon: Check, look: "bg-good text-surface", label: "დასრულებული" },
  open: { icon: Play, look: "bg-saffron text-[#2b1a00]", label: "ღია" },
  locked: { icon: Lock, look: "bg-sunken text-muted", label: "ჩაკეტილი" },
  soon: { icon: Hourglass, look: "bg-sunken text-muted", label: "მზადდება" },
};

function LessonRow({ lesson }: { lesson: PathLesson }) {
  const { icon: Icon, look, label } = STATE[lesson.state];
  const body = (
    <>
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${look}`}><Icon className="size-5" aria-label={label} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{lesson.titleKa}</span>
        <span className="block text-[15px] text-muted">{lesson.objectiveKa}</span>
      </span>
      <span className="hidden shrink-0 text-right text-sm text-muted sm:block">
        {SKILL_KA[lesson.focus]}
        <span className="block">{lesson.state === "completed" ? `${lesson.bestScore}%` : lesson.state === "soon" ? "მზადდება" : `${lesson.minutes} წთ`}</span>
      </span>
    </>
  );
  const row = "flex items-center gap-4 px-4 py-3";
  return lesson.state === "open" || lesson.state === "completed" ? (
    <Link href={`/learn/lesson/${lesson.id}`} className={`${row} transition-colors hover:bg-primary-soft`}>{body}</Link>
  ) : (
    <div className={row}>{body}</div>
  );
}

export default async function LearnPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requireUser();
  const [path, query] = await Promise.all([getLearningPath(user), searchParams]);
  const level = path?.levels.find((l) => l.cefr === query.level) ?? path?.levels.find((l) => l.cefr === user.profile.currentLevel) ?? path?.levels[0];
  if (!path || !level) return <EmptyState title="კურსი ჯერ არ არის გამოქვეყნებული">ადმინისტრატორი მალე დაამატებს მასალას.</EmptyState>;
  const current = level.units.find((u) => u.unlocked && u.lessons.some((l) => l.state === "open")) ?? level.units.find((u) => u.exam?.unlocked && !u.exam.passed);

  return (
    <>
      <PageHeader title="სასწავლო გზა">{level.descriptionKa}</PageHeader>
      <FilterLinks label="დონეები" items={path.levels.map((l) => ({ href: `/learn?level=${l.cefr}`, label: `${l.cefr} ${l.titleKa}`, active: l.cefr === level.cefr }))} />

      <div className="my-6 flex items-center gap-4">
        <ProgressBar value={level.done} max={level.total} label={`${level.cefr} პროგრესი`} tone="good" />
        <span className="shrink-0 text-sm text-muted tabular-nums">{level.done} / {level.total} გაკვეთილი</span>
      </div>
      {level.needsPremium && <div className="mb-6"><Notice tone="saffron">ეს დონე პრემიუმ გეგმაშია. <Link href="/settings#plan" className="font-semibold underline">ნახე გეგმები</Link></Notice></div>}
      {level.total === 0 && <div className="mb-6"><Notice>ამ დონის გაკვეთილები მზადდება. მანამდე ივარჯიშე <Link href={`/grammar?level=${level.cefr}`} className="font-semibold underline">გრამატიკაში</Link> და <Link href={`/reading?level=${level.cefr}`} className="font-semibold underline">კითხვაში</Link>.</Notice></div>}

      <ol className="space-y-4">
        {level.units.map((unit) => {
          const done = unit.lessons.filter((l) => l.state === "completed").length;
          return (
            <li key={unit.id}>
              <details className="card overflow-hidden" open={unit.id === current?.id}>
                <summary className="flex items-center gap-4 p-4 sm:p-5">
                  <span className={`grid size-12 shrink-0 rotate-45 place-items-center rounded-lg text-lg font-bold ${unit.unlocked ? "bg-cloth text-white" : "bg-sunken text-muted"}`}><span className="-rotate-45">{unit.order + 1}</span></span>
                  <span className="min-w-0 flex-1 pl-2">
                    <span className="block text-lg leading-snug font-bold">{unit.titleKa}</span>
                    <span className="block text-muted" lang="en">{unit.titleEn}</span>
                  </span>
                  <span className="shrink-0 text-sm text-muted tabular-nums">{done} / {unit.lessons.length}</span>
                </summary>
                <div className="divide-y divide-line border-t border-line">
                  {unit.lessons.map((lesson) => <LessonRow key={lesson.id} lesson={lesson} />)}
                  {unit.exam && (
                    <div className="flex flex-wrap items-center gap-4 bg-sunken px-4 py-3">
                      <ClipboardCheck className="mx-2 size-6 text-primary" aria-hidden />
                      <span className="flex-1 font-semibold">თავის გამოცდა</span>
                      {unit.exam.passed ? <Badge tone="good">ჩაბარებულია</Badge> : unit.exam.unlocked ? <ButtonLink size="sm" href={`/tests/${unit.exam.id}`}>გამოცდის დაწყება</ButtonLink> : <span className="text-sm text-muted">იხსნება ხუთივე გაკვეთილის შემდეგ</span>}
                    </div>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      {level.exam && (
        <section className="cloth mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[14px] p-6">
          <div>
            <h2 className="text-xl font-bold text-white">{level.cefr} დონის გამოცდა</h2>
            <p className="mt-1">{level.exam.passed ? "ჩაბარებულია." : level.exam.unlocked ? "ყველა თავი დასრულებულია. შეგიძლია ჩააბარო." : "იხსნება ყველა თავის დასრულების შემდეგ."}</p>
          </div>
          {level.exam.unlocked && !level.exam.passed && <ButtonLink variant="saffron" href={`/tests/${level.exam.id}`}>გამოცდის დაწყება</ButtonLink>}
        </section>
      )}
    </>
  );
}
