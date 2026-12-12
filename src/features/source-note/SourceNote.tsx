"use client";
import { useLocale } from "../../core/locale";
import { dataMeta } from "../../data/teams";
import styles from "./SourceNote.module.css";

/** F5: one line of small grey italic text with season, week and source (SPEC R15). */
export function SourceNote() {
  const { t } = useLocale();
  return (
    <p className={styles.note}>
      {t("source.note", { season: dataMeta.season, week: dataMeta.throughWeek, source: dataMeta.source })}
    </p>
  );
}
