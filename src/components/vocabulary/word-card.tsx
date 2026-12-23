"use client";

import { Bookmark, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SayButton } from "@/components/audio/say-button";
import { Badge } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { PART_OF_SPEECH_KA } from "@/lib/labels";
import type { Word } from "@/server/services/vocabulary";

export function SaveWordButton({ id, word, initial }: { id: string; word: string; initial: boolean }) {
  const [saved, setSaved] = useState(initial);
  const toast = useToast();
  async function toggle() {
    const next = !saved;
    setSaved(next);
    try {
      await api(`/api/vocabulary/${id}`, { method: "PATCH", body: { isSaved: next } });
      toast(next ? `„${word}“ დაემატა შენს ლექსიკონს` : `„${word}“ ამოიშალა შენი ლექსიკონიდან`);
    } catch (e) {
      setSaved(!next);
      toast((e as Error).message, "bad");
    }
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={saved} aria-label={`${saved ? "შენახულია" : "შეინახე"}: ${word}`} className="grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-primary-soft">
      <Bookmark className={`size-5 ${saved ? "fill-current" : ""}`} aria-hidden />
    </button>
  );
}

export function WordCard({ word }: { word: Word }) {
  const router = useRouter();
  const toast = useToast();
  async function remove() {
    try {
      await api(`/api/vocabulary/${word.id}`, { method: "DELETE" });
      toast(`„${word.word}“ წაიშალა`);
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "bad");
    }
  }
  return (
    <article className="card h-full p-4">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold" lang="en">{word.emoji && <span aria-hidden className="mr-2">{word.emoji}</span>}{word.word}</h3>
          {(word.ipa || word.partOfSpeech) && <p className="text-[15px] text-muted">{word.ipa && <span lang="en">/{word.ipa}/ </span>}{PART_OF_SPEECH_KA[word.partOfSpeech] ?? word.partOfSpeech}</p>}
          <p className="mt-1 text-[17px] font-medium text-primary">{word.translationKa}</p>
        </div>
        <SayButton text={word.word} audioUrl={word.audioUrl} />
        <SaveWordButton id={word.id} word={word.word} initial={word.isSaved} />
        {word.isOwn && <button type="button" onClick={remove} aria-label={`წაშალე: ${word.word}`} className="grid size-11 place-items-center rounded-full text-bad hover:bg-bad-soft"><Trash2 className="size-5" aria-hidden /></button>}
      </div>
      {word.exampleEn && (
        <p className="mt-2 text-[15px]"><span lang="en">{word.exampleEn}</span>{word.exampleKa && <span className="block text-muted">{word.exampleKa}</span>}</p>
      )}
      {(word.synonyms.length > 0 || word.antonyms.length > 0) && (
        <dl className="mt-2 space-y-0.5 text-[15px]">
          {word.synonyms.length > 0 && <div className="flex gap-2"><dt className="text-muted">სინონიმი:</dt><dd lang="en">{word.synonyms.join(", ")}</dd></div>}
          {word.antonyms.length > 0 && <div className="flex gap-2"><dt className="text-muted">ანტონიმი:</dt><dd lang="en">{word.antonyms.join(", ")}</dd></div>}
        </dl>
      )}
      <div className="mt-3 flex flex-wrap gap-2"><Badge>{word.cefr}</Badge>{word.category && <Badge>{word.category}</Badge>}{word.status === "LEARNED" && <Badge tone="good">ნასწავლი</Badge>}</div>
    </article>
  );
}
