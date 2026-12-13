"use client";
import { geoAlbersUsa, geoPath, type GeoProjection } from "d3-geo";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { lower48, stateBorders } from "../../data/geo/geo";
import type { MessageKey } from "../../data/i18n/messages";
import { getLogo } from "../../data/logos/logos";
import type { Team } from "../../data/teams";
import { useLocale } from "../../core/locale";
import type { Emphasis, FitTarget } from "../../core/visibility";
import { Button, TeamLogo } from "../../shared/ui";
import { colors, divisionColors, mapFit, mapLogo, motion } from "../../shared/tokens/tokens";
import { spreadLogos } from "./layout";
import { centerOn, clampView, easeInOut, fitPoints, IDENTITY, lerp, zoomAt, type Box, type ViewTransform } from "./transform";
import styles from "./StadiumMap.module.css";

export interface MapInsets {
  /** Space covered by floating controls at the top, in px. */
  top: number;
  /** Space always covered at the bottom (collapsed sheet), in px. */
  bottom: number;
  /** Extra share of the height covered right now (expanded sheet), 0 to 1. */
  bottomRatio: number;
}

export interface StadiumMapProps {
  teams: Team[];
  fitTarget: FitTarget;
  /** Changes whenever the map should refit (e.g. a new filter). */
  fitKey: string;
  logoSize: number;
  emphasis: (abbr: string) => Emphasis;
  onTeamClick: (abbr: string) => void;
  /** A tap on the map itself (not on a logo or control). */
  onBackgroundClick?: () => void;
  /** Team to bring into view, e.g. after picking it from the list or search. */
  focus?: Team | null;
  /** Changes each time the same team should be brought into view again. */
  focusKey?: number;
  /** Always show team names under the logos (few teams on screen). */
  showLabels?: boolean;
  insets?: MapInsets;
}

const NO_INSETS: MapInsets = { top: 0, bottom: 0, bottomRatio: 0 };
const TAP_TOLERANCE = 6;
const WHEEL_STEP = 1.15;

interface Size {
  width: number;
  height: number;
}

