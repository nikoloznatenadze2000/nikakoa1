"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Notice } from "@/components/ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { api } from "@/lib/api";
import { playSound } from "@/lib/sounds";
import { useAction } from "@/lib/use-action";
import type { ExamCheck, TaskView } from "@/server/services/exam";
import { TaskFields, type Answers } from "./task-fields";

/** One task of an exam paper on its own, checked all at once as in the exam. */
export function ExamTaskForm({ paper, view, nextHref }: { paper: string; view: TaskView; nextHref?: string }) {
  const [answers, setAnswers] = useState<Answers>(() => view.items.map(() => null));
  const [result, setResult] = useState<ExamCheck | null>(null);
  const { busy, error, run } = useAction();
  const top = useRef<HTMLDivElement>(null);
  const open = answers.filter((a) => a === null).length;

  const answer = (index: number, value: string | null) => setAnswers(answers.map((a, i) => (i === index ? value : a)));
  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const checked = await api<ExamCheck>("/api/exam", { body: { paper, task: view.n, answers } });
      setResult(checked);
      playSound("done");
      top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }
  function again() {
    setAnswers(view.items.map(() => null));
    setResult(null);
    top.current?.scrollIntoView({ block: "start" });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div ref={top} className="scroll-mt-20" />
      {result && (
        <Notice tone={result.score * 2 >= result.points ? "good" : "saffron"}><strong className="text-lg">შენი ქულა: {result.score} / {result.points}</strong></Notice>
      )}
      <TaskFields view={view} answers={answers} onAnswer={result ? undefined : answer} result={result} />
      {error && <Notice tone="bad">{error.message}</Notice>}
      {result ? (
        <div className="flex flex-wrap gap-3">
          {nextHref && <ButtonLink size="lg" href={nextHref}>შემდეგი დავალება</ButtonLink>}
          <Button type="button" size="lg" variant="secondary" onClick={again}><RotateCcw className="size-5" aria-hidden />თავიდან</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" busy={busy} disabled={open === view.items.length}>შემოწმება</Button>
          {open > 0 && open < view.items.length && <p className="text-muted">უპასუხო: {open}. გამოცდაზე ცარიელი პასუხი ქულას არ მოგცემს.</p>}
        </div>
      )}
    </form>
  );
}
