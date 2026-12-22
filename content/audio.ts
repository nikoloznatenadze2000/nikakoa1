import { createHash } from "node:crypto";
import type { Accent } from "../src/generated/prisma/enums";

export interface Clip {
  /** Storage key. A hash, so the file name never gives a listening answer away. */
  key: string;
  accent: Accent;
  lines: { voice: string; text: string }[];
}

const VOICES: Record<Accent, { female: string; male: string; narrator: string }> = {
  US: { female: "af_heart", male: "am_michael", narrator: "am_fenrir" },
  GB: { female: "bf_emma", male: "bm_george", narrator: "bf_isabella" },
};

const WOMEN = new Set([
  "Ana", "Anna", "Eka", "Emma", "Irma", "Kate", "Lika", "Mari", "Maya", "Mia", "Nata", "Nia",
  "Receptionist", "Salome", "Secretary", "Sophie", "Sopho", "Tako", "Assistant", "Clerk",
]);

const SPEAKER = /^([A-Z][A-Za-z ]{0,20}):\s+(.+)$/;

/** Turns a transcript into one voiced clip. Two speakers never share a voice. */
export function clip(script: string, accent: Accent, voice?: "narrator"): Clip {
  const cast = VOICES[accent];
  const parsed = script.split("\n").map((line) => {
    const match = line.match(SPEAKER);
    return match ? { speaker: match[1]!, text: match[2]! } : { speaker: null, text: line };
  });
  const names = [...new Set(parsed.flatMap((l) => (l.speaker ? [l.speaker] : [])))];
  const voices = new Map<string, string>();
  for (const name of names) {
    const preferred = WOMEN.has(name) ? cast.female : cast.male;
    const taken = [...voices.values()];
    voices.set(name, taken.includes(preferred) ? (preferred === cast.female ? cast.male : cast.female) : preferred);
  }
  const lines = parsed.map((l) => ({ voice: l.speaker ? voices.get(l.speaker)! : voice ? cast[voice] : cast.female, text: l.text }));
  const hash = createHash("sha256").update(JSON.stringify(lines)).digest("hex").slice(0, 24);
  return { key: `seed/${hash}.mp3`, accent, lines };
}
