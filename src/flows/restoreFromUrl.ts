import { parseUrl } from "../core/url";
import type { Lang } from "../data/i18n/messages";
import type { FlowDeps } from "./types";

/** W5: browser back/forward or a shared link restores the same screen (SPEC 5). */
export function restoreFromUrl(deps: FlowDeps, search: string, setLang: (lang: Lang) => void): void {
  const { view, lang } = parseUrl(search, deps.prefix);
  deps.restore(view);
  if (lang && lang !== deps.lang) setLang(lang);
}
