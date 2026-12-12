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
