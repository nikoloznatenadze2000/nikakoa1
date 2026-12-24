import { describe, expect, it } from "vitest";
import { SCENES } from "../../content/scenes";

describe.each(SCENES.map((s) => [s.id, s] as const))("the %s scene", (_, scene) => {
  const steps = Object.entries(scene.steps);

  it("reaches every step, always moves forward and ends in more than one way", () => {
    const seen = new Set<string>();
    const walk = (id: string, path: string[]) => {
      expect(path, `${path.join(" > ")} > ${id} goes in circles`).not.toContain(id);
      expect(scene.steps[id], id).toBeDefined();
      seen.add(id);
      for (const r of scene.steps[id]!.replies) if (r.next) walk(r.next, [...path, id]);
    };
    walk("start", []);
    expect([...seen].sort()).toEqual(steps.map(([id]) => id).sort());
    expect(steps.filter(([, s]) => s.replies.length === 0).length).toBeGreaterThan(1);
  });

  it("offers two ways on and one explained mistake at every turn", () => {
    for (const [id, { replies }] of steps) {
      if (replies.length === 0) continue;
      expect(replies.filter((r) => r.next && !r.note), id).toHaveLength(2);
      expect(replies.filter((r) => r.note && !r.next), id).toHaveLength(1);
      expect(new Set(replies.map((r) => r.en)).size, id).toBe(3);
    }
  });

  it("is translated", () => {
    for (const [, s] of steps) for (const line of [s, ...s.replies]) {
      expect(line.en).not.toMatch(/[ა-ჰ]/);
      expect(line.ka, line.en).toMatch(/[ა-ჰ]/);
    }
  });
});
