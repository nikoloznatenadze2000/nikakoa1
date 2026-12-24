"use client";

import { Check, Circle } from "lucide-react";
import { useEffect, useState } from "react";
import { Checkbox, Field, Notice, Section, Textarea } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { countWords } from "@/lib/grading";
import { ESSAY_CHECKS, ESSAY_PLAN, type Essay } from "../../../content/essays";
import { EssayText } from "./essay-text";

interface Work {
  plan: string[];
  text: string;
  /** Indexes of ESSAY_CHECKS the learner has ticked. */
  checks: number[];
}
const EMPTY: Work = { plan: ESSAY_PLAN.map(() => ""), text: "", checks: [] };

/** Plan, write, check yourself, compare with a sample. Nothing leaves this browser. */
export function ExamEssay({ essay }: { essay: Essay }) {
  const key = `essay:${essay.slug}`;
  const [work, setWork] = useState(EMPTY);
  const [shown, setShown] = useState(false);
  const { plan, text, checks } = work;
  const { min, max } = essay;
  const words = countWords(text);
  const paragraphs = text.split(/\n+/).filter((p) => p.trim()).length;

  useEffect(() => {
    const saved = localStorage.getItem(key);
    // The draft lives in this browser, so it can only be restored after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWork(saved ? { ...EMPTY, ...(JSON.parse(saved) as Partial<Work>) } : EMPTY);
  }, [key]);

  function change(part: Partial<Work>) {
    const next = { ...work, ...part };
    setWork(next);
    localStorage.setItem(key, JSON.stringify(next));
  }
  const counted = [
    { label: `${min}-${max} სიტყვა: ახლა ${words}`, ok: words >= min && words <= max },
    { label: `სულ მცირე 3 აბზაცი: ახლა ${paragraphs}`, ok: paragraphs >= 3 },
  ];

  return (
    <div className="space-y-8">
      <div className="card p-5"><p lang="en" className="text-lg font-medium">{essay.topic}</p><p className="mt-2 text-muted">{essay.topicKa}</p></div>
      <Section title="1. გეგმა">
        <p className="mb-3 text-muted">ჩაინიშნე თითო აბზაცის მთავარი აზრი ორი-სამი სიტყვით. ამას 5 წუთი ჰყოფნის.</p>
        <ol className="grid gap-3 sm:grid-cols-2">
          {ESSAY_PLAN.map((part, i) => (
            <li key={part.titleKa} className="card p-4">
              <Field label={part.titleKa} hint={part.hintKa}>
                <Textarea rows={2} maxLength={300} aria-label={part.titleKa} value={plan[i] ?? ""} onChange={(e) => change({ plan: plan.map((p, at) => (at === i ? e.target.value : p)) })} />
              </Field>
              <p lang="en" className="mt-2 text-[15px] font-medium text-primary">{part.phrases.join(" / ")}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="2. ესე">
        <Textarea lang="en" rows={14} maxLength={4000} value={text} aria-label="შენი ესე" placeholder="დაიწყე წერა ინგლისურად" className="text-lg" onChange={(e) => change({ text: e.target.value })} />
        <p className={`mt-2 tabular-nums ${counted[0]!.ok ? "text-good" : "text-muted"}`}>{words} სიტყვა (საჭიროა {min}-{max})</p>
      </Section>
      <Section title="3. შეამოწმე შენი თავი">
        <ul aria-label="თვითშეფასება" className="card px-5 py-3">
          {counted.map(({ label, ok }) => (
            <li key={label} className={`flex min-h-11 items-center gap-3 text-[15px] ${ok ? "text-good" : "text-muted"}`}>{ok ? <Check className="size-5 shrink-0" aria-hidden /> : <Circle className="size-5 shrink-0" aria-hidden />}<span>{label}{ok && <span className="sr-only">, შესრულებულია</span>}</span></li>
          ))}
          {ESSAY_CHECKS.map((label, i) => <li key={label}><Checkbox label={label} checked={checks.includes(i)} onChange={(e) => change({ checks: e.target.checked ? [...checks, i] : checks.filter((c) => c !== i) })} /></li>)}
        </ul>
      </Section>
      <Section title="4. ნიმუში" action={<Button variant="secondary" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "ნიმუშის დამალვა" : "ნიმუშის ნახვა"}</Button>}>
        {shown ? <EssayText text={essay.sample} /> : <p className="text-muted">ჯერ თვითონ დაწერე და მერე შეადარე. შეხედე, რას აკეთებს თითო აბზაცი.</p>}
      </Section>
      <Notice>ტექსტი მხოლოდ ამ ბრაუზერში ინახება და ქულა არ ეწერება. კარგი იქნება, თუ მასწავლებელსაც აჩვენებ.</Notice>
    </div>
  );
}
