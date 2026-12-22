"use client";

import { Volume2 } from "lucide-react";
import { useRef, useState } from "react";
import { useSpeech } from "@/components/speech/speech-provider";
import { useToast } from "@/components/ui/toast";

/** Plays a recorded file when there is one, otherwise reads the text aloud. */
export function SayButton({ text, audioUrl, label = "მოუსმინე", className = "" }: { text: string; audioUrl?: string | null; label?: string; className?: string }) {
  const { speak, stop } = useSpeech();
  const toast = useToast();
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  async function say() {
    stop();
    setPlaying(true);
    try {
      if (audioUrl) {
        audio.current ??= new Audio(audioUrl);
        audio.current.currentTime = 0;
        await audio.current.play();
        await new Promise<void>((resolve) => audio.current!.addEventListener("ended", () => resolve(), { once: true }));
      } else {
        await speak(text);
      }
    } catch {
      toast("ხმის დაკვრა ვერ მოხერხდა ამ ბრაუზერში.", "bad");
    } finally {
      setPlaying(false);
    }
  }

  return (
    <button type="button" onClick={say} aria-label={`${label}: ${text}`} className={`grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-primary-soft ${playing ? "bg-primary-soft" : ""} ${className}`}>
      <Volume2 className="size-5" aria-hidden />
    </button>
  );
}
