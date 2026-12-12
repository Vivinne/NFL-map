"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { format, messages, type Lang, type MessageKey } from "../../data/i18n/messages";

export interface LocaleApi {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, values?: Record<string, string | number>) => string;
  /** Message in a specific language (the switch shows each language in its own words). */
  tIn: (lang: Lang, key: MessageKey) => string;
}

const LocaleContext = createContext<LocaleApi | null>(null);

export function LocaleProvider({ children, initial }: { children: ReactNode; initial: Lang }) {
  const [lang, setLang] = useState<Lang>(initial);
  const t = useCallback<LocaleApi["t"]>((key, values) => format(messages[lang][key], values), [lang]);
  const api = useMemo<LocaleApi>(
    () => ({ lang, setLang, t, tIn: (l, key) => messages[l][key] }),
    [lang, t],
  );
  return <LocaleContext.Provider value={api}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleApi {
  const api = useContext(LocaleContext);
  if (!api) throw new Error("useLocale must be used inside LocaleProvider");
  return api;
}
