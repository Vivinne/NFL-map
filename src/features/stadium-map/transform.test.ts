import { describe, expect, it } from "vitest";
import { fitPoints, IDENTITY, zoomAt , clampView } from "./transform";

describe("map transform", () => {
  it("fits points into the inset box and centres them", () => {
    const t = fitPoints([[100, 100], [200, 150]], 1000, 800, 0.2, 8);
    const sx = (x: number) => x * t.k + t.x;
    const sy = (y: number) => y * t.k + t.y;
    expect(sx(100)).toBeGreaterThanOrEqual(200 - 0.001);
    expect(sx(200)).toBeLessThanOrEqual(800 + 0.001);
    expect((sx(100) + sx(200)) / 2).toBeCloseTo(500);
    expect((sy(100) + sy(150)) / 2).toBeCloseTo(400);
  });

  it("never zooms out below the overview or beyond the maximum", () => {
    expect(fitPoints([[0, 0], [5000, 5000]], 1000, 800, 0.2, 8).k).toBe(1);
    expect(fitPoints([[10, 10], [10.5, 10.5]], 1000, 800, 0.2, 8).k).toBe(8);
  });

  it("returns the overview for no points", () => {
    expect(fitPoints([], 1000, 800, 0.2, 8)).toEqual(IDENTITY);
  });

  it("keeps the zoom point still", () => {
    const t = zoomAt(IDENTITY, 2, 300, 200, 1, 8);
    expect(300 * t.k + t.x).toBeCloseTo(600 - 300);
    expect((300 - t.x) / t.k).toBeCloseTo(300);
  });
});

describe("clampView", () => {
  const box: [[number, number], [number, number]] = [[20, 20], [780, 480]];
  it("does not let the map leave the screen at zoom 1", () => {
    const v = clampView({ k: 1, x: -2000, y: 0 }, box, 800, 500);
    expect(v.x).toBe(-20);
  });
  it("keeps the view inside the map when zoomed in", () => {
    const v = clampView({ k: 4, x: 500, y: 0 }, box, 800, 500);
    expect(v.x).toBe(-80);
  });
});
