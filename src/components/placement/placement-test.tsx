"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Cefr } from "@/generated/prisma/enums";
import { Mascot } from "@/components/mascot";
import { Notice, ProgressBar } from "@/components/ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { api } from "@/lib/api";
import { CEFR_KA, CEFR_ORDER } from "@/lib/labels";
import { afterStep, FIRST_LEVEL, pickQuestions, STEP_QUESTIONS } from "@/lib/placement";
import { useAction } from "@/lib/use-action";

interface Step {
  level: Cefr;
  questions: ReturnType<typeof pickQuestions>;
  index: number;
  right: number;
}

const MAX_QUESTIONS = (CEFR_ORDER.length - 1) * STEP_QUESTIONS;
const startStep = (level: Cefr): Step => ({ level, questions: pickQuestions(level), index: 0, right: 0 });

export function PlacementTest({ allowedLevels }: { allowedLevels: Cefr[] }) {
  const [step, setStep] = useState<Step | null>(null);
  const [answered, setAnswered] = useState(0);
  const [result, setResult] = useState<Cefr | null>(null);

  function start() {
    setResult(null);
    setAnswered(0);
    setStep(startStep(FIRST_LEVEL));
  }

  function answer(choice: string | null) {
    if (!step) return;
    const right = step.right + (choice === step.questions[step.index]!.right ? 1 : 0);
    setAnswered(answered + 1);
    if (step.index + 1 < step.questions.length) return setStep({ ...step, index: step.index + 1, right });
    const next = afterStep(step.level, right);
    if (next.done) setResult(next.level);
    else setStep(startStep(next.level));
  }

  if (result) return <Result level={result} allowedLevels={allowedLevels} onRestart={start} />;
  if (!step) return <Intro onStart={start} />;
  const question = step.questions[step.index]!;
  return <Question key={answered} {...question} position={answered} onAnswer={answer} />;
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 py-10 text-center">
      <Mascot className="size-36" />
      <h1 className="text-3xl font-bold">გავიგოთ შენი დონე</h1>
      <p className="text-lg text-muted">მაქსიმუმ {MAX_QUESTIONS} მოკლე კითხვა. სანამ სწორად პასუხობ, კითხვები რთულდება. თუ პასუხი არ იცი, ნუ გამოიცნობ.</p>
      <div className="mt-2 grid w-full gap-2">
        <Button size="lg" onClick={onStart}>ტესტის დაწყება</Button>
        <ButtonLink size="lg" variant="ghost" href="/learn">ტესტის გარეშე გაგრძელება</ButtonLink>
      </div>
    </div>
  );
}

function Question({ prompt, options, position, onAnswer }: { prompt: string; options: string[]; position: number; onAnswer: (choice: string | null) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Each question is a new screen, so keyboard and screen-reader users start at its top.
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
        <Link href="/learn" aria-label="ტესტიდან გასვლა" className="grid size-11 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-sunken"><X className="size-6" aria-hidden /></Link>
        <ProgressBar value={position} max={MAX_QUESTIONS} label="ნაპასუხები კითხვები" tone="saffron" size="lg" />
        <span className="shrink-0 text-sm text-muted tabular-nums">კითხვა {position + 1}</span>
      </header>
      <div className="rise mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-6 sm:px-6">
        <h1 ref={heading} tabIndex={-1} className="text-lg text-muted outline-none">აირჩიე გამოტოვებული სიტყვა</h1>
        <p lang="en" className="text-2xl leading-relaxed font-bold">{prompt}</p>
        <div role="group" aria-label="პასუხის ვარიანტები" className="grid gap-3 sm:grid-cols-2">
          {options.map((option) => (
            <button key={option} type="button" lang="en" onClick={() => onAnswer(option)} className="min-h-14 rounded-[10px] border-2 border-line bg-surface px-4 py-3 text-left text-[17px] font-medium transition-colors hover:border-control">{option}</button>
          ))}
        </div>
        <Button variant="ghost" size="lg" onClick={() => onAnswer(null)}>არ ვიცი</Button>
      </div>
    </div>
  );
}

function Result({ level, allowedLevels, onRestart }: { level: Cefr; allowedLevels: Cefr[]; onRestart: () => void }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  // The profile keeps the real level; lessons start at the highest one the plan opens.
  const start = allowedLevels.includes(level) ? level : allowedLevels.at(-1)!;

  async function accept() {
    if (!(await run(() => api("/api/profile", { method: "PATCH", body: { currentLevel: level } })))) return;
    router.replace(`/learn?level=${start}`);
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 py-10 text-center">
      <Mascot mood="cheer" className="rise size-36" />
      <h1 className="text-3xl font-bold">შენი დონეა {level}</h1>
      <p className="text-lg text-muted">{CEFR_KA[level]}. ეს საწყისი წერტილია: თუ გაკვეთილები ადვილი ან რთული მოგეჩვენა, დონე პროფილში შეცვალე.</p>
      {start !== level && <Notice tone="saffron">{level} გაკვეთილები პრემიუმ გეგმაშია, ამიტომ {start}-ით დაიწყებ.</Notice>}
      {error && <Notice tone="bad">{error.message}</Notice>}
      <div className="mt-2 grid w-full gap-2">
        <Button size="lg" busy={busy} onClick={accept}>დავიწყოთ {start}-ით</Button>
        <Button size="lg" variant="ghost" disabled={busy} onClick={onRestart}>ტესტის გამეორება</Button>
      </div>
    </div>
  );
}
