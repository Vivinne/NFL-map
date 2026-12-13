/**
 * S1 tokens: the single home of every visual value (SPEC 7-1).
 * Other modules read these values, either directly (TypeScript) or through
 * the CSS custom properties produced by `cssVariables` (CSS Modules).
 */

export type DivisionId =
  | "afc-east"
  | "afc-north"
  | "afc-south"
  | "afc-west"
  | "nfc-east"
  | "nfc-north"
  | "nfc-south"
  | "nfc-west";

export const divisionColors: Record<DivisionId, string> = {
  "afc-east": "#C8102E",
  "afc-north": "#E35205",
  "afc-south": "#B7791F",
  "afc-west": "#A21C5B",
  "nfc-east": "#1D4ED8",
  "nfc-north": "#0E7490",
  "nfc-south": "#0F8A5F",
  "nfc-west": "#5B3FC4",
};

export const colors = {
  ink: "#111827",
  ink2: "#4B5563",
  ink3: "#6B7280",
  disabled: "#C4C9D1",
  line: "#E5E7EB",
  surface: "#FFFFFF",
  selectedRow: "#F3F4F6",
  pressed: "#F3F4F6",
  mapWater: "#EEF1F5",
  mapLand: "#FFFFFF",
  mapBorder: "#DADFE6",
  leaderLine: "#64748B",
  stadiumDot: "#0B1220",
  focus: "#1D4ED8",
  grabber: "#D1D5DB",
  shadow: "rgba(17, 24, 39, 0.08)",
  logoShadow: "rgba(11, 18, 32, 0.28)",
};

export const fontFamily = "'Plus Jakarta Sans', 'Noto Sans TC', system-ui, sans-serif";

/** Five-step type scale: [size px, line-height px]. */
export const type = {
  caption: [12, 16],
  secondary: [13, 18],
  body: [14, 20],
  title: [16, 24],
  teamName: [18, 26],
} as const;

export const weight = { regular: 400, medium: 500, semibold: 600 } as const;

/** 4 px grid. */
export const space = { s1: 4, s2: 8, s3: 12, s4: 16, s5: 20, s6: 24 } as const;

export const radius = { small: 8, drawer: 14, pill: 999 } as const;

export const size = {
  headerDesktop: 56,
  headerMobileTop: 48,
  filterRowMobile: 44,
  sidePanel: 380,
  /** Height of the floating controls over the map. */
  overlayDesktop: 56,
  overlayMobile: 112,
  touchTarget: 44,
  pointerTarget: 36,
  zoomButton: 36,
  leaderRow: 52,
  tableRow: 44,
  detailRow: 40,
  leaderLogo: 26,
  tableLogo: 20,
  detailLogo: 48,
  dot: 6,
  underline: 2,
  hairline: 1,
  focusRing: 2,
  grabberWidth: 32,
  grabberHeight: 4,
  drawerPeek: 96,
  drawerOpenRatio: 0.62,
  pressOffset: 1,
} as const;

/** Logo sizes on the map, in screen pixels (SPEC R7). */
export const mapLogo = {
  overviewDesktop: 34,
  overviewMobile: 26,
  divisionDesktop: 56,
  divisionMobile: 40,
  selectedScale: 1.35,
  dimOpacity: 0.55,
  minHitArea: 24,
  /** Displacement (as a share of logo size) above which a leader line is drawn. */
  leaderThreshold: 0.6,
  separation: 0.95,
} as const;

export const breakpoint = { desktopMin: 900 } as const;

export const motion = { mapMs: 320, drawerMs: 220 } as const;

export const mapFit = {
  overviewPadding: 24,
  divisionInset: 0.22,
  zoomStep: 1.5,
  /** Zoom used when a team picked from the list is brought into view. */
  focusZoom: 2.5,
  minZoom: 1,
  maxZoom: 8,
} as const;

const px = (n: number) => `${n}px`;

/** CSS custom properties applied on the map root element only. */
export const cssVariables: Record<string, string> = {
  "--font": fontFamily,
  "--ink": colors.ink,
  "--ink2": colors.ink2,
  "--ink3": colors.ink3,
  "--disabled": colors.disabled,
  "--line": colors.line,
  "--surface": colors.surface,
  "--selected-row": colors.selectedRow,
  "--pressed": colors.pressed,
  "--map-water": colors.mapWater,
  "--focus": colors.focus,
  "--grabber": colors.grabber,
  "--shadow": colors.shadow,
  "--logo-shadow-filter": `drop-shadow(0 1px 1.5px ${colors.logoShadow})`,
  "--fs-caption": px(type.caption[0]),
  "--lh-caption": px(type.caption[1]),
  "--fs-secondary": px(type.secondary[0]),
  "--lh-secondary": px(type.secondary[1]),
  "--fs-body": px(type.body[0]),
  "--lh-body": px(type.body[1]),
  "--fs-title": px(type.title[0]),
  "--lh-title": px(type.title[1]),
  "--fs-team": px(type.teamName[0]),
  "--fs-input": px(type.title[0]),
  "--lh-team": px(type.teamName[1]),
  "--w-regular": String(weight.regular),
  "--w-medium": String(weight.medium),
  "--w-semibold": String(weight.semibold),
  "--s1": px(space.s1),
  "--s2": px(space.s2),
  "--s3": px(space.s3),
  "--s4": px(space.s4),
  "--s5": px(space.s5),
  "--s6": px(space.s6),
  "--r-small": px(radius.small),
  "--r-drawer": px(radius.drawer),
  "--pill": px(radius.pill),
  "--float-shadow": `0 1px 2px ${colors.shadow}, 0 2px 8px ${colors.shadow}`,
  "--label-halo": `0 0 2px ${colors.surface}, 0 0 2px ${colors.surface}, 0 0 3px ${colors.surface}`,
  "--header-desktop": px(size.headerDesktop),
  "--header-mobile-top": px(size.headerMobileTop),
  "--filter-row-mobile": px(size.filterRowMobile),
  "--side-panel": px(size.sidePanel),
  "--touch": px(size.touchTarget),
  "--pointer": px(size.pointerTarget),
  "--zoom-button": px(size.zoomButton),
  "--leader-row": px(size.leaderRow),
  "--table-row": px(size.tableRow),
  "--detail-row": px(size.detailRow),
  "--leader-logo": px(size.leaderLogo),
  "--table-logo": px(size.tableLogo),
  "--detail-logo": px(size.detailLogo),
  "--dot": px(size.dot),
  "--underline": px(size.underline),
  "--hairline": px(size.hairline),
  "--focus-ring": px(size.focusRing),
  "--grabber-w": px(size.grabberWidth),
  "--grabber-h": px(size.grabberHeight),
  "--drawer-peek": px(size.drawerPeek),
  "--press-offset": px(size.pressOffset),
  "--drawer-ms": `${motion.drawerMs}ms`,
  "--drawer-open": `${Math.round(size.drawerOpenRatio * 100)}%`,
};
