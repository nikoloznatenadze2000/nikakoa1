"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";
import { Marked } from "@/components/reading-rules/marked";
import { Notice, ProgressBar, Section } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { ruleQuestions, type RuleQuestion } from "@/lib/rule-practice";
import { playSound } from "@/lib/sounds";
import type { RuleTopic } from "../../../content/reading-rules";

/** A short game with no hearts and no points: it can be repeated as often as needed. */
export function RulePractice({ topic, play }: { topic: Pick<RuleTopic, "sounds" | "pairs">; play: (text: string) => void }) {
  const [questions, setQuestions] = useState<RuleQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const question = questions[index];

  function open(list: RuleQuestion[], at: number) {
    setIndex(at);
    setChosen(null);
    const next = list[at];
    if (next?.kind === "hear") play(next.answer);
    if (!next) playSound("done");
  }
  function start() {
    const list = ruleQuestions(topic);
    setQuestions(list);
    setRight(0);
    open(list, 0);
  }
  function choose(option: string) {
    if (!question || chosen) return;
    setChosen(option);
    if (option === question.answer) setRight(right + 1);
    if (question.kind === "read") play(question.marked.replace(/[[\]]/g, ""));
    else playSound(option === question.answer ? "right" : "wrong");
  }

  return (
    <Section title="შეამოწმე თავი">
      <div className="card p-5 sm:p-7">
        {questions.length === 0 ? (
          <><p>რამდენიმე მოკლე კითხვა: რომელი სიტყვა გაიგონე და როგორ იკითხება მონიშნული ასოები. გულები არ იხარჯება.</p><Button size="lg" className="mt-4" onClick={start}>დაწყება</Button></>
        ) : !question ? (
          <div role="status"><p className="text-xl font-bold">სწორია {right} / {questions.length}</p><p className="mt-1 text-muted">{right === questions.length ? "შესანიშნავია! ეს წესი უკვე იცი." : "მოუსმინე მაგალითებს კიდევ ერთხელ და სცადე თავიდან."}</p><Button size="lg" className="mt-4" onClick={start}>თავიდან</Button></div>
        ) : (
          <>
            <ProgressBar value={index} max={questions.length} label="ვარჯიშის პროგრესი" />
            <p className="mt-5 text-sm text-muted">{index + 1} / {questions.length}</p>
            {question.kind === "hear" ? (
              <div className="mt-1 flex flex-wrap items-center gap-3"><p className="text-lg font-bold">რომელი გაიგონე?</p><Button variant="secondary" onClick={() => play(question.answer)}><Volume2 className="size-5" aria-hidden />კიდევ ერთხელ</Button></div>
            ) : (
              <div className="mt-1"><p className="text-lg font-bold">როგორ იკითხება მონიშნული ასოები?</p><p className="mt-2 text-2xl font-medium"><Marked>{question.marked}</Marked> <span className="text-base text-muted">{question.ka}</span></p></div>
            )}
            <div role="group" aria-label="პასუხები" className="mt-4 grid gap-2 sm:grid-cols-2">
              {question.options.map((o) => (
                <button key={o} type="button" disabled={chosen !== null} onClick={() => choose(o)} lang={question.kind === "hear" ? "en" : undefined}
                  className={`min-h-13 rounded-[10px] border px-4 py-2 text-left text-lg font-medium transition-colors ${chosen && o === question.answer ? "border-good bg-good-soft text-good" : chosen === o ? "border-bad bg-bad-soft text-bad" : "border-control enabled:hover:border-primary enabled:hover:bg-primary-soft"}`}>
                  {o}
                </button>
              ))}
            </div>
            {chosen && (
              <div className="mt-4 space-y-3">
                <Notice tone={chosen === question.answer ? "good" : "saffron"}>{chosen === question.answer ? "სწორია!" : <>სწორი პასუხია: <strong lang={question.kind === "hear" ? "en" : undefined}>{question.answer}</strong></>}</Notice>
                {question.kind === "hear" && (
                  <div className="flex flex-wrap items-center gap-2"><span className="text-muted">შეადარე:</span>{question.options.map((o) => <Button key={o} variant="ghost" onClick={() => play(o)}><Volume2 className="size-5" aria-hidden /><span lang="en">{o}</span></Button>)}</div>
                )}
                <Button size="lg" autoFocus onClick={() => open(questions, index + 1)}>{index + 1 < questions.length ? "შემდეგი" : "დასრულება"}</Button>
              </div>
            )}
          </>
        )}
      </div>
    </Section>
  );
}
