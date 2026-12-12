import type { Lang } from "../../data/i18n/messages";

const CHINESE = /^zh(-|$)/i;

/** C4: URL first, then the remembered choice, then the browser language (SPEC R23). */
export function decideLang(urlLang: Lang | null, stored: string | null, browserLangs: readonly string[]): Lang {
  if (urlLang) return urlLang;
  if (stored === "en" || stored === "zh") return stored;
  return CHINESE.test(browserLangs[0] ?? "") ? "zh" : "en";
}
