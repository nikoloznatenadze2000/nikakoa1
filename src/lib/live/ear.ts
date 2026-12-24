import { micError, recognitionClass } from "@/components/speech/speech-provider";
import type { Accent } from "@/generated/prisma/enums";
import { api } from "@/lib/api";
import type { Heard } from "@/lib/speaking";
import { loudness, phraseDetector, toWav } from "./audio";

export interface Listening {
  /** What was said, or null when nobody spoke. Rejects when the microphone cannot be used. */
  heard: Promise<Heard | null>;
  /** Ends the phrase now instead of waiting for a pause. */
  finish: () => void;
  /** Throws the phrase away; `heard` becomes null. */
  cancel: () => void;
}

interface ListenOptions {
  /** The word being practised, when it is known what should be said. */
  reference?: string;
  /** The learner is about to ask something in Georgian. */
  georgian?: boolean;
  onInterim?: (text: string) => void;
}

export interface Ear {
  listen: (options?: ListenOptions) => Listening;
  /** Lets go of the microphone. */
  close: () => void;
}

const BROWSER_PAUSE_MS = 1400;
const BROWSER_GIVE_UP_MS = 12_000;
/** A recogniser that never says it has ended must not hold up the next one. */
const BROWSER_LET_GO_MS = 600;

/** The browser's own recogniser: Chrome, Edge and Safari. It gives words but no scores. */
function browserEar(accent: Accent): Ear {
  let current: Listening | null = null;
  /** Browsers run one recogniser at a time, so the next waits until the last has ended. */
  let free: Promise<unknown> = Promise.resolve();
  return {
    listen: ({ onInterim, georgian } = {}) => {
      const recognition = new (recognitionClass()!)();
      let text = "";
      let cancelled = false;
      let letGo = () => {};
      const stopped = new Promise<void>((resolve) => (letGo = resolve));
      let started = false;
      let timer: ReturnType<typeof setTimeout>;
      const heard = new Promise<Heard | null>((resolve, reject) => {
        recognition.lang = georgian ? "ka-GE" : accent === "GB" ? "en-GB" : "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = ({ results }) => {
          text = Array.from(results, (r) => r[0].transcript).join(" ").replace(/\s+/g, " ").trim();
          if (!cancelled) onInterim?.(text);
          clearTimeout(timer);
          timer = setTimeout(() => recognition.stop(), BROWSER_PAUSE_MS);
        };
        recognition.onerror = ({ error }) => {
          if (error === "aborted" || error === "no-speech") return;
          reject(new Error(micError(error)));
        };
        recognition.onend = () => {
          clearTimeout(timer);
          resolve(text && !cancelled ? { text, words: null } : null);
        };
        void free.then(() => {
          if (cancelled) return resolve(null);
          started = true;
          timer = setTimeout(() => recognition.stop(), BROWSER_GIVE_UP_MS);
          recognition.start();
        }).catch(reject);
      });
      const ended = heard.catch(() => {});
      free = Promise.race([ended, stopped.then(() => new Promise((resolve) => setTimeout(resolve, BROWSER_LET_GO_MS)))]);
      current = {
        heard,
        finish: () => recognition.stop(),
        cancel: () => {
          cancelled = true;
          letGo();
          if (started) recognition.abort();
        },
      };
      return current;
    },
    close: () => current?.cancel(),
  };
}

/** Records phrase by phrase and lets the server listen. Works in every browser and can score words. */
function serverEar(): Ear {
  let microphone: Promise<{ stream: MediaStream; context: AudioContext; node: AudioWorkletNode }> | null = null;
  let current: Listening | null = null;

  async function open() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).catch((e: DOMException) => {
      throw new Error(micError(e.name === "NotFoundError" ? "audio-capture" : "not-allowed"));
    });
    const context = new AudioContext();
    await context.audioWorklet.addModule("/worklets/microphone.js");
    await context.resume();
    const node = new AudioWorkletNode(context, "microphone", { numberOfOutputs: 0 });
    context.createMediaStreamSource(stream).connect(node);
    return { stream, context, node };
  }

  function release() {
    void microphone?.then(({ stream, context }) => {
      stream.getTracks().forEach((t) => t.stop());
      void context.close();
    }, () => {});
    microphone = null;
  }

  return {
    listen: ({ reference, georgian } = {}) => {
      let end: (outcome: "done" | "silent" | "cancelled") => void;
      const ended = new Promise<"done" | "silent" | "cancelled">((resolve) => (end = resolve));
      const heard = (async () => {
        microphone ??= open();
        const { node, context } = await microphone.catch((e) => {
          microphone = null;
          throw e;
        });
        const detect = phraseDetector();
        const pieces: Float32Array[] = [];
        let started = false;
        node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
          pieces.push(data);
          const phase = detect(loudness(data), (data.length / context.sampleRate) * 1000);
          if (phase === "speaking") started = true;
          // Before the first word only the last half second is kept, so its beginning is not cut off.
          if (!started && pieces.length > 12) pieces.shift();
          if (phase === "done" || phase === "silent") end(phase);
        };
        const outcome = await ended;
        node.port.onmessage = null;
        if (outcome !== "done" || !started) return null;
        const form = new FormData();
        form.set("file", new File([toWav(pieces, context.sampleRate)], "phrase.wav", { type: "audio/wav" }));
        if (reference) form.set("reference", reference);
        if (georgian) form.set("language", "ka");
        const result = await api<Heard>("/api/speaking/hear", { body: form });
        return result.text ? result : null;
      })();
      current = { heard, finish: () => end("done"), cancel: () => end("cancelled") };
      return current;
    },
    close: () => {
      current?.cancel();
      release();
    },
  };
}

/** Null when neither the site nor this browser can listen. */
export function createEar(server: boolean, accent: Accent): Ear | null {
  if (server && typeof AudioWorkletNode !== "undefined" && navigator.mediaDevices) return serverEar();
  return recognitionClass() ? browserEar(accent) : null;
}
