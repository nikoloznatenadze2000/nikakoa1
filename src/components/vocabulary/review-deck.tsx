"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SayButton } from "@/components/audio/say-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Notice, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import type { ReviewGrade } from "@/lib/srs";
import { useAction } from "@/lib/use-action";
import type { Word } from "@/server/services/vocabulary";

const GRADES: { grade: ReviewGrade; label: string; look: "danger" | "secondary" | "primary" }[] = [
  { grade: "again", label: "არ მახსოვდა", look: "danger" },
  { grade: "hard", label: "გამიჭირდა", look: "secondary" },
  { grade: "good", label: "ვიცოდი", look: "primary" },
  { grade: "easy", label: "ძალიან ადვილი", look: "secondary" },
];

export function ReviewDeck({ words }: { words: Word[] }) {
  const router = useRouter();
  const toast = useToast();
  // The server list shrinks after each review, so the round is fixed at the start.
  const [deck] = useState(words);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const { busy, error, run } = useAction();
  const word = deck[index];

  function grade(value: ReviewGrade) {
    void run(async () => {
      const result = await api<{ achievements: { titleKa: string }[] }>(`/api/vocabulary/${word!.id}/review`, { body: { grade: value } });
      for (const badge of result.achievements) toast(`ახალი მიღწევა: ${badge.titleKa}`, "badge");
      setOpen(false);
      setIndex((i) => i + 1);
      if (index + 1 === deck.length) router.refresh();
    });
  }

  if (!word) {
    return (
      <EmptyState title={deck.length > 0 ? `გაიმეორე ${deck.length} სიტყვა` : "დღეს გასამეორებელი სიტყვა არ არის"} action={<ButtonLink href="/vocabulary">ლექსიკონში დაბრუნება</ButtonLink>}>
        {deck.length > 0 ? "თითოეული სიტყვა საჭირო დროს თავისით დაბრუნდება." : "დაასრულე გაკვეთილი ან შეინახე სიტყვები, და ისინი აქ გამოჩნდება."}
      </EmptyState>
    );
  }
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center gap-4"><ProgressBar value={index} max={deck.length} label="გამეორებული სიტყვები" tone="saffron" /><span className="shrink-0 text-sm text-muted tabular-nums">{index + 1} / {deck.length}</span></div>
      <div key={word.id} className="card rise flex min-h-80 flex-col items-center justify-center gap-3 p-6 text-center">
        {word.emoji && <span aria-hidden className="text-5xl">{word.emoji}</span>}
        <div className="flex items-center gap-1"><p className="text-3xl font-bold" lang="en">{word.word}</p><SayButton text={word.word} audioUrl={word.audioUrl} /></div>
        {word.ipa && <p className="text-muted">/{word.ipa}/</p>}
        {open && (
          <div className="rise space-y-3 border-t border-line pt-4">
            <p className="text-2xl font-semibold text-primary">{word.translationKa}</p>
            {word.exampleEn && <p lang="en">{word.exampleEn}<span className="block text-muted" lang="ka">{word.exampleKa}</span></p>}
          </div>
        )}
      </div>
      {error && <Notice tone="bad">{error.message}</Notice>}
      {open ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GRADES.map((g) => <Button key={g.grade} variant={g.look} disabled={busy} onClick={() => grade(g.grade)}>{g.label}</Button>)}
        </div>
      ) : (
        <Button size="lg" className="w-full" onClick={() => setOpen(true)}>აჩვენე თარგმანი</Button>
      )}
    </div>
  );
}
