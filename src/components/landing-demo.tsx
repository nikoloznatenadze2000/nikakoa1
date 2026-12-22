"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const OPTIONS = [
  { text: "is", correct: false, note: "„is“ მხოლობითია: he is, she is. აქ კი ორი ადამიანია." },
  { text: "are", correct: true, note: "Nino and Luka ორი ადამიანია, ანუ they. ამიტომ ვამბობთ „are“." },
  { text: "am", correct: false, note: "„am“ მხოლოდ I-სთან იხმარება: I am. აქ კი ორი ადამიანია." },
];

/** One real question on the landing page, so a visitor sees how an answer is explained. */
export function LandingDemo() {
  const [picked, setPicked] = useState<number | null>(null);
  const choice = picked === null ? null : OPTIONS[picked];
  return (
    <section aria-label="სცადე ერთი კითხვა" className="w-full max-w-md rounded-2xl bg-surface p-6 text-ink">
      <h2 className="font-bold">სცადე ერთი კითხვა</h2>
      <p lang="en" className="mt-4 text-xl font-semibold">Nino and Luka ___ from Tbilisi.</p>
      <p className="mt-1 text-muted">ნინო და ლუკა თბილისიდან არიან.</p>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {OPTIONS.map((o, i) => {
          const state = picked !== i ? "border-line hover:border-primary" : o.correct ? "border-good bg-good-soft text-good" : "border-bad bg-bad-soft text-bad";
          return (
            <button key={o.text} type="button" lang="en" disabled={choice?.correct} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 text-lg font-semibold ${state}`}>
              {o.text}
              {picked === i && (o.correct ? <Check className="size-5" aria-hidden /> : <X className="size-5" aria-hidden />)}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4 min-h-24">
        {choice ? (
          <>
            <p className={`font-bold ${choice.correct ? "text-good" : "text-bad"}`}>{choice.correct ? "სწორია" : "არასწორია"}</p>
            <p className="mt-1">{choice.note}</p>
            {!choice.correct && <Button size="sm" variant="ghost" className="mt-2" onClick={() => setPicked(null)}>კიდევ სცადე</Button>}
          </>
        ) : <p className="text-muted">აირჩიე გამოტოვებული სიტყვა.</p>}
      </div>
    </section>
  );
}
