import { Check, Minus, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Notice, PageHeader, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { AiReport } from "@/components/tests/ai-report";
import { EXERCISE_TYPE_KA, SKILL_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { aiEnabled } from "@/server/ai/claude";
import { getSessionResult, LESSON_PASS } from "@/server/services/learning";
import { nextStep } from "@/server/services/path";

export const metadata: Metadata = { title: "შედეგი" };

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const result = await getSessionResult(user, (await params).id);
  if (!result) notFound();
  const { session, items, bySkill, weak, recommended, path } = result;
  const test = session.testResult;
  const wrong = items.filter((i) => !i.isCorrect && !i.skipped);
  const right = items.filter((i) => i.isCorrect);
  const next = nextStep(path, user.profile.currentLevel);
  const failedLesson = session.kind === "LESSON" && (session.score ?? 0) < LESSON_PASS;
  const again = `/play?kind=${session.kind}${session.refId ? `&ref=${session.refId}` : ""}`;
  const listening = session.kind === "LISTENING" && session.refId;
  const reading = session.kind === "READING" && session.refId;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title={session.titleKa} />
      <section className="cloth rounded-[14px] p-6 text-center sm:p-8">
        <p className="text-6xl font-bold text-white tabular-nums">{session.score}%</p>
        <p className="mt-3 text-lg">სწორი: {right.length}, არასწორი: {wrong.length}{items.some((i) => i.skipped) ? `, გამოტოვებული: ${items.filter((i) => i.skipped).length}` : ""}</p>
        <p className="mt-1 font-semibold text-saffron">+{session.xp} XP</p>
        {test && <p className="mt-3"><Badge tone={test.passed ? "good" : "bad"}>{test.passed ? "ჩაბარებულია" : "ვერ ჩაბარდა"}</Badge></p>}
      </section>
      {failedLesson && <Notice tone="saffron">შემდეგი გაკვეთილის გასახსნელად საჭიროა მინიმუმ {LESSON_PASS}%. გადახედე შეცდომებს და სცადე თავიდან.</Notice>}

      <div className="flex flex-wrap gap-3">
        {listening && <ButtonLink href={`/listening/${listening}#transcript`}>ნახე ტრანსკრიპტი</ButtonLink>}
        {reading && <ButtonLink href={`/reading/${reading}`}>ტექსტზე დაბრუნება</ButtonLink>}
        {!listening && !reading && !failedLesson && next && <ButtonLink href={next.href}>შემდეგი: {next.titleKa}</ButtonLink>}
        <ButtonLink href={again} variant={failedLesson ? "primary" : "secondary"}>სცადე თავიდან</ButtonLink>
        {wrong.length > 0 && <ButtonLink href="/play?kind=MISTAKES" variant="secondary">შეცდომებზე მუშაობა</ButtonLink>}
      </div>

      {bySkill.length > 1 && (
        <Section title="შედეგი უნარების მიხედვით">
          <ul className="card space-y-4 p-5">
            {bySkill.map((s) => (
              <li key={s.skill}>
                <div className="mb-1.5 flex justify-between"><span>{SKILL_KA[s.skill]}</span><span className="text-muted tabular-nums">{s.correct} / {s.total}</span></div>
                <ProgressBar value={s.percent} label={SKILL_KA[s.skill]} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {test && (
        <Section title="შენი ანგარიში">
          <div className="card space-y-4 p-5">
            <p>{weak.length > 0 ? <>სუსტი მხარე: <strong>{weak.map((s) => SKILL_KA[s]).join(", ")}</strong>.</> : "სუსტი მხარე ამ ტესტში არ გამოჩნდა."}</p>
            {recommended.length > 0 && (
              <div>
                <h3 className="font-semibold">რეკომენდებული გაკვეთილები</h3>
                <ul className="mt-2 space-y-1">{recommended.map((l) => <li key={l.id}><Link href={`/learn/lesson/${l.id}`} className="text-primary underline underline-offset-4">{l.titleKa}</Link> <span className="text-muted">({SKILL_KA[l.focus]})</span></li>)}</ul>
              </div>
            )}
            <AiReport sessionId={session.id} initial={test.reportKa} enabled={aiEnabled()} />
          </div>
        </Section>
      )}

      <Section title="პასუხები">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="card p-4">
              <div className="flex gap-3">
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${i.skipped ? "bg-sunken" : i.isCorrect ? "bg-good-soft text-good" : "bg-bad-soft text-bad"}`}>
                  {i.skipped ? <Minus className="size-4" aria-label="გამოტოვებული" /> : i.isCorrect ? <Check className="size-4" aria-label="სწორი" /> : <X className="size-4" aria-label="არასწორი" />}
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm text-muted">{EXERCISE_TYPE_KA[i.type]}</p>
                  {i.prompt && <p className="font-medium whitespace-pre-line">{i.prompt}</p>}
                  {!i.isCorrect && !i.skipped && <p>შენი პასუხი: <span className="text-bad">{i.response || "არ გიპასუხია"}</span></p>}
                  {(!i.isCorrect || i.score < 100) && i.correctAnswer && <p>სწორი პასუხი: <strong>{i.correctAnswer}</strong></p>}
                  {i.explanationKa && <p className="text-muted">{i.explanationKa}</p>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
