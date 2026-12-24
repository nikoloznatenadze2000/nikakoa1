"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Accent } from "@/generated/prisma/enums";
import { api } from "@/lib/api";
import { pickVoice } from "@/lib/live/voice";

interface SpeechConfig {
  tts: boolean;
  stt: boolean;
  accent: Accent;
}

interface SpeechValue extends SpeechConfig {
  /** Reads English text aloud. Rejects when no voice is available. */
  speak: (text: string, rate?: number, options?: { woman?: boolean }) => Promise<void>;
  stop: () => void;
}

const SpeechContext = createContext<SpeechValue | null>(null);

export function useSpeech(): SpeechValue {
  const value = useContext(SpeechContext);
  if (!value) throw new Error("useSpeech must be used inside SpeechProvider");
  return value;
}

/** Chrome loads its voices only after they are first asked for. */
function loadedVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  if (voices.length > 0) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1000);
  });
}

async function womanSpeaks(text: string, accent: Accent, rate: number): Promise<void> {
  if ("speechSynthesis" in window) await loadedVoices();
  return browserSpeak(text, accent, rate, true);
}

function browserSpeak(text: string, accent: Accent, rate: number, woman = false): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!("speechSynthesis" in window)) return reject(new Error("NO_VOICE"));
    const lang = accent === "GB" ? "en-GB" : "en-US";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.voice = pickVoice(window.speechSynthesis.getVoices(), lang, woman);
    utterance.onend = () => resolve();
    utterance.onerror = (e) => (e.error === "canceled" || e.error === "interrupted" ? resolve() : reject(new Error("NO_VOICE")));
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}

export function SpeechProvider({ config, children }: { config: SpeechConfig; children: ReactNode }) {
  const { tts, stt, accent } = config;
  const player = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    player.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  useEffect(() => stop, [stop]);

  const speak = useCallback(
    async (text: string, rate = 1, { woman = false } = {}) => {
      stop();
      const inBrowser = woman ? womanSpeaks : browserSpeak;
      if (!tts) return inBrowser(text, accent, rate);
      const response = await fetch("/api/speech/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, accent }) });
      if (!response.ok) return inBrowser(text, accent, rate);
      const url = URL.createObjectURL(await response.blob());
      const audio = new Audio(url);
      player.current = audio;
      audio.playbackRate = rate;
      await new Promise<void>((resolve, reject) => {
        audio.onended = audio.onpause = () => resolve();
        audio.onerror = () => reject(new Error("NO_VOICE"));
        audio.play().catch(reject);
      }).finally(() => URL.revokeObjectURL(url));
    },
    [tts, accent, stop],
  );

  const value = useMemo(() => ({ tts, stt, accent, speak, stop }), [tts, stt, accent, speak, stop]);
  return <SpeechContext value={value}>{children}</SpeechContext>;
}

// ── Listening to the learner ────────────────────────────────────────

interface RecognitionResult {
  0: { transcript: string };
  isFinal: boolean;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: { results: ArrayLike<RecognitionResult> }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionConstructor = new () => Recognition;

export function recognitionClass(): RecognitionConstructor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const MIC_ERRORS: Record<string, string> = {
  "not-allowed": "მიკროფონზე წვდომა დაბლოკილია. დაუშვი ის ბრაუზერის პარამეტრებში.",
  "no-speech": "ხმა ვერ გავიგე. სცადე უფრო ახლოს მიკროფონთან.",
  network: "მეტყველების ამოცნობას ინტერნეტი სჭირდება. შეამოწმე კავშირი.",
  "audio-capture": "მიკროფონი ვერ მოიძებნა.",
  "language-not-supported": "ეს ბრაუზერი ამ ენას ვერ ცნობს. სცადე Chrome-ში.",
};
export const micError = (code: string) => MIC_ERRORS[code] ?? "ჩაწერა ვერ მოხერხდა. სცადე თავიდან.";

/**
 * Microphone to text. Uses the server transcription service when configured,
 * otherwise the browser's own recogniser (Chrome, Edge, Safari).
 */
export function useSpeechInput(onText: (text: string) => void) {
  const { stt, accent, stop: stopSpeaking } = useSpeech();
  const [state, setState] = useState<"idle" | "listening" | "working">("idle");
  const [error, setError] = useState<string | null>(null);
  const [interim, setInterim] = useState("");
  const [supported, setSupported] = useState(true);
  const active = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const callback = useRef(onText);
  useEffect(() => {
    callback.current = onText;
  }, [onText]);

  useEffect(() => {
    // Only the browser knows what it supports, so this cannot be decided during server rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(stt ? typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices) : Boolean(recognitionClass()));
    return () => active.current?.abort();
  }, [stt]);

  const listenInBrowser = useCallback(() => {
    const Recognizer = recognitionClass();
    if (!Recognizer) return setSupported(false);
    const recognition = new Recognizer();
    let text = "";
    let failed = false;
    recognition.lang = accent === "GB" ? "en-GB" : "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = ({ results }) => {
      text = Array.from(results, (r) => r[0].transcript).join(" ").replace(/\s+/g, " ").trim();
      setInterim(text);
    };
    recognition.onerror = ({ error: code }) => {
      if (code === "aborted") return;
      failed = true;
      setError(micError(code));
    };
    recognition.onend = () => {
      active.current = null;
      setState("idle");
      setInterim("");
      if (text) callback.current(text);
      else if (!failed) setError(micError("no-speech"));
    };
    active.current = recognition;
    recognition.start();
    setState("listening");
  }, [accent]);

  const recordForServer = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
    if (!stream) return setError(micError("not-allowed"));
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    let cancelled = false;
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      active.current = null;
      if (cancelled) return;
      setState("working");
      try {
        const type = recorder.mimeType || "audio/webm";
        const form = new FormData();
        form.set("file", new File(chunks, type.includes("mp4") ? "speech.mp4" : "speech.webm", { type }));
        const { text } = await api<{ text: string }>("/api/speech/stt", { body: form });
        if (text) callback.current(text);
        else setError(micError("no-speech"));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setState("idle");
      }
    };
    active.current = { stop: () => recorder.stop(), abort: () => { cancelled = true; if (recorder.state !== "inactive") recorder.stop(); } };
    recorder.start();
    setState("listening");
  }, []);

  const start = useCallback(() => {
    setError(null);
    stopSpeaking();
    if (stt) void recordForServer();
    else listenInBrowser();
  }, [stt, recordForServer, listenInBrowser, stopSpeaking]);

  return { supported, state, interim, error, start, stop: () => active.current?.stop() };
}
