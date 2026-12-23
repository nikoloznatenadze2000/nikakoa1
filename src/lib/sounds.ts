import { useSyncExternalStore } from "react";

/** Short tones made in the browser, so there are no sound files to load. */
const TUNES = {
  right: [[660, 0, 0.12], [990, 0.09, 0.22]],
  wrong: [[220, 0, 0.16], [165, 0.13, 0.26]],
  done: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.4]],
} satisfies Record<string, [hz: number, at: number, length: number][]>;

const KEY = "sounds";
const listeners = new Set<() => void>();
let context: AudioContext | undefined;

function soundsOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSounds(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private windows may refuse storage; the choice then lasts until the next page.
  }
  listeners.forEach((l) => l());
}

export const useSounds = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), soundsOn, () => true);

export function playSound(name: keyof typeof TUNES) {
  if (!soundsOn()) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const start = context.currentTime + 0.01;
    for (const [hz, at, length] of TUNES[name]) {
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = "triangle";
      tone.frequency.value = hz;
      volume.gain.setValueAtTime(0.18, start + at);
      volume.gain.exponentialRampToValueAtTime(0.001, start + at + length);
      tone.connect(volume).connect(context.destination);
      tone.start(start + at);
      tone.stop(start + at + length);
    }
  } catch {
    // A browser without Web Audio simply stays silent.
  }
}
