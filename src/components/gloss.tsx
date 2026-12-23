"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SayButton } from "@/components/audio/say-button";
import { SaveWordButton } from "@/components/vocabulary/word-card";
import { pairSentences, plain, toPieces } from "@/lib/gloss";
import type { Glosses } from "@/server/services/gloss";

interface Tapped {
  id: string;
  text: string;
  key: string;
  sentenceKa: string;
  left: number;
  top: number;
}

const Area = createContext<{ glosses: Glosses; active: string | null; open: (tapped: Omit<Tapped, "left" | "top">, target: HTMLElement) => void } | null>(null);
const CARD = 300;

/** Holds texts whose words show their Georgian meaning in one shared card. */
export function GlossArea({ glosses, onOpen, className = "", children }: { glosses: Glosses; onOpen?: () => void; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [tapped, setTapped] = useState<Tapped | null>(null);

  const open = useCallback(
    (next: Omit<Tapped, "left" | "top">, target: HTMLElement) => {
      const [box, word] = [root.current!.getBoundingClientRect(), target.getClientRects()[0]!];
      setTapped((now) => (now?.id === next.id ? null : { ...next, top: word.bottom - box.top + 8, left: Math.max(0, Math.min(word.left - box.left - 20, box.width - Math.min(CARD, box.width))) }));
      onOpen?.();
    },
    [onOpen],
  );

  useEffect(() => {
    if (!tapped) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setTapped(null);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [tapped]);

  const gloss = tapped ? glosses[tapped.key] : undefined;
  const value = useMemo(() => ({ glosses, active: tapped?.id ?? null, open }), [glosses, tapped?.id, open]);
  return (
    <Area.Provider value={value}>
      <div ref={root} className={`relative ${className}`}>
        {children}
        {tapped && (
          <div role="status" key={tapped.id} className="rise absolute z-30 rounded-[14px] border border-saffron bg-surface p-4 text-left text-base text-ink shadow-xl" style={{ left: tapped.left, top: tapped.top, width: `min(${CARD}px, 100%)` }}>
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1">
                <strong lang="en">{tapped.text}</strong> {gloss?.word?.ipa && <span className="text-sm text-muted">/{gloss.word.ipa}/</span>}
                <span className="mt-0.5 block text-lg font-semibold text-primary">{gloss?.ka ?? "საკუთარი სახელი ან იშვიათი სიტყვა"}</span>
              </p>
              <SayButton text={tapped.text} audioUrl={gloss?.word?.word.toLowerCase() === tapped.key ? gloss.word.audioUrl : null} className="-mt-1.5 -mr-1.5" />
              {gloss?.word && <SaveWordButton key={gloss.word.id} id={gloss.word.id} word={gloss.word.word} initial={gloss.word.isSaved} />}
            </div>
            {tapped.sentenceKa && <p className="mt-3 border-t border-line pt-3 text-[15px] leading-relaxed">{tapped.sentenceKa}</p>}
          </div>
        )}
      </div>
    </Area.Provider>
  );
}

/** One paragraph or subtitle inside a GlossArea. */
export function GlossText({ id, en, ka }: { id: string; en: string; ka: string }) {
  const area = useContext(Area)!;
  const parts = useMemo(() => pairSentences(en, ka).map((s) => ({ ...s, pieces: toPieces(s.en, (k) => Object.hasOwn(area.glosses, k)) })), [en, ka, area.glosses]);
  return (
    <span lang="en">
      {parts.map((s, i) => (
        <span key={i}>
          {i > 0 && " "}
          {s.pieces.map((piece, n) => {
            if (!piece.isWord) return piece.text;
            const pieceId = `${id}:${i}:${n}`;
            return (
              <button
                key={n}
                type="button"
                aria-expanded={area.active === pieceId}
                onClick={(e) => area.open({ id: pieceId, text: piece.text, key: piece.key ?? plain(piece.text), sentenceKa: s.ka }, e.currentTarget)}
                className={`inline rounded text-left underline decoration-dotted decoration-1 underline-offset-[5px] ${area.active === pieceId ? "bg-saffron text-[#2b1a00] decoration-transparent" : "decoration-current/35 hover:bg-saffron-soft hover:text-saffron-ink"}`}
              >
                {piece.text}
              </button>
            );
          })}
        </span>
      ))}
    </span>
  );
}
