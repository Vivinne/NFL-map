import { getTeam } from "../../data/teams";
import type { Lang } from "../../data/i18n/messages";
import { initialView, isFilter, type ViewState } from "../view/viewState";

export interface UrlState {
  view: ViewState;
  lang: Lang | null;
}

const keys = (prefix: string) => ({ view: `${prefix}view`, team: `${prefix}team`, lang: `${prefix}lang` });

/** C2: reads the view from the address. Unknown values are ignored (SPEC 6). */
export function parseUrl(search: string, prefix = ""): UrlState {
  const params = new URLSearchParams(search);
  const k = keys(prefix);
  const rawView = params.get(k.view);
  const filter = isFilter(rawView) ? rawView : initialView.filter;
  const team = getTeam(params.get(k.team))?.abbr ?? null;
  const rawLang = params.get(k.lang);
  const lang = rawLang === "en" || rawLang === "zh" ? rawLang : null;
  return { view: { filter, team, trail: [] }, lang };
}

/** C2: builds the query string, keeping parameters that belong to a host site. */
export function buildSearch(view: ViewState, lang: Lang, prefix = "", existing = ""): string {
  const params = new URLSearchParams(existing);
  const k = keys(prefix);
  if (view.filter === "all") params.delete(k.view);
  else params.set(k.view, view.filter);
  if (view.team) params.set(k.team, view.team.toLowerCase());
  else params.delete(k.team);
  params.set(k.lang, lang);
  const text = params.toString();
  return text ? `?${text}` : "";
}

/** Writes the address only when it changes (iOS limits rapid history writes). */
export function writeUrl(search: string, mode: "push" | "replace"): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.search === search) return false;
  const url = `${window.location.pathname}${search}${window.location.hash}`;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  return true;
}
