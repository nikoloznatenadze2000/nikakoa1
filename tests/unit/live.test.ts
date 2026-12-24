import { describe, expect, it } from "vitest";
import { phraseDetector, toWav, type Phase } from "@/lib/live/audio";
import { saidRight, weakWords } from "@/lib/live/practice";
import { pickVoice } from "@/lib/live/voice";

const STEP = 40;
/** Plays loudness levels to the detector and returns when it stopped and why. */
function play(...parts: [level: number, ms: number][]): { phase: Phase; at: number } {
  const detect = phraseDetector();
  let at = 0;
  let phase: Phase = "waiting";
  for (const [level, ms] of parts) {
    for (let t = 0; t < ms; t += STEP) {
      phase = detect(level, STEP);
      at += STEP;
      if (phase === "done" || phase === "silent") return { phase, at };
    }
  }
  return { phase, at };
}

describe("hearing where a phrase ends", () => {
  it("waits through short pauses and ends after a long one", () => {
    const { phase, at } = play([0.002, 1000], [0.1, 1000], [0.002, 800], [0.1, 1000], [0.002, 5000]);
    expect(phase).toBe("done");
    expect(at).toBeGreaterThan(5000);
    expect(at).toBeLessThan(5300);
  });
  it("ignores a click, gives up when nobody speaks, and learns a noisy room", () => {
    expect(play([0.002, 1000], [0.3, 80], [0.002, 20_000])).toMatchObject({ phase: "silent" });
    expect(play([0.015, 20_000])).toMatchObject({ phase: "silent" });
    expect(play([0.015, 2000], [0.15, 1500], [0.015, 3000])).toMatchObject({ phase: "done" });
  });
  it("cuts a phrase the speech service would find too long", () => {
    expect(play([0.1, 60_000]).at).toBeLessThan(29_000);
  });
});

it("writes 16 kHz mono sound whatever the microphone gives", async () => {
  const tone = Float32Array.from({ length: 48_000 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 200 * i) / 48_000));
  const view = new DataView(await toWav([tone.subarray(0, 20_000), tone.subarray(20_000)], 48_000).arrayBuffer());
  expect(view.byteLength).toBe(44 + 32_000);
  expect(view.getUint32(24, true)).toBe(16_000);
  const top = Math.max(...Array.from({ length: 16_000 }, (_, i) => view.getInt16(44 + i * 2, true)));
  expect(top / 0x7fff).toBeCloseTo(0.5, 1);
});

describe("practising a word", () => {
  it("goes by the sound scores when there are any, otherwise by the word heard", () => {
    expect(saidRight("ship", { text: "ship", words: [{ word: "ship", score: 40, weakSounds: [] }] })).toBe(false);
    expect(saidRight("ship", { text: "ship", words: [{ word: "ship", score: 88, weakSounds: [] }] })).toBe(true);
    expect(saidRight("ship", { text: "ship", words: [] })).toBe(false);
    expect(saidRight("Ship", { text: "The ship.", words: null })).toBe(true);
    expect(saidRight("ship", { text: "shipping", words: null })).toBe(false);
  });
  it("reports the worst words first", () => {
    const words = [["a", 90], ["b", 60], ["c", 20]].map(([word, score]) => ({ word: word as string, score: score as number, weakSounds: [] }));
    expect(weakWords({ text: "a b c", words }).map((w) => w.word)).toEqual(["c", "b"]);
  });
});

it("gives the tutor a woman's voice whenever the device has one", () => {
  const voice = (name: string, lang: string) => ({ name, lang });
  const windows = [voice("Microsoft David - English (United States)", "en-US"), voice("Microsoft Mark - English (United States)", "en-US"), voice("Microsoft Zira - English (United States)", "en-US"), voice("Google UK English Male", "en-GB"), voice("Google UK English Female", "en-GB")];
  expect(pickVoice(windows, "en-US")!.name).toContain("David");
  expect(pickVoice(windows, "en-US", true)!.name).toContain("Zira");
  expect(pickVoice(windows, "en-GB", true)!.name).toBe("Google UK English Female");
  // Another accent rather than a man, and a man rather than silence.
  expect(pickVoice([voice("Daniel", "en-GB"), voice("Samantha", "en_US")], "en-GB", true)!.name).toBe("Samantha");
  expect(pickVoice([voice("Daniel", "en-GB"), voice("Anna", "de-DE")], "en-US", true)!.name).toBe("Daniel");
  expect(pickVoice([voice("Anna", "de-DE")], "en-US", true)).toBeNull();
});
