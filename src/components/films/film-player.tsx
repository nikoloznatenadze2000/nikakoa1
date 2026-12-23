"use client";

import { Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GlossArea, GlossText } from "@/components/gloss";
import { Button } from "@/components/ui/button";
import type { SubtitleLine } from "@/lib/subtitles";
import type { Glosses } from "@/server/services/gloss";

const toggle = (on: boolean) => `min-h-11 rounded-[10px] px-4 text-[15px] font-semibold ${on ? "bg-primary text-on-primary" : "bg-sunken text-ink hover:bg-primary-soft"}`;

/** A film scene with subtitles in both languages. Tapping a word pauses the film and shows its meaning. */
export function FilmPlayer({ title, videoUrl, posterUrl, lines, glosses }: { title: string; videoUrl: string; posterUrl: string; lines: SubtitleLine[]; glosses: Glosses }) {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(-1);
  const [showEn, setShowEn] = useState(true);
  const [showKa, setShowKa] = useState(true);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = lines.findIndex((l) => now >= l.start && now < l.end);
  // Between two lines the last one stays, so there is time to tap a word.
  const shown = current >= 0 ? current : lines.findLastIndex((l) => now >= l.end);

  useEffect(() => {
    // "timeupdate" fires about four times a second, too rarely for short lines.
    let frame = 0;
    const tick = () => {
      if (video.current && !video.current.paused) setNow(video.current.currentTime);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const pause = useCallback(() => video.current?.pause(), []);
  function playFrom(line: SubtitleLine) {
    if (!video.current) return;
    video.current.currentTime = line.start;
    setNow(line.start);
    void video.current.play().catch(() => setFailed(true));
  }

  const line = lines[shown];
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-[14px] bg-black">
        <video
          ref={video}
          src={videoUrl}
          poster={posterUrl || undefined}
          controls
          playsInline
          preload="metadata"
          controlsList="nofullscreen nodownload"
          disablePictureInPicture
          aria-label={title}
          className="aspect-[2.35] w-full"
          onSeeked={(e) => setNow(e.currentTarget.currentTime)}
          onError={() => setFailed(true)}
        />
      </div>
      {failed && <p role="alert" className="rounded-[10px] bg-bad-soft px-4 py-3 text-bad">ვიდეო ვერ ჩაიტვირთა. შეამოწმე ინტერნეტი და განაახლე გვერდი.</p>}

      <GlossArea glosses={glosses} onOpen={pause} className="space-y-5">
        <div className="cloth grid min-h-28 place-content-center gap-1 rounded-[14px] px-5 py-4 text-center">
          {line ? (
            <>
              {showEn && <p className="text-xl leading-relaxed font-semibold text-white sm:text-2xl"><GlossText id={`now-${shown}`} en={line.en} ka={line.ka} /></p>}
              {showKa && <p className="text-lg">{line.ka}</p>}
            </>
          ) : (
            <p>ჩართე ვიდეო. სუბტიტრები აქ გამოჩნდება, სიტყვაზე შეხებით კი თარგმანს ნახავ.</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={showEn} onClick={() => setShowEn((v) => !v)} className={toggle(showEn)}>English</button>
          <button type="button" aria-pressed={showKa} onClick={() => setShowKa((v) => !v)} className={toggle(showKa)}>ქართული</button>
          <button type="button" aria-pressed={slow} onClick={() => { if (video.current) video.current.playbackRate = slow ? 1 : 0.75; setSlow(!slow); }} className={toggle(slow)}>ნელა</button>
          <Button variant="secondary" disabled={!line} onClick={() => line && playFrom(line)}><RotateCcw className="size-4" aria-hidden />გაიმეორე ფრაზა</Button>
        </div>

        <ol className="card divide-y divide-line" aria-label="ფრაზები">
          {lines.map((l, i) => (
            <li key={i} className={`flex gap-3 p-3 sm:px-4 ${i === current ? "bg-saffron-soft" : ""}`}>
              <button type="button" aria-label={`ჩართე ფრაზა: ${l.en}`} onClick={() => playFrom(l)} className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary hover:brightness-95"><Play className="size-4 fill-current" aria-hidden /></button>
              <div className="min-w-0 self-center">
                <p className="text-lg leading-relaxed font-medium"><GlossText id={`line-${i}`} en={l.en} ka={l.ka} /></p>
                {showKa && <p className="text-muted">{l.ka}</p>}
              </div>
            </li>
          ))}
        </ol>
      </GlossArea>
    </div>
  );
}
