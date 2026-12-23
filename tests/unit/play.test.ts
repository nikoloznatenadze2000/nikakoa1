import { describe, expect, it } from "vitest";
import { changeHearts, heartsNow, waitText } from "@/lib/hearts";
import { baseForms, pairSentences, toPieces } from "@/lib/gloss";
import { parseSubtitles } from "@/lib/subtitles";

const at = (minutes: number) => new Date(Date.UTC(2026, 0, 1, 12, minutes));

describe("hearts", () => {
  it("grow back one every half hour and stop at five", () => {
    const row = { hearts: 2, heartsAt: at(0) };
    expect(heartsNow(row, at(29))).toEqual({ count: 2, nextAt: at(30) });
    expect(heartsNow(row, at(30))).toEqual({ count: 3, nextAt: at(60) });
    expect(heartsNow(row, at(600))).toEqual({ count: 5, nextAt: null });
  });

  it("keep the time already waited when another one is lost", () => {
    const first = changeHearts({ hearts: 5, heartsAt: at(0) }, -1, at(100));
    expect(first).toEqual({ hearts: 4, heartsAt: at(100) });
    const second = changeHearts(first, -1, at(120));
    expect(second).toEqual({ hearts: 3, heartsAt: at(100) });
    expect(heartsNow(second, at(130)).count).toBe(4);
  });

  it("never leave the range from zero to five", () => {
    expect(changeHearts({ hearts: 0, heartsAt: at(0) }, -1, at(1)).hearts).toBe(0);
    expect(changeHearts({ hearts: 5, heartsAt: at(0) }, 1, at(1)).hearts).toBe(5);
  });

  it("round the waiting time up", () => {
    expect(waitText(at(12), at(0).getTime() + 1)).toBe("12 წუთში");
    expect(waitText(at(0), at(5).getTime())).toBe("1 წუთში");
  });
});

describe("words that can be tapped", () => {
  const known = new Set(["of course", "you're", "ready", "of"]);
  const pieces = (text: string) => toPieces(text, (k) => known.has(k));

  it("prefer the longest known phrase and give back the exact text", () => {
    const text = "Of course you’re ready, Barley!";
    expect(pieces(text).map((p) => p.text).join("")).toBe(text);
    expect(pieces(text).filter((p) => p.isWord).map((p) => p.key)).toEqual(["of course", "you're", "ready", undefined]);
  });

  it("do not join words across punctuation", () => {
    expect(pieces("of, course").filter((p) => p.isWord).map((p) => p.key)).toEqual(["of", undefined]);
  });

  it("find dictionary forms", () => {
    expect(baseForms("villages")).toContain("village");
    expect(baseForms("studied")).toContain("study");
    expect(baseForms("stopped")).toContain("stop");
    expect(baseForms("making")).toContain("make");
    expect(baseForms("is")).toEqual(["is"]);
  });

  it("pair sentences only when both sides have the same number", () => {
    expect(pairSentences("Hi. Go!", "სალამი. წადი!")).toEqual([{ en: "Hi.", ka: "სალამი." }, { en: "Go!", ka: "წადი!" }]);
    expect(pairSentences("Hi. Go!", "სალამი და წადი!")).toHaveLength(1);
  });
});

describe("subtitles", () => {
  it("are read line by line", () => {
    expect(parseSubtitles("1 | 2.5 | Hi. | სალამი.\n\n3 | 4 | Go! | წადი!")).toEqual([{ start: 1, end: 2.5, en: "Hi.", ka: "სალამი." }, { start: 3, end: 4, en: "Go!", ka: "წადი!" }]);
  });
  it.each([["1 | 2 | Hi."], ["2 | 1 | Hi. | სალამი."], ["x | 2 | Hi. | სალამი."], [" | 2 | Hi. | სალამი."]])("point at a bad line: %s", (row) => {
    expect(parseSubtitles(`0 | 1 | A | ა\n${row}`)).toEqual({ badLine: 2 });
  });
});
