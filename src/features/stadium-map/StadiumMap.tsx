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
import { easeInOut, fitPoints, IDENTITY, lerp, zoomAt, type ViewTransform } from "./transform";
import styles from "./StadiumMap.module.css";

export interface StadiumMapProps {
  teams: Team[];
  fitTarget: FitTarget;
  /** Changes whenever the map should refit (e.g. a new filter). */
  fitKey: string;
  logoSize: number;
  emphasis: (abbr: string) => Emphasis;
  onTeamClick: (abbr: string) => void;
  /** Bottom strip always covered by another element (the collapsed mobile drawer), in px. */
  coverPx?: number;
  /** Share of the height covered right now (the open mobile drawer); 0 when nothing covers it. */
  coverRatio?: number;
}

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

/** F2: the map, the logos and the zoom controls. Reports logo clicks only. */
export function StadiumMap({
  teams,
  fitTarget,
  fitKey,
  logoSize,
  emphasis,
  onTeamClick,
  coverPx = 0,
  coverRatio = 0,
}: StadiumMapProps) {
  const { t } = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, height } = useSize(containerRef);
  const [view, setView] = useState<ViewTransform>(IDENTITY);
  const viewRef = useRef(view);
  viewRef.current = view;
  const animation = useRef<number | null>(null);
  const hasFitted = useRef(false);

  const projection: GeoProjection | null = useMemo(() => {
    if (width === 0 || height === 0) return null;
    const pad = mapFit.overviewPadding;
    return geoAlbersUsa().fitExtent([[pad, pad], [width - pad, height - pad - coverPx]], lower48);
  }, [width, height, coverPx]);
  const covered = Math.max(coverPx, Math.round(coverRatio * height));

  const paths = useMemo(() => {
    if (!projection) return null;
    const path = geoPath(projection);
    return { land: path(lower48) ?? "", borders: path(stateBorders) ?? "" };
  }, [projection]);

  const targetFor = useCallback(
    (target: FitTarget): ViewTransform => {
      if (!projection || target.kind === "overview") return IDENTITY;
      const pts = target.points
        .map((p) => projection(p))
        .filter((p): p is [number, number] => p !== null);
      return fitPoints(pts, width, height - covered, mapFit.divisionInset, mapFit.maxZoom);
    },
    [projection, width, height, covered],
  );

  const animateTo = useCallback((next: ViewTransform, instant = false) => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    if (instant || prefersReducedMotion()) {
      setView(next);
      return;
    }
    const from = viewRef.current;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / motion.mapMs);
      setView(lerp(from, next, easeInOut(p)));
      animation.current = p < 1 ? requestAnimationFrame(step) : null;
    };
    animation.current = requestAnimationFrame(step);
  }, []);

  // Refit when the filter changes; the first fit (page load or restore) is instant.
  useEffect(() => {
    if (!projection) return;
    animateTo(targetFor(fitTarget), !hasFitted.current);
    hasFitted.current = true;
  }, [fitKey, projection, covered]);

  useEffect(() => () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
  }, []);

  const zoomBy = (factor: number) =>
    animateTo(zoomAt(viewRef.current, factor, width / 2, height / 2, mapFit.minZoom, mapFit.maxZoom));

  // Wheel zoom around the cursor.
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    setView((v) => zoomAt(v, factor, e.clientX - rect.left, e.clientY - rect.top, mapFit.minZoom, mapFit.maxZoom));
  };

  // Drag to pan, two fingers to pinch.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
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
    pointers.current.delete(e.pointerId);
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
        return (
          <button
            key={p.id}
            type="button"
            className={styles.logoButton}
            data-emphasis={state}
            style={{ left: p.x - hit / 2, top: p.y - hit / 2, width: hit, height: hit, zIndex: state === "selected" ? 2 : 1 }}
            aria-label={t("map.teamLabel", { team: t(`team.${team.abbr}` as MessageKey), stadium: team.stadium })}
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
          </button>
        );
      })}
      <div className={styles.zoom} style={{ bottom: `calc(var(--s4) + ${coverPx}px)` }}>
        <Button variant="icon" className={styles.zoomButton} aria-label={t("map.zoomIn")} onClick={() => zoomBy(mapFit.zoomStep)}>
          +
        </Button>
        <Button variant="icon" className={styles.zoomButton} aria-label={t("map.zoomOut")} onClick={() => zoomBy(1 / mapFit.zoomStep)}>
          −
        </Button>
        <Button variant="icon" className={styles.zoomButton} aria-label={t("map.reset")} onClick={() => animateTo(targetFor(fitTarget))}>
          ⟲
        </Button>
      </div>
    </div>
  );
}
