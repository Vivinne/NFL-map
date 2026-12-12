import type { Lang } from "../data/i18n/messages";
import { writePref } from "../shared/storage/storage";
import { commit } from "./commit";
import type { FlowDeps } from "./types";

export const LANG_PREF = "lang";

/** W6: only the words change; filter, selection and map stay (SPEC R21, R23). */
export function changeLanguage(deps: FlowDeps, lang: Lang, setLang: (lang: Lang) => void): void {
  if (lang === deps.lang) return;
  setLang(lang);
  writePref(LANG_PREF, lang);
  commit(deps, deps.state, "replace", lang);
}
