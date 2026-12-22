"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui";
import { api } from "@/lib/api";
import { countWords } from "@/lib/grading";
import { useAction } from "@/lib/use-action";

export function WritingEditor({ promptId, minWords, maxWords }: { promptId: string; minWords: number; maxWords: number }) {
  const router = useRouter();
  const draftKey = `draft:${promptId}`;
  const [text, setText] = useState("");
  const { busy, error, run } = useAction();
  const words = countWords(text);

  useEffect(() => {
    // The draft lives in this browser, so it can only be restored after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(localStorage.getItem(draftKey) ?? "");
  }, [draftKey]);

  function change(value: string) {
    setText(value);
    localStorage.setItem(draftKey, value);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const { id } = await api<{ id: string }>("/api/writing", { body: { promptId, text } });
      localStorage.removeItem(draftKey);
      router.push(`/writing/result/${id}`);
      await new Promise(() => {});
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Textarea lang="en" rows={14} maxLength={8000} value={text} onChange={(e) => change(e.target.value)} aria-label="შენი ტექსტი" placeholder="დაიწყე წერა ინგლისურად" className="text-lg" />
      {error && <Notice tone="bad">{error.message}</Notice>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className={`tabular-nums ${words >= minWords && words <= maxWords ? "text-good" : "text-muted"}`}>{words} სიტყვა (სასურველია {minWords}-{maxWords})</p>
        <Button type="submit" size="lg" busy={busy} disabled={words === 0}>გაგზავნა</Button>
      </div>
    </form>
  );
}
