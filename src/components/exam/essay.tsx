"use client";

import { useEffect, useState } from "react";
import { Section, Textarea } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { countWords } from "@/lib/grading";

/** The essay of an exam paper. The text stays in this browser; the learner compares it with a sample. */
export function ExamEssay({ topic, min, max, sample, draftKey }: { topic: string; min: number; max: number; sample: string; draftKey: string }) {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const words = countWords(text);

  useEffect(() => {
    // The draft lives in this browser, so it can only be restored after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(localStorage.getItem(draftKey) ?? "");
  }, [draftKey]);

  return (
    <div className="space-y-4">
      <p lang="en" className="card p-5 text-lg font-medium">{topic}</p>
      <Textarea lang="en" rows={14} maxLength={4000} value={text} aria-label="შენი ესე" placeholder="დაიწყე წერა ინგლისურად" className="text-lg" onChange={(e) => { setText(e.target.value); localStorage.setItem(draftKey, e.target.value); }} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className={`tabular-nums ${words >= min && words <= max ? "text-good" : "text-muted"}`}>{words} სიტყვა (საჭიროა {min}-{max})</p>
        <Button variant="secondary" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "ნიმუშის დამალვა" : "ნიმუშის ნახვა"}</Button>
      </div>
      <p className="text-sm text-muted">ტექსტი მხოლოდ ამ ბრაუზერში ინახება. ჯერ თვითონ დაწერე და ნიმუში მერე გახსენი.</p>
      {shown && <Section title="ნიმუში"><div lang="en" className="card space-y-3 p-5 text-[17px] leading-relaxed">{sample.split("\n\n").map((p) => <p key={p}>{p}</p>)}</div></Section>}
    </div>
  );
}
