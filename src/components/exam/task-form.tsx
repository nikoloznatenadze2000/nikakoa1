"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { AudioPlayer } from "@/components/audio/audio-player";
import { Notice } from "@/components/ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { api } from "@/lib/api";
import { playSound } from "@/lib/sounds";
import { useAction } from "@/lib/use-action";
import type { ExamCheck } from "@/server/services/exam";

interface Props {
  paper: string;
  task: number;
  audio?: string;
  listening: boolean;
  text?: string[];
  lettered?: boolean;
  bank?: string[];
  items: { prompt?: string; options: string[] }[];
  nextHref?: string;
}

/** One task of an exam paper: questions under a text, or gaps inside it. Checked all at once, as in the exam. */
export function ExamTaskForm({ paper, task, audio, listening, text, lettered, bank, items, nextHref }: Props) {
  const [answers, setAnswers] = useState<(string | null)[]>(() => items.map(() => null));
  const [result, setResult] = useState<ExamCheck | null>(null);
  const { busy, error, run } = useAction();
  const top = useRef<HTMLDivElement>(null);
  const open = answers.filter((a) => a === null).length;
  const inText = items.every((i) => i.prompt === undefined);

  const answer = (index: number, value: string | null) => setAnswers(answers.map((a, i) => (i === index ? value : a)));
  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const checked = await api<ExamCheck>("/api/exam", { body: { paper, task, answers } });
      setResult(checked);
      playSound("done");
      top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }
  function again() {
    setAnswers(items.map(() => null));
    setResult(null);
    top.current?.scrollIntoView({ block: "start" });
  }

  const gap = (index: number) => {
    const marked = result?.items[index];
    return (
      <span key={index} className={`mx-0.5 inline-flex max-w-full items-center gap-1 rounded-lg align-middle ${marked ? (marked.correct ? "text-good" : "text-bad") : ""}`}>
        <span className="text-sm font-bold">{index + 1}</span>
        <select aria-label={`გამოტოვებული ადგილი ${index + 1}`} value={answers[index] ?? ""} disabled={result !== null} onChange={(e) => answer(index, e.target.value || null)} className={`min-h-11 max-w-full min-w-0 rounded-lg border bg-surface px-2 font-medium ${marked ? (marked.correct ? "border-good" : "border-bad") : "border-control text-ink"}`}>
          <option value="">...</option>
          {items[index]!.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </span>
    );
  };
  const withGaps = (paragraph: string): ReactNode[] => paragraph.split(/\[(\d+)\]/).map((part, i) => (i % 2 ? gap(Number(part) - 1) : part));

  return (
    <form onSubmit={submit} className="space-y-6">
      <div ref={top} className="scroll-mt-20" />
      {result && (
        <Notice tone={result.score * 2 >= result.points ? "good" : "saffron"}><strong className="text-lg">შენი ქულა: {result.score} / {result.points}</strong></Notice>
      )}
      {listening && (audio ? <AudioPlayer src={audio} label="ჩანაწერი" /> : <Notice tone="bad">ამ ჩანაწერს აუდიო ჯერ არ აქვს.</Notice>)}
      {bank && inText && (
        <ul aria-label="სია" lang="en" className="flex flex-wrap gap-2">
          {bank.map((word) => <li key={word} className={`rounded-lg bg-sunken px-3 py-1.5 font-medium ${answers.includes(word) ? "line-through opacity-60" : ""}`}>{word}</li>)}
        </ul>
      )}
      {text && (
        <div lang="en" className={`card space-y-4 p-5 text-[17px] sm:p-6 ${inText ? "leading-[2.9]" : "leading-relaxed"}`}>
          {text.map((p, i) => <p key={i}>{lettered && <strong className="mr-2 text-primary">{String.fromCharCode(65 + i)}</strong>}{withGaps(p)}</p>)}
        </div>
      )}
      {!inText && (
        <ol className="space-y-5">
          {items.map((item, i) => {
            const marked = result?.items[i];
            return (
              <li key={i}>
                <fieldset disabled={result !== null} className="card p-4 sm:p-5">
                  <legend className="sr-only">{i + 1}. {item.prompt}</legend>
                  <p aria-hidden lang="en" className="text-[17px] font-semibold">{i + 1}. {item.prompt}</p>
                  <div lang="en" className={`mt-3 ${lettered ? "flex flex-wrap gap-2" : "grid gap-2"}`}>
                    {item.options.map((o) => {
                      const chosen = answers[i] === o;
                      const look = marked && o === marked.answer ? "border-good bg-good-soft text-good" : marked && chosen ? "border-bad bg-bad-soft text-bad" : chosen ? "border-primary bg-primary-soft" : "border-control bg-surface hover:border-primary";
                      return (
                        <label key={o} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] border px-3 py-2 has-focus-visible:outline-2 ${look}`}>
                          <input type="radio" name={`q${i}`} checked={chosen} onChange={() => answer(i, o)} className={lettered ? "sr-only" : "size-4 shrink-0 accent-[var(--primary)]"} />
                          <span className={lettered ? "min-w-4 text-center font-semibold" : ""}>{o}</span>
                        </label>
                      );
                    })}
                  </div>
                  {marked && <p className="mt-3 text-[15px] text-muted">{marked.note}</p>}
                </fieldset>
              </li>
            );
          })}
        </ol>
      )}
      {result && inText && (
        <section>
          <h2 className="mb-3 text-lg font-bold">ახსნა</h2>
          <ol className="card divide-y divide-line px-5">
            {result.items.map((r, i) => (
              <li key={i} className="py-3">
                <p><span className="font-bold">{i + 1}.</span> <strong lang="en" className="text-good">{r.answer}</strong>{!r.correct && <span className="ml-2 text-bad">შენი პასუხი: {answers[i] ? <span lang="en">{answers[i]}</span> : "ცარიელი"}</span>}</p>
                <p className="mt-0.5 text-[15px] text-muted">{r.note}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {error && <Notice tone="bad">{error.message}</Notice>}
      {result ? (
        <div className="flex flex-wrap gap-3">
          {nextHref && <ButtonLink size="lg" href={nextHref}>შემდეგი დავალება</ButtonLink>}
          <Button type="button" size="lg" variant="secondary" onClick={again}><RotateCcw className="size-5" aria-hidden />თავიდან</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" busy={busy} disabled={open === items.length}>შემოწმება</Button>
          {open > 0 && open < items.length && <p className="text-muted">უპასუხო: {open}. გამოცდაზე ცარიელი პასუხი ქულას არ მოგცემს.</p>}
        </div>
      )}
    </form>
  );
}
