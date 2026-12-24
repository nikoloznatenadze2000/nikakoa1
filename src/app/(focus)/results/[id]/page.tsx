import { Check, Heart, Minus, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Notice, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { Mascot } from "@/components/mascot";
import { AiReport } from "@/components/tests/ai-report";
import { localDay, visibleStreak } from "@/lib/dates";
import { EXERCISE_TYPE_KA, SKILL_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { aiEnabled } from "@/server/ai/claude";
import { EARNS_HEART } from "@/server/services/hearts";
import { getSessionResult, LESSON_PASS } from "@/server/services/learning";

export const metadata: Metadata = { title: "შედეგი" };

export default async function ResultPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ heart?: string }> }) {
  const user = await requireUser();
  const result = await getSessionResult(user, (await params).id);
  if (!result) notFound();
  const { session, items, bySkill, weak, recommended } = result;
  const test = session.testResult;
  const wrong = items.filter((i) => !i.isCorrect && !i.skipped);
  const right = items.filter((i) => i.isCorrect);
  const score = session.score ?? 0;
  const streak = visibleStreak(user.profile, localDay(user.profile.timezone));
  const earned = (await searchParams).heart === "1" && EARNS_HEART.includes(session.kind) && score >= LESSON_PASS && user.tier === "FREE";
  const heading = session.kind === "LESSON" ? (score >= LESSON_PASS ? "გაკვეთილი დასრულდა!" : "თითქმის გამოგივიდა") : test ? "ტესტი დასრულდა" : "ვარჯიში დასრულდა!";
  const failedLesson = session.kind === "LESSON" && score < LESSON_PASS;
  const again = `/play?kind=${session.kind}${session.refId ? `&ref=${session.refId}` : ""}`;
  const certificate = test?.passed && test.assessment?.kind === "LEVEL_EXAM" ? test.assessment.level?.cefr : undefined;
  const listening = session.kind === "LISTENING" && session.refId;
  const reading = session.kind === "READING" && session.refId;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pb-12 sm:px-6">
      <header className="flex min-h-[86dvh] flex-col items-center justify-center gap-5 py-8 text-center">
        <Mascot mood={score >= 80 ? "cheer" : score >= LESSON_PASS ? "happy" : "think"} className="rise size-40" />
        <div>
          <h1 className="text-3xl font-bold">{heading}</h1>
          <p className="mt-2 text-lg text-muted">{session.titleKa}</p>
        </div>
        <dl className="grid w-full max-w-md grid-cols-3 gap-3">
          {[
            { label: "ქულა", value: `${score}%`, look: "border-good text-good" },
            { label: "XP", value: `+${session.xp}`, look: "border-saffron text-saffron-ink" },
            { label: "დღე ზედიზედ", value: streak, look: "border-primary text-primary" },
          ].map((s) => (
            <div key={s.label} className={`flex flex-col-reverse rounded-[14px] border-2 bg-surface px-2 py-4 ${s.look}`}>
              <dt className="text-sm text-muted">{s.label}</dt>
              <dd className="pop text-2xl font-bold tabular-nums sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p>სწორი: {right.length}, არასწორი: {wrong.length}{items.some((i) => i.skipped) ? `, გამოტოვებული: ${items.filter((i) => i.skipped).length}` : ""}</p>
        {test && <Badge tone={test.passed ? "good" : "bad"}>{test.passed ? "ჩაბარებულია" : "ვერ ჩაბარდა"}</Badge>}
        {earned && <p className="flex items-center gap-2 font-semibold"><Heart className="size-5 fill-bad text-bad" aria-hidden />ვარჯიშით ერთი გული დაიბრუნე</p>}
        {failedLesson && <Notice tone="saffron">შემდეგი გაკვეთილის გასახსნელად საჭიროა მინიმუმ {LESSON_PASS}%. გადახედე შეცდომებს და სცადე თავიდან.</Notice>}
        <div className="grid w-full max-w-md gap-2">
          {certificate && <ButtonLink size="lg" variant="saffron" href={`/certificate/${certificate}`}>ნახე შენი სერტიფიკატი</ButtonLink>}
          {listening ? <ButtonLink size="lg" href={`/listening/${listening}#transcript`}>ნახე ტრანსკრიპტი</ButtonLink>
            : reading ? <ButtonLink size="lg" href={`/reading/${reading}`}>ტექსტზე დაბრუნება</ButtonLink>
            : session.kind === "FILM" ? <ButtonLink size="lg" href="/films">სხვა მონაკვეთები</ButtonLink>
            : failedLesson ? <ButtonLink size="lg" href={again}>სცადე თავიდან</ButtonLink>
            : <ButtonLink size="lg" href={session.kind.startsWith("LESSON") || test?.assessmentId ? "/learn" : "/practice"}>გაგრძელება</ButtonLink>}
          <div className="flex flex-wrap justify-center gap-2">
            {!failedLesson && <ButtonLink href={again} variant="ghost">სცადე თავიდან</ButtonLink>}
            {failedLesson && <ButtonLink href="/learn" variant="ghost">სასწავლო გზა</ButtonLink>}
            {wrong.length > 0 && <ButtonLink href="/play?kind=MISTAKES" variant="ghost">შეცდომებზე მუშაობა</ButtonLink>}
          </div>
        </div>
      </header>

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
