"use client";

import type { AnamClient } from "@anam-ai/js-sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSpeech } from "@/components/speech/speech-provider";
import { api } from "@/lib/api";
import { loudness } from "@/lib/live/audio";

const READY_MS = 15_000;
const STARTS_WITHIN_MS = 7000;
/** Longer than the pause between two sentences. */
const SILENCE_MS = 900;
const AUDIBLE = 0.004;

/** Slower than any voice reads, for engines that never say they finished. */
const longest = (text: string) => 5000 + text.length * 120;
/** About as long as a voice needs, for when the sound cannot be measured. */
const usual = (text: string) => 1500 + text.length * 70;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface Call {
  client: AnamClient;
  context: AudioContext;
  level: () => number;
}

/**
 * The tutor's face and voice. The video call is used while it lasts; before, after and
 * without it the photo speaks with the site's ordinary voice.
 */
export function useFace(sessionId: string, videoId: string, enabled: boolean) {
  const { speak, stop } = useSpeech();
  const [video, setVideo] = useState<"off" | "connecting" | "on">("off");
  const [talking, setTalking] = useState(false);
  const call = useRef<Call | null>(null);
  const opening = useRef<Promise<void> | null>(null);
  /** Changes when a sentence is cut short or the call ends. */
  const turn = useRef(0);
  const attempt = useRef(0);

  /** Tells the site why the face failed, since nobody else would notice. */
  const report = useCallback((stage: "connect" | "talk", error: unknown) => {
    void api(`/api/speaking/${sessionId}/face/problem`, { body: { stage, reason: String(error).slice(0, 200) } }).catch(() => {});
  }, [sessionId]);

  const disconnect = useCallback(() => {
    attempt.current++;
    const open = call.current;
    call.current = null;
    opening.current = null;
    setVideo("off");
    if (open) {
      open.client.stopStreaming().catch(() => {});
      open.context.close().catch(() => {});
    }
  }, []);

  /** Resolves when the call is up or has failed; a failure is not an error, the photo takes over. */
  const connect = useCallback(() => {
    if (!enabled || call.current) return Promise.resolve();
    if (opening.current) return opening.current;
    const mine = ++attempt.current;
    // Created during the click that started the talk, otherwise the browser keeps it silent.
    const context = new AudioContext();
    let client: AnamClient | undefined;
    setVideo("connecting");
    const work = (async () => {
      const [{ token }, sdk] = await Promise.all([api<{ token: string }>(`/api/speaking/${sessionId}/face`), import("@anam-ai/js-sdk")]);
      if (mine !== attempt.current) throw new Error("left");
      client = sdk.createClient(token, { disableInputAudio: true });
      const analyser = context.createAnalyser();
      const samples = new Float32Array(analyser.fftSize);
      client.addListener(sdk.AnamEvent.AUDIO_STREAM_STARTED, (stream) => context.createMediaStreamSource(stream).connect(analyser));
      const ready = new Promise<void>((resolve, reject) => {
        client!.addListener(sdk.AnamEvent.SESSION_READY, () => resolve());
        client!.addListener(sdk.AnamEvent.CONNECTION_CLOSED, () => {
          reject(new Error("closed"));
          if (mine === attempt.current) disconnect();
        });
      });
      await Promise.race([Promise.all([ready, client.streamToVideoElement(videoId)]), wait(READY_MS).then(() => Promise.reject(new Error("timeout")))]);
      if (mine !== attempt.current) throw new Error("left");
      call.current = {
        client,
        context,
        level: () => {
          analyser.getFloatTimeDomainData(samples);
          return loudness(samples);
        },
      };
      setVideo("on");
    })().catch((error) => {
      client?.stopStreaming().catch(() => {});
      context.close().catch(() => {});
      if (mine !== attempt.current) return;
      setVideo("off");
      // When there was no pass, the server already knows why.
      if (client) report("connect", error);
    }).finally(() => {
      if (mine === attempt.current) opening.current = null;
    });
    opening.current = work;
    return work;
  }, [enabled, sessionId, videoId, disconnect, report]);

  /** True when the face said it; false when the call gave no sound. */
  const sayOnCall = useCallback(async (open: Call, text: string, mine: number): Promise<boolean> => {
    try {
      await open.client.talk(text);
    } catch (error) {
      report("talk", error);
      return false;
    }
    if (open.context.state !== "running") {
      const until = Date.now() + usual(text);
      setTalking(true);
      while (turn.current === mine && Date.now() < until) await wait(80);
      return true;
    }
    const started = Date.now();
    let heardAt = 0;
    while (turn.current === mine && Date.now() - started < longest(text)) {
      await wait(80);
      if (call.current !== open) return heardAt > 0;
      if (open.level() > AUDIBLE) {
        heardAt = Date.now();
        setTalking(true);
      } else if (heardAt ? Date.now() - heardAt > SILENCE_MS : Date.now() - started > STARTS_WITHIN_MS) break;
    }
    if (heardAt > 0 || turn.current !== mine) return true;
    report("talk", "no sound");
    return false;
  }, [report]);

  /** Resolves when the sentence is over or was cut short. */
  const say = useCallback(async (text: string) => {
    const mine = ++turn.current;
    try {
      if (call.current && (await sayOnCall(call.current, text, mine))) return;
      if (turn.current !== mine) return;
      // A face that cannot say it would sit there with a closed mouth while another voice speaks.
      if (call.current) disconnect();
      setTalking(true);
      // Without any voice the text is still on the screen.
      await Promise.race([speak(text, 1, { woman: true }).catch(() => wait(1500)), wait(longest(text))]);
    } finally {
      if (turn.current === mine) setTalking(false);
    }
  }, [sayOnCall, speak, disconnect]);

  const hush = useCallback(() => {
    turn.current++;
    setTalking(false);
    stop();
    try {
      call.current?.client.interruptPersona();
    } catch {
      // The call has just ended, so there is nothing to interrupt.
    }
  }, [stop]);

  useEffect(() => () => {
    turn.current++;
    disconnect();
  }, [disconnect]);

  return { video, talking, connect, disconnect, say, hush };
}
