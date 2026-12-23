"use client";

import { Check, Crown, Hourglass, Lock, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";

export interface PathNode {
  id: string;
  kind: "lesson" | "exam";
  title: string;
  about: string;
  state: "completed" | "open" | "locked" | "soon";
  /** Straight to the exercises. */
  playHref: string;
  /** The page about the lesson: words, test. */
  detailsHref?: string;
  note: string;
  isNext: boolean;
}

/** How far each stop swings from the middle of the path. */
const SWING = [0, 62, 88, 62, 0, -62, -88, -62];
const WIDTH = 340;
const ROW = 124;
const swing = (i: number) => SWING[i % SWING.length]!;
const point = (i: number) => ({ x: WIDTH / 2 + swing(i), y: ROW / 2 + i * ROW });

const thread = (from: number, to: number) => {
  let d = "";
  for (let i = from; i < to; i++) {
    const [a, b] = [point(i), point(i + 1)];
    d += `${i === from ? `M${a.x} ${a.y}` : ""}C${a.x} ${a.y + ROW / 2} ${b.x} ${b.y - ROW / 2} ${b.x} ${b.y}`;
  }
  return d;
};

const LOOK = {
  completed: "bg-saffron text-[#2b1a00] shadow-[0_5px_0_#b87a10]",
  open: "bg-primary text-on-primary shadow-[0_5px_0_var(--cloth)]",
  locked: "bg-sunken text-muted shadow-[0_5px_0_var(--line)]",
  soon: "bg-sunken text-muted shadow-[0_5px_0_var(--line)]",
};
const STATE_KA = { completed: "დასრულებული", open: "ღია", locked: "ჩაკეტილი", soon: "მზადდება" };

/** A stop near the bottom of the screen opens its card below the fold, so bring it up. */
const showCard = (card: HTMLDivElement | null) => card?.scrollIntoView({ block: "nearest", behavior: "smooth" });

/** One unit drawn as stops stitched together by an embroidery thread. */
export function LessonPath({ nodes }: { nodes: PathNode[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const nextRow = useRef<HTMLLIElement>(null);
  const done = nodes.filter((n) => n.state === "completed").length;

  useEffect(() => {
    const row = nextRow.current;
    if (row && row.getBoundingClientRect().bottom > window.innerHeight - 90) row.scrollIntoView({ block: "center" });
  }, []);

  useEffect(() => {
    if (!openId) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [openId]);

  return (
    <div ref={root} className="relative mx-auto max-[355px]:[zoom:0.84]" style={{ width: WIDTH }}>
      <svg aria-hidden viewBox={`0 0 ${WIDTH} ${nodes.length * ROW}`} className="absolute inset-0" fill="none" strokeLinecap="round" strokeWidth="5">
        <path d={thread(0, nodes.length - 1)} stroke="var(--line)" strokeDasharray="11 12" />
        {done > 0 && <path d={thread(0, Math.min(done, nodes.length - 1))} stroke="var(--saffron)" strokeDasharray="11 12" />}
      </svg>
      <ol>
        {nodes.map((node, i) => {
          const isOpen = openId === node.id;
          const available = node.state === "open" || node.state === "completed";
          const Icon = node.kind === "exam" ? Crown : { completed: Check, open: Star, locked: Lock, soon: Hourglass }[node.state];
          const toLeft = swing(i) > 0;
          return (
            <li key={node.id} ref={node.isNext ? nextRow : undefined} className={`relative ${isOpen ? "z-20" : ""}`} style={{ height: ROW }}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-label={`${node.title}, ${STATE_KA[node.state]}`}
                onClick={() => setOpenId(isOpen ? null : node.id)}
                style={{ left: point(i).x, top: ROW / 2 }}
                className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center transition-[filter] hover:brightness-105 active:mt-1 ${node.kind === "exam" ? "size-16 rotate-45 rounded-2xl" : "size-[72px] rounded-full"} ${LOOK[node.state]} ${node.isNext ? "ring-4 ring-saffron ring-offset-4 ring-offset-bg" : ""}`}
              >
                <Icon className={`size-8 ${node.kind === "exam" ? "-rotate-45" : ""} ${node.state === "open" && node.kind === "lesson" ? "fill-current" : ""}`} strokeWidth={2.6} aria-hidden />
              </button>
              <p
                aria-hidden
                className={`absolute top-1/2 -translate-y-1/2 text-[15px] leading-tight font-semibold break-words ${toLeft ? "text-right" : ""} ${available ? "" : "text-muted"}`}
                style={toLeft ? { right: WIDTH - point(i).x + 52, left: 0 } : { left: point(i).x + 52, right: 0 }}
              >
                {node.isNext && <span className="bob mb-1 block w-fit rounded-lg bg-saffron px-2 py-0.5 text-sm text-[#2b1a00]" style={toLeft ? { marginLeft: "auto" } : undefined}>აქ ხარ</span>}
                {node.title}
              </p>
              {isOpen && (
                <div ref={showCard} className={`rise absolute inset-x-0 scroll-mt-24 scroll-mb-24 rounded-[14px] p-5 shadow-xl ${available ? "cloth" : "border border-line bg-surface"}`} style={{ top: ROW / 2 + 50 }}>
                  <p className={`text-lg font-bold ${available ? "text-white" : ""}`}>{node.title}</p>
                  <p className={`mt-1 ${available ? "" : "text-muted"}`}>{node.about}</p>
                  {available && <ButtonLink href={node.playHref} variant="saffron" size="lg" className="mt-4 w-full">{node.kind === "exam" ? "გამოცდის დაწყება" : node.state === "completed" ? "გაიმეორე გაკვეთილი" : "დაიწყე გაკვეთილი"}</ButtonLink>}
                  <p className={`mt-3 flex flex-wrap justify-between gap-2 text-[15px] ${available ? "" : "text-muted"}`}>
                    <span>{node.note}</span>
                    {available && node.detailsHref && <Link href={node.detailsHref} className="font-semibold underline underline-offset-4">სიტყვები და ტესტი</Link>}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
