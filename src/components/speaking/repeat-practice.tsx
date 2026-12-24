"use client";

import { ArrowLeft, ArrowRight, Headphones, Mic, Play, Square, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useSpeech } from "@/components/speech/speech-provider";
import { useRecorder } from "@/components/speech/use-recorder";
import { Notice, ProgressBar } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { paceNote, waveform, type Waveform } from "@/lib/waveform";

export interface RepeatSentence {
  id: string;
  text: string;
  ka: string;
  audioUrl: string;
}

/** Hear a sentence, record yourself, compare the two. Nothing is graded or stored. */
export function RepeatPractice({ sentences, renewable = false }: { sentences: RepeatSentence[]; /** The page brings other sentences when it is loaded again. */ renewable?: boolean }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [renewing, renew] = useTransition();
  const sentence = sentences[index]!;
  const last = index + 1 === sentences.length;
  return (
    <div className="card p-5 sm:p-7">
      <ProgressBar value={index + 1} max={sentences.length} label="წინადადებები" />
      <p className="mt-4 text-sm text-muted">{index + 1} / {sentences.length}</p>
      <Sentence key={sentence.id} sentence={sentence} />
      <div className="mt-6 flex justify-between gap-3 border-t border-line pt-5">
        <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}><ArrowLeft className="size-5" aria-hidden />წინა</Button>
        {last && !renewable ? <Button variant="secondary" onClick={() => setIndex(0)}>თავიდან</Button> : last
          ? <Button busy={renewing} onClick={() => renew(() => router.refresh())}>ახალი წინადადებები</Button>
          : <Button variant="secondary" onClick={() => setIndex(index + 1)}>შემდეგი<ArrowRight className="size-5" aria-hidden /></Button>}
      </div>
    </div>
  );
}

async function shapeOf(data: ArrayBuffer): Promise<Waveform | null> {
  const audio = await new OfflineAudioContext(1, 1, 44_100).decodeAudioData(data);
  return waveform(audio.getChannelData(0), audio.sampleRate);
}

interface Recording {
  url: string;
  /** Null when no speech was found, undefined when this browser cannot read the recording. */
  shape: Waveform | null | undefined;
}

function Sentence({ sentence }: { sentence: RepeatSentence }) {
  const { text, ka, audioUrl } = sentence;
  const toast = useToast();
  const { stop: stopSpeaking } = useSpeech();
  const [sample, setSample] = useState<Waveform | null>(null);
  const [mine, setMine] = useState<Recording | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);

  const silence = useCallback(() => {
    stopSpeaking();
    player.current?.pause();
  }, [stopSpeaking]);

  useEffect(() => {
    let left = false;
    // The picture is a help, not a must: without it both recordings can still be heard.
    fetch(audioUrl).then((r) => r.arrayBuffer()).then(shapeOf).then((shape) => !left && setSample(shape), () => {});
    return () => {
      left = true;
      player.current?.pause();
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, [audioUrl]);

  const { recording, error, start, stop } = useRecorder(useCallback(async (blob: Blob) => {
    const shape = await blob.arrayBuffer().then(shapeOf).catch(() => undefined);
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(blob);
    setMine({ url: url.current, shape });
  }, []));

  /** Plays the recordings one after another; a new choice cuts the previous one short. */
  async function play(...sources: string[]) {
    silence();
    const audio = new Audio();
    player.current = audio;
    try {
      for (const source of sources) {
        audio.src = source;
        const ended = new Promise((resolve) => audio.addEventListener("ended", resolve, { once: true }));
        await audio.play();
        await ended;
        if (player.current !== audio) return;
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("ხმის დაკვრა ვერ მოხერხდა ამ ბრაუზერში.", "bad");
    }
  }
  function record() {
    silence();
    void start();
  }

  const heard = mine && mine.shape !== null;
  return (
    <div className="mt-1 space-y-5">
      <div>
        <p lang="en" className="text-2xl leading-snug font-semibold">{text}</p>
        <p className="mt-1 text-muted">{ka}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" variant="secondary" disabled={recording} onClick={() => play(audioUrl)}><Volume2 className="size-5" aria-hidden />მოუსმინე</Button>
        <Button size="lg" variant={recording ? "danger" : "primary"} onClick={recording ? stop : record}>
          {recording ? <Square className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
          {recording ? "დაასრულე" : mine ? "ჩაწერე თავიდან" : "ჩაწერე შენი ხმა"}
        </Button>
      </div>
      {recording && <p role="status" className="font-medium text-bad">ვიწერ… თქვი წინადადება და დააჭირე „დაასრულე“.</p>}
      {error && <Notice tone="bad">{error}</Notice>}
      {mine && !recording && !heard && <Notice tone="saffron">ჩანაწერში ხმა არ ისმის. შეამოწმე მიკროფონი და სცადე თავიდან.</Notice>}
      {heard && !recording && (
        <div className="space-y-4">
          <Track label="ნიმუში" shape={sample} tone="bg-primary" onPlay={() => play(audioUrl)} />
          <Track label="შენი ხმა" shape={mine.shape ?? null} tone="bg-saffron" onPlay={() => play(mine.url)} />
          <Button onClick={() => play(audioUrl, mine.url)}><Headphones className="size-5" aria-hidden />მოუსმინე ორივეს</Button>
          {sample && mine.shape && <p role="status">{paceNote(mine.shape.seconds, sample.seconds)}</p>}
        </div>
      )}
    </div>
  );
}

function Track({ label, shape, tone, onPlay }: { label: string; shape: Waveform | null; tone: string; onPlay: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={onPlay} aria-label={`მოსმენა: ${label}`} className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary hover:bg-sunken"><Play className="size-5 translate-x-0.5" aria-hidden /></button>
      <div className="min-w-0 flex-1">
        <p className="flex justify-between text-sm text-muted"><span>{label}</span>{shape && <span className="tabular-nums">{shape.seconds.toFixed(1)} წმ</span>}</p>
        {shape && (
          <div aria-hidden className="mt-1 flex h-12 items-center gap-px sm:gap-0.5">
            {shape.peaks.map((p, i) => <span key={i} className={`min-w-0 flex-1 rounded-full ${tone}`} style={{ height: `${Math.max(6, p * 100)}%` }} />)}
          </div>
        )}
      </div>
    </div>
  );
}
