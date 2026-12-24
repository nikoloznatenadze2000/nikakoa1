/** Loudness of a piece of sound, 0 to 1. */
export function loudness(samples: Float32Array): number {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / Math.max(1, samples.length));
}

const QUIETEST_SPEECH = 0.012;
const OVER_NOISE = 3;
/** Clicks and coughs are shorter than this. */
const MIN_SPEECH_MS = 160;
const PAUSE_MS = 1300;
const GIVE_UP_MS = 12_000;
/** The speech service scores at most 30 seconds. */
const MAX_SPEECH_MS = 28_000;

export type Phase = "waiting" | "speaking" | "done" | "silent";

/** Decides from loudness alone when the learner began and finished a phrase. */
export function phraseDetector() {
  let noise = 0.02;
  let waited = 0;
  let run = 0;
  let spoken = 0;
  let quiet = 0;
  let speaking = false;
  return (level: number, ms: number): Phase => {
    const loud = level > Math.max(QUIETEST_SPEECH, noise * OVER_NOISE);
    // The room's own noise: falls at once, rises slowly, and is not learned from speech.
    if (!loud) noise = level < noise ? level : noise * 0.95 + level * 0.05;
    if (!speaking) {
      waited += ms;
      run = loud ? run + ms : 0;
      if (run >= MIN_SPEECH_MS) speaking = true;
      else return waited >= GIVE_UP_MS && run === 0 ? "silent" : "waiting";
    }
    spoken += ms;
    quiet = loud ? 0 : quiet + ms;
    return quiet >= PAUSE_MS || spoken >= MAX_SPEECH_MS ? "done" : "speaking";
  };
}

const RATE = 16_000;

/** 16 kHz mono WAV, the format speech services take. */
export function toWav(pieces: Float32Array[], sampleRate: number): Blob {
  const all = new Float32Array(pieces.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const piece of pieces) {
    all.set(piece, at);
    at += piece.length;
  }
  const step = sampleRate / RATE;
  const length = Math.floor(all.length / step);
  const view = new DataView(new ArrayBuffer(44 + length * 2));
  const text = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, length * 2, true);
  for (let i = 0; i < length; i++) {
    // Averaging the samples in between keeps high sounds from folding into the speech.
    const from = Math.floor(i * step);
    const to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let j = from; j < to; j++) sum += all[j] ?? 0;
    const value = Math.max(-1, Math.min(1, sum / (to - from)));
    view.setInt16(44 + i * 2, value * 0x7fff, true);
  }
  return new Blob([view], { type: "audio/wav" });
}
