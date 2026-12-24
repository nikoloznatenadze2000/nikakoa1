"use client";

import { Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Notice, Textarea } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { countWords } from "@/lib/grading";
import { useAction } from "@/lib/use-action";
import type { TaskView } from "@/server/services/exam";
import { TaskFields, type Answers } from "./task-fields";

interface Draft {
  answers: Record<string, Answers>;
  essay: string;
}

const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

/** The whole paper against the clock. The server keeps the starting time; the answers wait in this browser. */
export function MockExam({ id, msLeft, title, tasks, essay }: { id: string; msLeft: number; title: string; tasks: TaskView[]; essay: { topic: string; min: number; max: number } }) {
  const router = useRouter();
  const key = `mock:${id}`;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [left, setLeft] = useState(msLeft);
  const [current, setCurrent] = useState(1);
  const [asking, setAsking] = useState(false);
  const { busy, error, run } = useAction();
  const sent = useRef(false);

  useEffect(() => {
    const empty: Draft = { answers: Object.fromEntries(tasks.map((t) => [t.n, t.items.map(() => null)])), essay: "" };
    const saved = localStorage.getItem(key);
    // The answers live in this browser, so they can only be restored after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(saved ? (JSON.parse(saved) as Draft) : empty);
    // Only the first render of an exam restores; later refreshes bring the same tasks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const end = Date.now() + msLeft;
    const timer = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000);
    return () => clearInterval(timer);
  }, [msLeft]);

  const finish = useCallback(
    () => run(async () => {
      const result = await api<{ id: string | null }>("/api/exam/mock", { method: "PATCH", body: { id, ...draft } });
      localStorage.removeItem(key);
      router.replace(result.id ? `/exam/mock/${result.id}` : "/exam");
      // The header still shows the XP and streak from before the exam.
      router.refresh();
      await new Promise(() => {});
    }),
    [draft, id, key, router, run],
  );

  const over = left === 0;
  useEffect(() => {
    if (!over || !draft || sent.current) return;
    sent.current = true;
     
    void finish();
  }, [over, draft, finish]);

  if (!draft) return null;

  function change(next: Draft) {
    setDraft(next);
    localStorage.setItem(key, JSON.stringify(next));
  }
  function go(n: number) {
    setCurrent(n);
    setAsking(false);
    window.scrollTo({ top: 0 });
  }
  const missing = (t: TaskView) => (t.items.length ? draft.answers[t.n]!.filter((a) => a === null).length : draft.essay.trim() ? 0 : 1);
  const open = tasks.reduce((sum, t) => sum + (t.items.length ? missing(t) : 0), 0);
  const words = countWords(draft.essay);
  const low = left < 10 * 60_000;

  return (
    <div>
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2">
          <p role="timer" aria-label="დარჩენილი დრო" className={`flex items-center gap-2 text-lg font-bold tabular-nums ${low ? "text-bad" : ""}`}><Timer className="size-5" aria-hidden />{clock(left)}</p>
          <Button size="sm" variant="secondary" disabled={busy || over} onClick={() => setAsking(true)}>დასრულება</Button>
          <nav aria-label="დავალებები" className="flex w-full gap-1.5">
            {tasks.map((t) => (
              <button key={t.n} type="button" aria-label={`დავალება ${t.n}: ${t.titleKa}${missing(t) ? "" : ", შევსებულია"}`} aria-current={current === t.n ? "step" : undefined} onClick={() => go(t.n)} className={`min-h-11 flex-1 rounded-lg font-bold ${current === t.n ? "bg-primary text-on-primary" : missing(t) ? "bg-sunken hover:bg-primary-soft" : "bg-good-soft text-good"}`}>{t.n}</button>
            ))}
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <h1 className="sr-only">საცდელი გამოცდა, {title}</h1>
        {asking && !over && (
          <section role="alert" className="card border-saffron p-5">
            <p className="text-lg font-bold">დავასრულოთ გამოცდა?</p>
            <p className="mt-1 text-muted">{open > 0 ? `უპასუხო დაგრჩა ${open} კითხვა. ` : ""}{words === 0 ? "ესე ცარიელია. " : ""}მერე პასუხებს ვეღარ შეცვლი.</p>
            <div className="mt-4 flex flex-wrap gap-3"><Button busy={busy} onClick={() => finish()}>კი, ჩააბარე</Button><Button variant="secondary" onClick={() => setAsking(false)}>გაგრძელება</Button></div>
          </section>
        )}
        {over && !error && <Notice tone="saffron">დრო ამოიწურა. ვაბარებთ შენს პასუხებს.</Notice>}
        {error && <div className="space-y-3"><Notice tone="bad">{error.message}</Notice><Button busy={busy} onClick={() => finish()}>სცადე თავიდან</Button></div>}
        {tasks.map((t) => (
          // Every task stays on the page, so the recording keeps playing while the learner looks at another one.
          <section key={t.n} hidden={current !== t.n} aria-labelledby={`task-${t.n}`} className="space-y-5">
            <div><h2 id={`task-${t.n}`} className="text-xl font-bold">{t.n}. {t.titleKa} <span className="font-medium text-muted">({t.points} ქულა)</span></h2><p className="mt-1 text-muted">{t.aboutKa}</p></div>
            {t.items.length > 0 ? (
              <TaskFields view={t} answers={draft.answers[t.n]!} onAnswer={over || busy ? undefined : (i, value) => change({ ...draft, answers: { ...draft.answers, [t.n]: draft.answers[t.n]!.map((a, at) => (at === i ? value : a)) } })} />
            ) : (
              <>
                <p lang="en" className="card p-5 text-lg font-medium">{essay.topic}</p>
                <Textarea lang="en" rows={14} maxLength={4000} value={draft.essay} disabled={over || busy} onChange={(e) => change({ ...draft, essay: e.target.value })} aria-label="შენი ესე" placeholder="დაიწყე წერა ინგლისურად" className="text-lg" />
                <p className={`tabular-nums ${words >= essay.min && words <= essay.max ? "text-good" : "text-muted"}`}>{words} სიტყვა (საჭიროა {essay.min}-{essay.max})</p>
              </>
            )}
            {t.n < tasks.length ? <Button size="lg" onClick={() => go(t.n + 1)}>შემდეგი დავალება</Button> : <Button size="lg" disabled={busy || over} onClick={() => { setAsking(true); window.scrollTo({ top: 0 }); }}>დასრულება</Button>}
          </section>
        ))}
      </div>
    </div>
  );
}
