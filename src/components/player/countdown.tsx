"use client";

import { Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Counts from a fixed end time, so a throttled background tab stays accurate. */
export function Countdown({ minutes, onEnd }: { minutes: number; onEnd: () => void }) {
  const [left, setLeft] = useState(minutes * 60);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    const deadline = Date.now() + minutes * 60_000;
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(id);
        end.current();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [minutes]);

  return (
    <span role="timer" className={`inline-flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums ${left < 60 ? "text-bad" : ""}`}>
      <Timer className="size-4" aria-hidden />
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}
