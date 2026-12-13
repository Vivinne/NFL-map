/** Map view transform: screen = base * k + (x, y). */
export interface ViewTransform {
  k: number;
  x: number;
  y: number;
}

export const IDENTITY: ViewTransform = { k: 1, x: 0, y: 0 };

export function clampZoom(k: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, k));
}

/** Smallest transform that shows every point inside the inset box (SPEC P3, R4). */
export function fitPoints(
  points: [number, number][],
  width: number,
  height: number,
  inset: number,
  maxZoom: number,
): ViewTransform {
  if (points.length === 0 || width <= 0 || height <= 0) return IDENTITY;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const boxW = width * (1 - 2 * inset);
  const boxH = height * (1 - 2 * inset);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const k = clampZoom(Math.min(boxW / spanX, boxH / spanY), 1, maxZoom);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return { k, x: width / 2 - cx * k, y: height / 2 - cy * k };
}

/** Zooms around a screen point, keeping that point still. */
export function zoomAt(t: ViewTransform, factor: number, sx: number, sy: number, min: number, max: number): ViewTransform {
  const k = clampZoom(t.k * factor, min, max);
  const f = k / t.k;
  return { k, x: sx - (sx - t.x) * f, y: sy - (sy - t.y) * f };
}

export function lerp(a: ViewTransform, b: ViewTransform, p: number): ViewTransform {
  return { k: a.k + (b.k - a.k) * p, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
}

export function easeInOut(p: number): number {
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

export type Box = [[number, number], [number, number]];

/** Keeps the US on screen (SPEC R25): when the map is smaller than the view it stays fully
 *  inside; when larger, the view stays inside the map. `slack` allows a little overscroll. */
export function clampView(t: ViewTransform, box: Box, width: number, height: number, slack = 0): ViewTransform {
  const [[x0, y0], [x1, y1]] = box;
  const clampAxis = (v: number, a: number, b: number, size: number) => {
    const lo = Math.min(-a * t.k, size - b * t.k) - slack;
    const hi = Math.max(-a * t.k, size - b * t.k) + slack;
    return Math.min(hi, Math.max(lo, v));
  };
  return { k: t.k, x: clampAxis(t.x, x0, x1, width), y: clampAxis(t.y, y0, y1, height) };
}

/** Transform that puts a point at the centre of the visible area at zoom k. */
export function centerOn(point: [number, number], k: number, width: number, height: number): ViewTransform {
  return { k, x: width / 2 - point[0] * k, y: height / 2 - point[1] * k };
}
