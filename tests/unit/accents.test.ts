import { describe, expect, it } from "vitest";
import { listeningClip, otherAccentClip } from "../../content/audio";
import { LISTENING } from "../../content/listening";
import { SCENES, sceneClips } from "../../content/scenes";
import recordings from "../../storage/audio/seed/index.json";

const recorded = (key: string) => key in recordings;

describe("both accents", () => {
  it("gives a conversation a second recording, with the same words and two voices", () => {
    const item = LISTENING.find((l) => l.slug === "cafe-order")!;
    const other = otherAccentClip(item)!;
    expect(other.accent).toBe("GB");
    expect(other.lines.map((l) => l.text)).toEqual(listeningClip(item).lines.map((l) => l.text));
    expect(new Set(other.lines.map((l) => l.voice)).size).toBe(2);
    expect(recorded(other.key)).toBe(true);
  });

  it("leaves narrated texts with one recording", () => {
    expect(otherAccentClip({ transcript: "Trees cool the street.", accent: "US" })).toBeUndefined();
  });

  it("has a recording for every second accent and every scene line", () => {
    const clips = [...LISTENING.flatMap((l) => otherAccentClip(l) ?? []), ...SCENES.flatMap((s) => (["US", "GB"] as const).flatMap((a) => Object.values(sceneClips(s, a))))];
    expect(clips.filter((c) => !recorded(c.key))).toEqual([]);
  });
});
