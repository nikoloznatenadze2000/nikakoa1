"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SPEEDS = [0.75, 1, 1.25, 1.5];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function AudioPlayer({ src, label = "აუდიო" }: { src: string; label?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Metadata may have loaded before React attached its handlers.
    const el = audio.current;
    if (el && el.readyState >= 1) setDuration(el.duration);
    return () => el?.pause();
  }, [src]);

  const play = () => audio.current?.play().catch(() => setFailed(true));
  function replay() {
    if (!audio.current) return;
    audio.current.currentTime = 0;
    void play();
  }
  function changeSpeed(value: number) {
    setSpeed(value);
    if (audio.current) audio.current.playbackRate = value;
  }

  return (
    <div className="card p-4" role="group" aria-label={label}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={(e) => { e.currentTarget.playbackRate = speed; setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => { setDuration(e.currentTarget.duration); setFailed(false); }}
        onError={() => setFailed(true)}
      />
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => (playing ? audio.current?.pause() : play())} aria-label={playing ? "პაუზა" : "მოსმენა"} className="grid size-13 shrink-0 place-items-center rounded-full bg-primary text-on-primary hover:bg-primary-hover">
          {playing ? <Pause className="size-6" aria-hidden /> : <Play className="size-6 translate-x-0.5" aria-hidden />}
        </button>
        <button type="button" onClick={replay} aria-label="თავიდან მოსმენა" className="grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-primary-soft">
          <RotateCcw className="size-5" aria-hidden />
        </button>
        <input
          type="range"
          aria-label="პოზიცია ჩანაწერში"
          aria-valuetext={clock(time)}
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(time, duration || 1)}
          onChange={(e) => { if (audio.current) audio.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }}
          className="min-w-0 flex-1 accent-[var(--primary)]"
        />
        <span className="shrink-0 text-sm text-muted tabular-nums">{clock(time)} / {clock(duration)}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="სიჩქარე">
        <span className="text-sm text-muted">სიჩქარე</span>
        {SPEEDS.map((s) => (
          <button key={s} type="button" onClick={() => changeSpeed(s)} aria-pressed={speed === s} className={`min-h-9 rounded-lg px-2.5 text-sm font-medium tabular-nums ${speed === s ? "bg-primary text-on-primary" : "bg-sunken hover:bg-primary-soft"}`}>
            {s}x
          </button>
        ))}
      </div>
      {failed && <p role="alert" className="mt-3 text-sm text-bad">აუდიო ვერ ჩაიტვირთა. განაახლე გვერდი და სცადე თავიდან.</p>}
    </div>
  );
}
