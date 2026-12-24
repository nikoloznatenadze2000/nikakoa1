import { describe, expect, it } from "vitest";
import { paceNote, waveform } from "@/lib/waveform";

const RATE = 8000;
/** Silence, a quiet half, a loud half, silence. */
const speech = (seconds: number) => {
  const samples = new Float32Array(RATE * (seconds + 1));
  for (let i = 0; i < RATE * seconds; i++) samples[i + RATE / 2] = (i < (RATE * seconds) / 2 ? 0.2 : 0.4) * Math.sin(i);
  return samples;
};

describe("the shape of a recording", () => {
  it("leaves out the silence around the speech and scales to the loudest part", () => {
    const { peaks, seconds } = waveform(speech(2), RATE, 10)!;
    expect(seconds).toBeCloseTo(2, 1);
    expect(peaks).toHaveLength(10);
    expect(peaks[1]).toBeCloseTo(0.5, 1);
    expect(peaks[8]).toBeCloseTo(1, 1);
  });

  it("fills every bar of a very short sound and finds nothing in silence", () => {
    expect(waveform(speech(0.1), RATE, 48)!.peaks.every((p) => p > 0 && p <= 1)).toBe(true);
    expect(waveform(new Float32Array(RATE), RATE)).toBeNull();
    expect(waveform(new Float32Array(0), RATE)).toBeNull();
  });

  it("comments on the pace only when it is clearly different", () => {
    expect(paceNote(2.2, 2)).toContain("ჰგავს");
    expect(paceNote(3, 2)).toContain("ნელა");
    expect(paceNote(1.2, 2)).toContain("სწრაფად");
  });
});
