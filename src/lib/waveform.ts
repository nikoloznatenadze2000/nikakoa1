export interface Waveform {
  /** Loudness of each slice, 0 to 1, scaled to the loudest one. */
  peaks: number[];
  /** Length of the speech, without the silence around it. */
  seconds: number;
}

const WINDOW_SECONDS = 0.02;
/** Quieter than this share of the loudest moment counts as silence. */
const SILENCE = 0.12;
/** A recording that never gets louder than this holds no speech. */
const FLOOR = 0.01;

/** The shape of the speech in a recording, or null when nothing was said. */
export function waveform(samples: Float32Array, sampleRate: number, bars = 48): Waveform | null {
  const size = Math.max(1, Math.round(sampleRate * WINDOW_SECONDS));
  const loudness: number[] = [];
  for (let start = 0; start < samples.length; start += size) {
    const end = Math.min(start + size, samples.length);
    let sum = 0;
    for (let i = start; i < end; i++) sum += samples[i]! ** 2;
    loudness.push(Math.sqrt(sum / (end - start)));
  }
  const top = loudness.reduce((a, b) => Math.max(a, b), 0);
  if (top < FLOOR) return null;
  const spoken = loudness.slice(loudness.findIndex((v) => v >= top * SILENCE), loudness.findLastIndex((v) => v >= top * SILENCE) + 1);
  const peaks = Array.from({ length: bars }, (_, i) => {
    const from = Math.floor((i * spoken.length) / bars);
    const to = Math.max(from + 1, Math.floor(((i + 1) * spoken.length) / bars));
    return Math.max(...spoken.slice(from, to)) / top;
  });
  return { peaks, seconds: spoken.length * WINDOW_SECONDS };
}

/** What to say about the learner's pace beside the sample's. Only the pace is measured, not the pronunciation. */
export function paceNote(mine: number, sample: number): string {
  const ratio = mine / sample;
  if (ratio > 1.35) return "ნიმუშზე ნელა თქვი. სცადე, სიტყვები ერთმანეთს მიაბა.";
  if (ratio < 0.7) return "ნიმუშზე სწრაფად თქვი. სცადე, ყველა სიტყვა ბოლომდე წარმოთქვა.";
  return "ტემპი ნიმუშს ჰგავს.";
}
