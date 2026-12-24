"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, Input, Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

/** The learner's exam date, as YYYY-MM-DD. */
export function ExamDayForm({ initial, min }: { initial: string; min: string }) {
  const router = useRouter();
  const [day, setDay] = useState(initial);
  const { busy, error, run } = useAction();
  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await api("/api/profile", { method: "PATCH", body: { examDay: day } });
      router.refresh();
    });
  }
  return (
    <form onSubmit={submit} className="card space-y-3 p-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-52"><Field label="გამოცდის თარიღი" error={error?.fields.examDay}><Input type="date" required min={min} value={day} onChange={(e) => setDay(e.target.value)} /></Field></div>
        <Button type="submit" busy={busy} disabled={!day || day === initial}>{initial ? "შეცვლა" : "გეგმის შედგენა"}</Button>
      </div>
      <p className="text-sm text-muted">2026 წელს ინგლისური 6 და 7 ივლისს ჩაბარდა. შენი წლის ზუსტი თარიღი გამოცდების ეროვნული ცენტრის საიტზე ნახე და მერე აქ შეცვალე.</p>
      {error && !error.fields.examDay && <Notice tone="bad">{error.message}</Notice>}
    </form>
  );
}
