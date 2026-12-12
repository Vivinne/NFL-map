"use client";
import { useLocale } from "../../core/locale";
import { LANGS, type Lang } from "../../data/i18n/messages";
import styles from "./LanguageSwitch.module.css";

export interface LanguageSwitchProps {
  onChange: (lang: Lang) => void;
}

const ORDER: Lang[] = ["zh", "en"];

/** F6: Chinese / English text switch; each language is written in its own words (SPEC R20). */
export function LanguageSwitch({ onChange }: LanguageSwitchProps) {
  const { lang, t, tIn } = useLocale();
  return (
    <div className={styles.switch} role="group" aria-label={t("lang.label")}>
      {ORDER.filter((l) => LANGS.includes(l)).map((l, i) => (
        <span key={l} className={styles.item}>
          {i > 0 && <span className={styles.slash} aria-hidden="true">/</span>}
          <button
            type="button"
            lang={l === "zh" ? "zh-Hant" : "en"}
            className={styles.option}
            aria-pressed={lang === l}
            data-selected={lang === l || undefined}
            onClick={() => l !== lang && onChange(l)}
          >
            {tIn(l, "lang.self")}
          </button>
        </span>
      ))}
    </div>
  );
}
