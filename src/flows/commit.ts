import { buildSearch, writeUrl } from "../core/url";
import type { ViewState } from "../core/view";
import type { Lang } from "../data/i18n/messages";
import type { FlowDeps } from "./types";

/** Applies the next view and mirrors it in the address bar. */
export function commit(deps: FlowDeps, next: ViewState, mode: "push" | "replace", lang: Lang = deps.lang): void {
  if (next !== deps.state) deps.restore(next);
  const existing = typeof window === "undefined" ? "" : window.location.search;
  writeUrl(buildSearch(next, lang, deps.prefix, existing), mode);
}
