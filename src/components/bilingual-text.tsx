"use client";

import { useState } from "react";
import { GlossArea, GlossText } from "@/components/gloss";
import type { Glosses } from "@/server/services/gloss";

const SPEAKER = /^([A-Z][\w. ]{0,20}):\s(.*)$/;

/** English text: any word opens its Georgian meaning, and the whole translation can be shown under each paragraph. */
export function BilingualText({ en, ka, glosses }: { en: string; ka: string; glosses: Glosses }) {
  const [showKa, setShowKa] = useState(false);
  const paragraphs = en.split(/\n+/).filter(Boolean);
  const translations = ka.split(/\n+/).filter(Boolean);
  return (
    <div className="card p-5 sm:p-7">
      <GlossArea glosses={glosses} className="space-y-5">
        {paragraphs.map((p, i) => {
          const speaker = p.match(SPEAKER);
          const translation = translations[i] ?? "";
          return (
            <div key={i}>
              <p className="text-[19px] leading-loose">
                {speaker && <strong className="text-primary">{speaker[1]}: </strong>}
                <GlossText id={String(i)} en={speaker ? speaker[2]! : p} ka={speaker ? translation.replace(/^[^:]{1,24}:\s/, "") : translation} />
              </p>
              {showKa && translation && <p className="rise mt-1 leading-relaxed text-muted">{translation}</p>}
            </div>
          );
        })}
      </GlossArea>
      {translations.length > 0 && (
        <button type="button" onClick={() => setShowKa((v) => !v)} aria-pressed={showKa} className="mt-5 min-h-11 font-semibold text-primary underline-offset-4 hover:underline">
          {showKa ? "დამალე თარგმანი" : "აჩვენე ქართული თარგმანი"}
        </button>
      )}
    </div>
  );
}
