"use client";

import { Play, Square, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Marked } from "@/components/reading-rules/marked";
import { RulePractice } from "@/components/reading-rules/rule-practice";
import { useSpeech } from "@/components/speech/speech-provider";
import { Badge, Section } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { RuleTopic } from "../../../content/reading-rules";

const plain = (marked: string) => marked.replace(/[[\]]/g, "");

/** Everything on a rule page that makes a sound. One voice at a time: a new word stops the previous one. */
export function RuleBoard({ topic, recordings }: { topic: Pick<RuleTopic, "sounds" | "sentences" | "pairs">; recordings: Record<string, string> }) {
  const { speak, stop } = useSpeech();
  const toast = useToast();
  const [slow, setSlow] = useState(false);
  const [now, setNow] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const turn = useRef(0);

  const silence = useCallback(() => {
    turn.current++;
    audio.current?.pause();
    stop();
    setNow(null);
  }, [stop]);
  useEffect(() => () => { turn.current++; audio.current?.pause(); }, []);

  /** Plays the texts one after another; `list` names the button that started them. */
  const play = useCallback(async (texts: string[], list = "") => {
    silence();
    const mine = turn.current;
    const rate = slow ? 0.7 : 1;
    try {
      for (const text of texts) {
        if (turn.current !== mine) return;
        setNow(`${list}|${text}`);
        const url = recordings[text];
        if (!url) await speak(text, rate);
        else {
          const el = new Audio(url);
          audio.current = el;
          el.playbackRate = rate;
          await new Promise<void>((resolve, reject) => {
            el.onended = el.onpause = () => resolve();
            el.onerror = () => reject(new Error("NO_AUDIO"));
            el.play().catch(reject);
          });
        }
      }
    } catch {
      if (turn.current === mine) toast("ხმის დაკვრა ვერ მოხერხდა. სცადე თავიდან.", "bad");
    } finally {
      if (turn.current === mine) setNow(null);
    }
  }, [silence, slow, recordings, speak, toast]);

  const playing = (text: string) => now?.endsWith(`|${text}`);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">შეეხე სიტყვას და მოუსმინე.</p>
        <Button variant={slow ? "primary" : "secondary"} size="sm" aria-pressed={slow} onClick={() => setSlow(!slow)}>ნელა</Button>
      </div>
      <ol className="space-y-4">
        {topic.sounds.map((s, i) => {
          const list = `list-${i}`;
          const all = now?.startsWith(`${list}|`);
          return (
            <li key={i} className="card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 text-xl font-bold"><span>{s.letters}</span>{s.ipa && <Badge tone="primary"><span lang="en">[{s.ipa}]</span></Badge>}<span className="text-base font-semibold text-muted">{s.ka}</span></h3>
                  <p className="mt-1">{s.when}</p>
                </div>
                <Button variant="ghost" size="sm" className="shrink-0" onClick={() => (all ? silence() : play(s.words.map(([w]) => plain(w)), list))} aria-label={all ? "გაჩერება" : `მოუსმინე ყველას: ${s.letters}, ${s.ka}`}>
                  {all ? <Square className="size-4 fill-current" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}{all ? "გაჩერება" : "ყველა"}
                </Button>
              </div>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {s.words.map(([marked, ka]) => <li key={marked}><Word marked={marked} ka={ka} active={playing(plain(marked))} onPlay={() => play([plain(marked)])} /></li>)}
              </ul>
            </li>
          );
        })}
      </ol>
      <Section title="წაიკითხე წინადადებაში">
        <p className="mb-3 text-muted">ჯერ თვითონ წაიკითხე ხმამაღლა, მერე მოუსმინე და შეადარე.</p>
        <ul className="space-y-2">
          {topic.sentences.map(([marked, ka]) => <li key={marked}><Word marked={marked} ka={ka} active={playing(plain(marked))} onPlay={() => play([plain(marked)])} /></li>)}
        </ul>
      </Section>
      <RulePractice topic={topic} play={(text) => void play([text])} />
    </>
  );
}

function Word({ marked, ka, active, onPlay }: { marked: string; ka: string; active?: boolean; onPlay: () => void }) {
  return (
    <button type="button" onClick={onPlay} aria-label={`მოუსმინე: ${plain(marked)}, ${ka}`} className={`flex min-h-14 w-full items-center gap-3 rounded-[10px] border px-3 py-2 text-left transition-colors ${active ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-primary"}`}>
      <Volume2 className="size-5 shrink-0 text-primary" aria-hidden />
      <span className="min-w-0"><span className="block text-lg leading-snug font-medium"><Marked>{marked}</Marked></span><span className="block text-[15px] text-muted">{ka}</span></span>
    </button>
  );
}
