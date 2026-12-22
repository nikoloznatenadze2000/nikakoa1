"use client";

import { Fragment, useMemo, useState } from "react";
import { SayButton } from "@/components/audio/say-button";
import { SaveWordButton } from "@/components/vocabulary/word-card";
import type { Word } from "@/server/services/vocabulary";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** English text with a per-paragraph translation and tappable vocabulary. */
export function BilingualText({ en, ka, words }: { en: string; ka: string; words: Word[] }) {
  const [showKa, setShowKa] = useState(false);
  const [active, setActive] = useState<Word | null>(null);
  const paragraphs = en.split(/\n+/).filter(Boolean);
  const translations = ka.split(/\n+/).filter(Boolean);
  const byWord = useMemo(() => new Map(words.map((w) => [w.word.toLowerCase(), w])), [words]);
  const pattern = useMemo(
    () => (words.length === 0 ? null : new RegExp(`\\b(${[...byWord.keys()].sort((a, b) => b.length - a.length).map(escape).join("|")})(?=(?:s|es|ed|d|ing)?\\b)`, "gi")),
    [words.length, byWord],
  );

  const highlight = (text: string) =>
    !pattern ? text : text.split(pattern).map((part, i) => {
      const word = i % 2 === 1 ? byWord.get(part.toLowerCase()) : undefined;
      return word ? (
        <button key={i} type="button" onClick={() => setActive(word)} aria-expanded={active?.id === word.id} className={`rounded px-0.5 font-medium underline decoration-saffron decoration-2 underline-offset-4 hover:bg-saffron-soft ${active?.id === word.id ? "bg-saffron-soft" : ""}`}>{part}</button>
      ) : <Fragment key={i}>{part}</Fragment>;
    });

  return (
    <div className="card p-5 sm:p-7">
      <div className="space-y-5">
        {paragraphs.map((p, i) => {
          const speaker = p.match(/^([A-Z][\w. ]{0,20}):\s(.*)$/);
          return (
            <div key={i}>
              <p lang="en" className="text-lg leading-relaxed">{speaker ? <><strong className="text-primary">{speaker[1]}:</strong> {highlight(speaker[2]!)}</> : highlight(p)}</p>
              {showKa && translations[i] && <p className="rise mt-1 leading-relaxed text-muted">{translations[i]}</p>}
            </div>
          );
        })}
      </div>
      {active && (
        <div role="status" className="rise mt-5 flex items-center gap-2 rounded-[10px] bg-saffron-soft p-3">
          <p className="min-w-0 flex-1"><strong lang="en">{active.word}</strong> {active.ipa && <span className="text-muted">/{active.ipa}/</span>}<span className="block">{active.translationKa}</span></p>
          <SayButton text={active.word} audioUrl={active.audioUrl} />
          <SaveWordButton key={active.id} id={active.id} word={active.word} initial={active.isSaved} />
        </div>
      )}
      {translations.length > 0 && (
        <button type="button" onClick={() => setShowKa((v) => !v)} aria-pressed={showKa} className="mt-5 min-h-11 font-semibold text-primary underline-offset-4 hover:underline">
          {showKa ? "დამალე თარგმანი" : "აჩვენე ქართული თარგმანი"}
        </button>
      )}
    </div>
  );
}
