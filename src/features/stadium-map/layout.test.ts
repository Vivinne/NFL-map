import { describe, expect, it } from "vitest";
import { spreadLogos } from "./layout";

const opts = { separation: 0.95, threshold: 0.6 };

describe("spreadLogos", () => {
  it("leaves far-apart logos where they are", () => {
    const out = spreadLogos([{ id: "A", x: 0, y: 0 }, { id: "B", x: 500, y: 0 }], 34, opts);
    expect(out.map((o) => [o.x, o.y])).toEqual([[0, 0], [500, 0]]);
    expect(out.every((o) => !o.displaced)).toBe(true);
  });

  it("places two teams of a shared stadium side by side", () => {
    const out = spreadLogos([{ id: "NYG", x: 100, y: 100 }, { id: "NYJ", x: 100, y: 100 }], 34, opts);
    const [g, j] = out;
    expect(Math.abs(g!.y - j!.y)).toBeLessThan(0.01);
    expect(Math.abs(g!.x - j!.x)).toBeGreaterThanOrEqual(34 * 0.95 - 1);
  });

  it("separates crowded logos enough that they no longer overlap much", () => {
    const pts = Array.from({ length: 6 }, (_, i) => ({ id: `T${i}`, x: 200 + i * 3, y: 200 + (i % 2) * 3 }));
    const out = spreadLogos(pts, 30, opts);
    for (let i = 0; i < out.length; i++)
      for (let j = i + 1; j < out.length; j++)
        expect(Math.hypot(out[i]!.x - out[j]!.x, out[i]!.y - out[j]!.y)).toBeGreaterThan(30 * 0.8);
    expect(out.some((o) => o.displaced)).toBe(true);
  });

  it("is deterministic", () => {
    const pts = [{ id: "A", x: 10, y: 10 }, { id: "B", x: 12, y: 11 }, { id: "C", x: 11, y: 14 }];
    expect(spreadLogos(pts, 34, opts)).toEqual(spreadLogos(pts, 34, opts));
  });
});
