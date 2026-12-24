"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SayButton } from "@/components/audio/say-button";
import { Notice } from "@/components/ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { shuffle } from "@/lib/shuffle";
import { playSound } from "@/lib/sounds";
import type { Scene, SceneReply } from "../../../content/scenes";

interface Line {
  mine: boolean;
  en: string;
  ka: string;
}

/** A conversation where the learner picks what to say. Nothing is stored, so it can be replayed to see the other paths. */
export function ScenePlayer({ scene, recordings }: { scene: Scene; recordings: Record<string, string> }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [replies, setReplies] = useState<SceneReply[]>([]);
  const [missed, setMissed] = useState<SceneReply[]>([]);
  const [slips, setSlips] = useState(0);
  const [translated, setTranslated] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lines.length > 1) bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [lines.length, missed.length]);

  function arrive(id: string, before: Line[]) {
    const step = scene.steps[id]!;
    setLines([...before, { mine: false, en: step.en, ka: step.ka }]);
    setReplies(shuffle(step.replies));
    setMissed([]);
    if (step.replies.length === 0) playSound("done");
  }
  function start() {
    setSlips(0);
    arrive("start", []);
  }
  function choose(reply: SceneReply) {
    if (reply.next) return arrive(reply.next, [...lines, { mine: true, en: reply.en, ka: reply.ka }]);
    playSound("wrong");
    setSlips(slips + 1);
    setMissed([...missed, reply]);
  }

  if (lines.length === 0) {
    return (
      <div className="card p-5 sm:p-7">
        <p className="text-lg">{scene.taskKa}</p>
        <p className="mt-2 text-muted">აირჩიე, რას იტყვი. საუბარი შენი პასუხის მიხედვით გაგრძელდება. გულები არ იხარჯება.</p>
        <Button size="lg" className="mt-5" onClick={start}>საუბრის დაწყება</Button>
      </div>
    );
  }

  const over = replies.length === 0;
  const last = missed.at(-1);
  return (
    <div>
      <div className="mb-4 flex justify-end"><Button size="sm" variant={translated ? "primary" : "secondary"} aria-pressed={translated} onClick={() => setTranslated(!translated)}>თარგმანი</Button></div>
      <ol className="space-y-4" aria-live="polite" aria-label="საუბარი">
        {lines.map((line, i) => (
          <li key={i} className={line.mine ? "ml-auto w-fit max-w-[85%]" : "w-fit max-w-[90%]"}>
            {line.mine ? (
              <div className="rounded-[14px] rounded-br-sm bg-primary px-4 py-2.5 text-on-primary"><p lang="en" className="text-[17px]">{line.en}</p>{translated && <p className="mt-1 text-[15px] opacity-85">{line.ka}</p>}</div>
            ) : (
              <>
                <p className="mb-1 text-sm text-muted">{scene.partnerKa}</p>
                <div className="card flex items-start gap-1 rounded-bl-sm py-1.5 pr-1.5 pl-4"><div className="py-1.5"><p lang="en" className="text-[17px] leading-relaxed">{line.en}</p>{translated && <p className="mt-1 text-[15px] text-muted">{line.ka}</p>}</div><SayButton text={line.en} audioUrl={recordings[line.en]} /></div>
              </>
            )}
          </li>
        ))}
      </ol>
      {over ? (
        <section role="status" className="card mt-6 p-5 sm:p-7">
          <h2 className="text-xl font-bold">საუბარი დასრულდა!</h2>
          <p className="mt-1 text-muted">{slips === 0 ? "ყველა პასუხი პირველივე ცდაზე სწორი იყო." : `უადგილო პასუხი: ${slips}. სცადე თავიდან და აირჩიე სხვა გზა.`}</p>
          <p className="mt-4 font-semibold">შენი ფრაზები. გაიმეორე ხმამაღლა:</p>
          <ul className="mt-2 divide-y divide-line">
            {lines.filter((l) => l.mine).map((l, i) => <li key={i} className="flex items-center gap-2 py-2"><SayButton text={l.en} audioUrl={recordings[l.en]} /><span><span lang="en" className="block font-medium">{l.en}</span><span className="block text-[15px] text-muted">{l.ka}</span></span></li>)}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button size="lg" onClick={start}><RotateCcw className="size-5" aria-hidden />სცადე სხვა გზით</Button>
            <ButtonLink size="lg" variant="secondary" href="/speaking/scenes">სხვა სცენები</ButtonLink>
          </div>
        </section>
      ) : (
        <div className="mt-6 space-y-3">
          {last && <Notice tone="saffron"><strong lang="en">{last.en}</strong> {last.note}</Notice>}
          <p className="font-semibold">რას იტყვი?</p>
          <div role="group" aria-label="პასუხები" className="grid gap-2">
            {replies.map((r) => {
              const wrong = missed.includes(r);
              return (
                <button key={r.en} type="button" disabled={wrong} onClick={() => choose(r)} className={`min-h-13 rounded-[10px] border px-4 py-2 text-left transition-colors ${wrong ? "border-bad bg-bad-soft text-bad" : "border-control bg-surface hover:border-primary hover:bg-primary-soft"}`}>
                  <span lang="en" className="block text-[17px] font-medium">{r.en}</span>
                  {translated && <span className="block text-[15px] text-muted">{r.ka}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div ref={bottom} className="h-20 lg:h-4" />
    </div>
  );
}
