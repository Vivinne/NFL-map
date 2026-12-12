import en from "./en.json";
import zhHant from "./zh-Hant.json";

export type Lang = "en" | "zh";
export const LANGS: Lang[] = ["en", "zh"];
export type MessageKey = keyof typeof en;

/** D5: every user-visible string, in English and Traditional Chinese (SPEC E3). */
export const messages: Record<Lang, Record<MessageKey, string>> = {
  en,
  zh: zhHant as Record<MessageKey, string>,
};

/** Fills {placeholders} in a message. */
export function format(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    values[name] === undefined ? `{${name}}` : String(values[name]),
  );
}
