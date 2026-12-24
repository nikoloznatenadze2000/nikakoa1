"use client";

import { useState } from "react";
import type { Accent } from "@/generated/prisma/enums";
import { AudioPlayer } from "./audio-player";

const NAMES: [Accent, string][] = [["US", "ამერიკული"], ["GB", "ბრიტანული"]];

/** A recording that may exist in both accents. The speeds of the player work for either. */
export function AccentPlayer({ label, accent, src, other }: { label: string; accent: Accent; src: string; other?: string }) {
  const [chosen, setChosen] = useState(accent);
  const current = chosen === accent || !other ? src : other;
  return (
    <div className="space-y-3">
      {other && (
        <div role="group" aria-label="აქცენტი" className="flex flex-wrap items-center gap-2">
          <span className="text-muted">აქცენტი</span>
          {NAMES.map(([value, name]) => (
            <button key={value} type="button" aria-pressed={chosen === value} onClick={() => setChosen(value)} className={`min-h-11 rounded-lg px-4 font-medium ${chosen === value ? "bg-primary text-on-primary" : "bg-sunken hover:bg-primary-soft"}`}>{name}</button>
          ))}
        </div>
      )}
      <AudioPlayer key={current} src={current} label={label} />
      {other && <p className="text-sm text-muted">თუ სწრაფად გეჩვენება, ჯერ 0.75x სიჩქარით მოუსმინე, მერე ჩვეულებრივით და ბოლოს მეორე აქცენტით.</p>}
    </div>
  );
}
