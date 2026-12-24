"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { micError } from "./speech-provider";

const MAX_SECONDS = 20;

/** Records the microphone into memory. Nothing leaves the device. */
export function useRecorder(onRecorded: (recording: Blob) => void) {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const gone = useRef(false);

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices) return setError("ეს ბრაუზერი ხმას ვერ იწერს. სცადე Chrome, Edge ან Safari.");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
    if (!stream) return setError(micError("not-allowed"));
    const release = () => stream.getTracks().forEach((t) => t.stop());
    // The learner may have left the page while the browser was asking for permission.
    if (gone.current) return release();
    const current = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const limit = setTimeout(() => current.state === "recording" && current.stop(), MAX_SECONDS * 1000);
    current.ondataavailable = (e) => chunks.push(e.data);
    current.onstop = () => {
      clearTimeout(limit);
      release();
      if (gone.current) return;
      setRecording(false);
      onRecorded(new Blob(chunks, { type: current.mimeType }));
    };
    recorder.current = current;
    current.start();
    setRecording(true);
  }, [onRecorded]);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  return { recording, error, start, stop };
}
