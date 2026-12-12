import { getTeams, type Team } from "../../data/teams";
import type { LayoutMode } from "../../shared/device/useLayoutMode";
import { mapLogo } from "../../shared/tokens/tokens";
import type { Filter } from "../view/viewState";

export function isDivisionFilter(filter: Filter): boolean {
  return filter.includes("-");
}

/** C3: whether a team belongs to the current filter (SPEC R3). */
export function matchesFilter(team: Team, filter: Filter): boolean {
  if (filter === "all") return true;
  if (isDivisionFilter(filter)) return team.division === filter;
  return team.conference === filter;
}

export function getVisibleTeams(filter: Filter): Team[] {
  return getTeams().filter((t) => matchesFilter(t, filter));
}

export type FitTarget = { kind: "overview" } | { kind: "points"; points: [number, number][] };

/** C3: what the map must contain after a filter change (SPEC R4). */
export function getFitTarget(filter: Filter): FitTarget {
  if (!isDivisionFilter(filter)) return { kind: "overview" };
  return { kind: "points", points: getVisibleTeams(filter).map((t) => [t.lon, t.lat]) };
}

export type Emphasis = "selected" | "dimmed" | "normal";

/** C3: selection only adds emphasis; nothing disappears (SPEC P2, R10). */
export function getEmphasis(abbr: string, selected: string | null): Emphasis {
  if (!selected) return "normal";
  return abbr === selected ? "selected" : "dimmed";
}

/** C3: logo size on the map for the current view (SPEC R7). */
export function getLogoSize(filter: Filter, mode: LayoutMode): number {
  if (isDivisionFilter(filter)) return mode === "desktop" ? mapLogo.divisionDesktop : mapLogo.divisionMobile;
  return mode === "desktop" ? mapLogo.overviewDesktop : mapLogo.overviewMobile;
}

/** C3: a selected team outside the new filter is cleared (SPEC R12). */
export function selectionSurvives(team: string | null, filter: Filter): boolean {
  if (!team) return true;
  return getVisibleTeams(filter).some((t) => t.abbr === team);
}
