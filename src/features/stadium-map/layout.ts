/**
 * Spreads logos that would overlap (SPEC R6). Positions are in screen pixels.
 * Deterministic: the same input always gives the same output.
 */
export interface LayoutInput {
  id: string;
  x: number;
  y: number;
}

export interface LayoutOutput extends LayoutInput {
  /** True position of the stadium. */
  x0: number;
  y0: number;
  /** Whether the logo moved far enough to need a leader line and a stadium dot. */
  displaced: boolean;
}

export function spreadLogos(
  points: LayoutInput[],
  size: number,
  options: { separation: number; threshold: number; iterations?: number },
): LayoutOutput[] {
  const min = size * options.separation;
  const nodes = points.map((p) => ({ id: p.id, x0: p.x, y0: p.y, x: p.x, y: p.y }));
  const iterations = options.iterations ?? 300;
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]!;
        const b = nodes[j]!;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d < 0.01) {
          // Same stadium (shared venue): place side by side, ordered by id.
          dx = a.id < b.id ? 1 : -1;
          dy = 0;
          d = 1;
        }
        const push = (min - d) / 2;
        a.x -= (dx / d) * push;
        a.y -= (dy / d) * push;
        b.x += (dx / d) * push;
        b.y += (dy / d) * push;
        moved = true;
      }
    }
    for (const n of nodes) {
      n.x += (n.x0 - n.x) * 0.02;
      n.y += (n.y0 - n.y) * 0.02;
    }
    if (!moved && it > 0) break;
  }
  return nodes.map((n) => ({
    ...n,
    displaced: Math.hypot(n.x - n.x0, n.y - n.y0) > size * options.threshold,
  }));
}
