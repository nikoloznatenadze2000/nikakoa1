"use client";

import { CircleHelp, Keyboard, Languages, Mic, Pause, PhoneOff, Send, Video } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSpeech } from "@/components/speech/speech-provider";
import { Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { createEar, type Ear, type Listening } from "@/lib/live/ear";
import { saidRight, weakWords } from "@/lib/live/practice";
import { isGeorgian, type Heard, type TurnFeedback } from "@/lib/speaking";
import { TUTOR_COOKIE, type Tutor } from "@/lib/tutors";
import { useAction } from "@/lib/use-action";
import type { ChatMessage } from "../conversation";
import { FeedbackNotes, GeorgianHelp, type PracticeResult } from "../feedback";
import { ReportReply } from "../report-reply";
import { TutorPhoto } from "./tutor-photo";
import { TutorPicker } from "./tutor-picker";
import { useFace } from "./use-face";

type State = "ready" | "connecting" | "speaking" | "listening" | "asking" | "thinking" | "practising" | "paused";

const STATUS: Record<State, string> = {
  ready: "მზად ვარ სასაუბროდ",
  connecting: "გიკავშირდები…",
  speaking: "რეპეტიტორი ლაპარაკობს",
  listening: "გისმენ, ილაპარაკე",
  asking: "გისმენ, მკითხე ქართულად",
  thinking: "ვფიქრობ…",
  practising: "ვვარჯიშობთ სიტყვაზე",
  paused: "შეჩერებულია",
};
const VIDEO_ID = "tutor-video";
const MIN_TURNS = 2;
const NOT_CLEAR = "ვერ გავიგე. ქართულად ამიხსენი, რა მკითხე.";
/** Nobody spoke this many times in a row: the talk stops by itself. */
const SILENT_ROUNDS = 3;
/** A paused video call still costs minutes, so it is kept only for a short break. */
const KEEP_CALL_MS = 45_000;

export function LiveTutor({ firstTutor, sessionId, title, initial, videoFace, serverHearing }: { firstTutor: Tutor; sessionId: string; title: string; initial: ChatMessage[]; videoFace: boolean; serverHearing: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const { accent } = useSpeech();
  const { video, talking, connect, disconnect, say, hush } = useFace(sessionId, VIDEO_ID, videoFace);
  const [tutor, setTutor] = useState(firstTutor);
  const [state, setState] = useState<State>("ready");
  const [messages, setMessages] = useState(initial);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [practising, setPractising] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, PracticeResult>>({});
  const end = useAction();
  /** Each talk has a number; a loop whose number is no longer current stops at its next step. */
  const run = useRef(0);
  const ear = useRef<Ear | null>(null);
  const listening = useRef<Listening | null>(null);
  const unspoken = useRef<string | null>(initial.findLast((m) => m.role === "ASSISTANT")?.text ?? null);
  const hangUp = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Stops whatever is going on and returns the number of what comes next. */
  const takeOver = useCallback(() => {
    clearTimeout(hangUp.current);
    listening.current?.cancel();
    listening.current = null;
    hush();
    setInterim("");
    setPractising(null);
    return ++run.current;
  }, [hush]);

  const pause = useCallback(() => {
    takeOver();
    ear.current?.close();
    setState("paused");
    hangUp.current = setTimeout(disconnect, KEEP_CALL_MS);
  }, [takeOver, disconnect]);

  useEffect(() => {
    const onHide = () => document.hidden && run.current > 0 && pause();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      clearTimeout(hangUp.current);
      // The newest number is the one to end, whatever it is by now.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      run.current++;
      listening.current?.cancel();
      ear.current?.close();
    };
  }, [pause]);

  function listen(options: { reference?: string; georgian?: boolean } = {}): Promise<Heard | null> {
    listening.current = ear.current!.listen({ ...options, onInterim: setInterim });
    return listening.current.heard;
  }

  async function answer(heard: Heard, mine: number) {
    const id = `live-${Date.now()}`;
    setMessages((all) => [...all, { id, role: "USER", text: heard.text, feedback: null }]);
    setState("thinking");
    try {
      const { reply, feedback } = await api<{ reply: string; feedback: TurnFeedback }>(`/api/speaking/${sessionId}/turn`, { body: { text: heard.text, spoken: true, live: true, weak: weakWords(heard) } });
      setMessages((all) => [...all.map((m) => (m.id === id ? { ...m, feedback } : m)), { id: `${id}-reply`, role: "ASSISTANT", text: reply, feedback: null }]);
      setResults({});
      unspoken.current = reply;
    } catch (e) {
      setMessages((all) => all.filter((m) => m.id !== id));
      if (run.current === mine) throw e;
    }
  }

  /**
   * The talk itself: the tutor speaks, the learner answers, and so on until something takes over.
   * It can begin with words the learner has already chosen, or with one question in Georgian.
   */
  async function converse(mine: number, { said, georgian = false }: { said?: string; georgian?: boolean } = {}) {
    let silent = 0;
    try {
      if (said) await answer({ text: said, words: null }, mine);
      while (run.current === mine) {
        if (unspoken.current) {
          const text = unspoken.current;
          unspoken.current = null;
          setState("speaking");
          await say(text);
          if (run.current !== mine) return;
        }
        setState(georgian ? "asking" : "listening");
        const heard = await listen({ georgian });
        georgian = false;
        setInterim("");
        if (run.current !== mine) return;
        if (heard) {
          silent = 0;
          await answer(heard, mine);
        } else if (++silent >= SILENT_ROUNDS) return pause();
      }
    } catch (e) {
      if (run.current !== mine) return;
      pause();
      setError((e as Error).message);
    }
  }

  async function begin() {
    setError(null);
    ear.current ??= createEar(serverHearing, accent);
    if (!ear.current) return setError("ეს ბრაუზერი მეტყველებას ვერ ამოიცნობს. გახსენი გვერდი Chrome-ში, Edge-ში ან Safari-ში, ან გააგრძელე წერით.");
    const mine = takeOver();
    setState("connecting");
    await connect();
    if (run.current === mine) void converse(mine);
  }

  /** The server reads the choice from the cookie: for the face, the voice and the name. */
  function pick(next: Tutor) {
    document.cookie = `${TUTOR_COOKIE}=${next.id}; path=/; max-age=31536000; samesite=lax`;
    disconnect();
    setTutor(next);
  }

  /** The learner cuts in while the tutor is speaking. */
  function cutIn() {
    void converse(takeOver());
  }

  function askInGeorgian() {
    setError(null);
    void converse(takeOver(), { georgian: true });
  }

  function explain() {
    setError(null);
    void converse(takeOver(), { said: NOT_CLEAR });
  }

  async function practise(word: string) {
    const mine = takeOver();
    setError(null);
    ear.current ??= createEar(serverHearing, accent);
    if (!ear.current) return;
    setState("practising");
    setPractising(word);
    try {
      await say(word);
      if (run.current !== mine) return;
      const heard = await listen({ reference: word });
      setInterim("");
      if (run.current !== mine) return;
      setResults((all) => ({ ...all, [word]: heard === null ? "unheard" : saidRight(word, heard) ? "right" : "wrong" }));
      setPractising(null);
      void converse(mine);
    } catch (e) {
      if (run.current !== mine) return;
      pause();
      setError((e as Error).message);
    }
  }

  function finish() {
    pause();
    disconnect();
    void end.run(async () => {
      const { achievements } = await api<{ achievements: { titleKa: string }[] }>(`/api/speaking/${sessionId}/finish`);
      for (const badge of achievements) toast(`ახალი მიღწევა: ${badge.titleKa}`, "badge");
      router.push(`/speaking/${sessionId}`);
      await new Promise(() => {});
    });
  }

  const turns = messages.filter((m) => m.role === "USER" && !isGeorgian(m.text)).length;
  const lastReply = messages.findLast((m) => m.role === "ASSISTANT");
  const lastSaid = messages.findLast((m) => m.role === "USER");
  const hearing = state === "listening" || state === "asking";
  const canAsk = hearing || state === "speaking";
  const idle = state === "ready" || state === "paused";
  const problem = error ?? end.error?.message;
  return (
    <div className="mx-auto grid min-h-dvh max-w-6xl content-start gap-5 px-4 py-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:content-center lg:gap-8">
      <header className="flex items-center justify-between gap-3 lg:col-span-2">
        <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
        <Link href={`/speaking/${sessionId}`} className="flex min-h-11 items-center gap-2 text-primary underline-offset-4 hover:underline"><Keyboard className="size-5" aria-hidden />წერით გაგრძელება</Link>
      </header>

      <section aria-label="რეპეტიტორი" className="space-y-4">
        <div className={`relative mx-auto aspect-square w-full ${idle ? "max-w-[min(100%,46dvh)]" : "max-w-[min(100%,58dvh)]"} overflow-hidden rounded-[24px] bg-sunken ring-4 transition-shadow ${hearing ? "ring-good" : talking ? "ring-primary" : "ring-line"}`}>
          <video id={VIDEO_ID} autoPlay playsInline className={`size-full object-cover ${video === "on" ? "" : "invisible absolute inset-0"}`} />
          {video !== "on" && <TutorPhoto tutor={tutor} talking={talking} />}
          <p role="status" className="absolute inset-x-0 bottom-4 mx-auto flex w-fit items-center gap-2 rounded-full bg-[#0d1426]/85 px-4 py-2 font-semibold text-white">
            {(hearing || state === "practising") && <span aria-hidden className="size-2.5 animate-pulse rounded-full bg-[#5fd39a]" />}
            {STATUS[state]}
          </p>
        </div>
        {idle && <TutorPicker value={tutor} onPick={pick} />}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {idle && <Button size="lg" onClick={begin} disabled={end.busy}><Video className="size-5" aria-hidden />{state === "ready" ? "საუბრის დაწყება" : "გაგრძელება"}</Button>}
          {state === "speaking" && <Button size="lg" variant="saffron" onClick={cutIn}><Mic className="size-5" aria-hidden />ჩავერთო</Button>}
          {hearing && <Button size="lg" variant="saffron" onClick={() => listening.current?.finish()}><Send className="size-5" aria-hidden />დავასრულე</Button>}
          {!idle && <Button size="lg" variant="secondary" onClick={pause}><Pause className="size-5" aria-hidden />პაუზა</Button>}
          {turns >= MIN_TURNS && <Button size="lg" variant="danger" busy={end.busy} disabled={state === "thinking"} onClick={finish}><PhoneOff className="size-5" aria-hidden />დასრულება და შეფასება</Button>}
        </div>
        {canAsk && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {state !== "asking" && <Button variant="secondary" onClick={askInGeorgian}><Languages className="size-5" aria-hidden />ვიკითხავ ქართულად</Button>}
            <Button variant="secondary" onClick={explain}><CircleHelp className="size-5" aria-hidden />ვერ გავიგე</Button>
          </div>
        )}
        {videoFace && video === "off" && !idle && <Notice tone="saffron">ვიდეო ახლა მიუწვდომელია ან მისი დრო ამოიწურა. საუბარი ფოტოთი და ხმით გრძელდება.</Notice>}
        {problem && <Notice tone="bad">{problem}</Notice>}
      </section>

      <section aria-label="საუბარი" aria-live="polite" className="space-y-4">
        {lastReply && <div className="card p-4"><p className="text-sm font-semibold text-muted">{tutor.ka}</p><p lang="en" className="mt-1 text-xl leading-relaxed">{lastReply.text}</p>{lastSaid?.feedback?.helpKa && <GeorgianHelp text={lastSaid.feedback.helpKa} />}<ReportReply key={lastReply.id} sessionId={sessionId} text={lastReply.text} /></div>}
        {interim && <p lang={isGeorgian(interim) ? "ka" : "en"} className="rounded-[14px] bg-primary-soft px-4 py-3 text-lg">{interim}</p>}
        {lastSaid && (
          <div>
            <p className="text-sm font-semibold text-muted">შენ თქვი</p>
            <p lang={isGeorgian(lastSaid.text) ? "ka" : "en"} className="mt-1 rounded-[14px] bg-primary px-4 py-3 text-lg text-on-primary">{lastSaid.text}</p>
            {lastSaid.feedback && <FeedbackNotes feedback={lastSaid.feedback} practice={{ start: practise, disabled: state === "thinking" || state === "connecting" || state === "practising" || end.busy, active: practising, results }} />}
          </div>
        )}
        {!lastSaid && <p className="text-muted">დააჭირე დაწყებას და ილაპარაკე ინგლისურად, როგორც ვიდეოზარზე. როცა გაჩუმდები, რეპეტიტორი გიპასუხებს და შეცდომებს გაგისწორებს. თუ რამეს ვერ გაიგებ, ქართულადაც შეგიძლია ჰკითხო.</p>}
      </section>
    </div>
  );
}