function useSize(ref: React.RefObject<HTMLDivElement | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** F2: the map, the logos and the zoom controls. Reports clicks only. */
export function StadiumMap({
  teams,
  fitTarget,
  fitKey,
  logoSize,
  emphasis,
  onTeamClick,
  onBackgroundClick,
  focus = null,
  focusKey = 0,
  showLabels = false,
  insets = NO_INSETS,
}: StadiumMapProps) {
  const { t } = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, height } = useSize(containerRef);
  const [view, setViewRaw] = useState<ViewTransform>(IDENTITY);
  const viewRef = useRef(view);
  viewRef.current = view;
  const animation = useRef<number | null>(null);
  const hasFitted = useRef(false);

  const projection: GeoProjection | null = useMemo(() => {
    if (width === 0 || height === 0) return null;
    const pad = mapFit.overviewPadding;
    return geoAlbersUsa().fitExtent(
      [[pad, pad + insets.top], [width - pad, height - pad - insets.bottom]],
      lower48,
    );
  }, [width, height, insets.top, insets.bottom]);

  const paths = useMemo(() => {
    if (!projection) return null;
    const path = geoPath(projection);
    return { land: path(lower48) ?? "", borders: path(stateBorders) ?? "", box: path.bounds(lower48) as Box };
  }, [projection]);

  // Every view change passes through here: zoom never below the whole US, and the US never leaves the screen.
  const constrain = useCallback(
    (v: ViewTransform): ViewTransform => {
      if (!paths) return v;
      const k = Math.min(mapFit.maxZoom, Math.max(mapFit.minZoom, v.k));
      return clampView({ ...v, k }, paths.box, width, height, mapFit.overviewPadding);
    },
    [paths, width, height],
  );
  const setView = useCallback(
    (next: ViewTransform | ((v: ViewTransform) => ViewTransform)) =>
      setViewRaw((v) => constrain(typeof next === "function" ? next(v) : next)),
    [constrain],
  );

  const covered = Math.max(insets.bottom, Math.round(insets.bottomRatio * height));
  const visibleTop = insets.top;
  const visibleHeight = Math.max(1, height - covered - insets.top);

  const targetFor = useCallback(
    (target: FitTarget): ViewTransform => {
      if (!projection || target.kind === "overview") return IDENTITY;
      const pts = target.points
        .map((p) => projection(p))
        .filter((p): p is [number, number] => p !== null);
      const fit = fitPoints(pts, width, visibleHeight, mapFit.divisionInset, mapFit.maxZoom);
      return { ...fit, y: fit.y + visibleTop };
    },
    [projection, width, visibleHeight, visibleTop],
  );

  const animateTo = useCallback(
    (next: ViewTransform, instant = false) => {
      if (animation.current !== null) cancelAnimationFrame(animation.current);
      const goal = constrain(next);
      if (instant || prefersReducedMotion()) {
        setView(goal);
        return;
      }
      const from = viewRef.current;
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / motion.mapMs);
        setViewRaw(lerp(from, goal, easeInOut(p)));
        animation.current = p < 1 ? requestAnimationFrame(step) : null;
      };
      animation.current = requestAnimationFrame(step);
    },
    [constrain, setView],
  );

  // Refit when the filter changes; the first fit (page load or restore) is instant.
  useEffect(() => {
    if (!projection) return;
    animateTo(targetFor(fitTarget), !hasFitted.current);
    hasFitted.current = true;
  }, [fitKey, projection, covered]);

  // Bring a chosen team into the visible part of the map.
  useEffect(() => {
    if (!projection || !focus) return;
    const p = projection([focus.lon, focus.lat]);
    if (!p) return;
    const k = Math.max(viewRef.current.k, mapFit.focusZoom);
    const c = centerOn(p, k, width, visibleHeight);
    animateTo({ ...c, y: c.y + visibleTop });
  }, [focus?.abbr, focusKey, projection]);

  useEffect(
    () => () => {
      if (animation.current !== null) cancelAnimationFrame(animation.current);
    },
    [],
  );

  const zoomBy = (factor: number) =>
    animateTo(zoomAt(viewRef.current, factor, width / 2, visibleTop + visibleHeight / 2, mapFit.minZoom, mapFit.maxZoom));

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const factor = e.deltaY < 0 ? WHEEL_STEP : 1 / WHEEL_STEP;
    setView((v) => zoomAt(v, factor, e.clientX - rect.left, e.clientY - rect.top, mapFit.minZoom, mapFit.maxZoom));
  };

  // Drag to pan, two fingers to pinch, a still tap on the map closes the details.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const tapStart = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    tapStart.current = pointers.current.size === 1 ? { x: e.clientX, y: e.clientY, moved: false } : null;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    if (tapStart.current && Math.hypot(e.clientX - tapStart.current.x, e.clientY - tapStart.current.y) > TAP_TOLERANCE) {
      tapStart.current.moved = true;
    }
    const all = [...pointers.current.entries()];
    if (all.length === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    } else if (all.length === 2) {
      const other = all.find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        const before = Math.hypot(prev.x - other.x, prev.y - other.y);
        const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = (e.clientX + other.x) / 2 - rect.left;
        const cy = (e.clientY + other.y) / 2 - rect.top;
        if (before > 0) setView((v) => zoomAt(v, after / before, cx, cy, mapFit.minZoom, mapFit.maxZoom));
      }
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const wasTap = e.type === "pointerup" && pointers.current.size === 1 && tapStart.current && !tapStart.current.moved;
    pointers.current.delete(e.pointerId);
    if (wasTap) onBackgroundClick?.();
    tapStart.current = null;
  };

  const placed = useMemo(() => {
    if (!projection) return [];
    const pts = teams.flatMap((team) => {
      const p = projection([team.lon, team.lat]);
      return p ? [{ id: team.abbr, x: p[0] * view.k + view.x, y: p[1] * view.k + view.y }] : [];
    });
    return spreadLogos(pts, logoSize, { separation: mapLogo.separation, threshold: mapLogo.leaderThreshold });
  }, [projection, teams, view, logoSize]);

  const byAbbr = useMemo(() => new Map(teams.map((team) => [team.abbr, team])), [teams]);
  const atOverview = Math.abs(view.k - 1) < 0.01 && Math.abs(view.x) < 1 && Math.abs(view.y) < 1;

  return (
    <div
      ref={containerRef}
      className={styles.map}
      role="region"
      aria-label={t("map.label")}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {paths && (
        <svg className={styles.svg} width={width} height={height} aria-hidden="true">
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <path d={paths.land} fill={colors.mapLand} />
            <path d={paths.borders} fill="none" stroke={colors.mapBorder} vectorEffect="non-scaling-stroke" />
          </g>
          {placed
            .filter((p) => p.displaced)
            .map((p) => (
              <g key={`lead-${p.id}`}>
                <line x1={p.x0} y1={p.y0} x2={p.x} y2={p.y} stroke={colors.leaderLine} strokeWidth={1} />
                <circle cx={p.x0} cy={p.y0} r={2.2} fill={colors.stadiumDot} />
              </g>
            ))}
        </svg>
      )}
      {placed.map((p) => {
        const team = byAbbr.get(p.id);
        if (!team) return null;
        const state = emphasis(p.id);
        const visual = state === "selected" ? logoSize * mapLogo.selectedScale : logoSize;
        const hit = Math.max(visual, mapLogo.minHitArea);
        const name = t(`team.${team.abbr}` as MessageKey);
        return (
          <button
            key={p.id}
            type="button"
            className={styles.logoButton}
            data-emphasis={state}
            data-labelled={showLabels || state === "selected" || undefined}
            style={{ left: p.x - hit / 2, top: p.y - hit / 2, width: hit, height: hit, zIndex: state === "selected" ? 3 : 1 }}
            aria-label={t("map.teamLabel", { team: name, stadium: team.stadium })}
            aria-pressed={state === "selected"}
            onClick={() => onTeamClick(team.abbr)}
          >
            <TeamLogo
              src={getLogo(team.abbr)}
              abbr={team.abbr}
              size={visual}
              color={divisionColors[team.division]}
              opacity={state === "dimmed" ? mapLogo.dimOpacity : 1}
            />
            <span className={styles.label} aria-hidden="true">
              {name}
            </span>
          </button>
        );
      })}
      <div className={styles.zoom} style={{ bottom: `calc(var(--s4) + ${covered}px)` }}>
        <Button variant="icon" className={styles.zoomButton} aria-label={t("map.zoomIn")} onClick={() => zoomBy(mapFit.zoomStep)}>
          +
        </Button>
        <Button variant="icon" className={styles.zoomButton} aria-label={t("map.zoomOut")} onClick={() => zoomBy(1 / mapFit.zoomStep)}>
          −
        </Button>
      </div>
      {!atOverview && (
        <Button
          className={styles.reset}
          style={{ bottom: `calc(var(--s4) + ${covered}px)` }}
          onClick={() => animateTo(IDENTITY)}
        >
          {t("map.reset")}
        </Button>
      )}
    </div>
  );
}
