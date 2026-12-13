"use client";
import type { ReactNode } from "react";
import { useLocale } from "../../core/locale";
import type { MessageKey } from "../../data/i18n/messages";
import { getLogo } from "../../data/logos/logos";
import { formatRecord, type Team } from "../../data/teams";
import { Button, Dot, TeamLogo } from "../../shared/ui";
import { divisionColors, size } from "../../shared/tokens/tokens";
import styles from "./TeamDetail.module.css";

export interface TeamDetailProps {
  team: Team;
  onBack: () => void;
  /** Where the back button goes, e.g. the division name or the previous team. */
  backLabel: string;
  onClose: () => void;
  /** Division table supplied by the shell (features do not import each other). */
  standings: ReactNode;
}

/** F4: one team's details (SPEC R10, R11). */
export function TeamDetail({ team, onBack, backLabel, onClose, standings }: TeamDetailProps) {
  const { t } = useLocale();
  const division = t(`division.${team.division}` as MessageKey);
  const rows: [MessageKey, string][] = [
    ["detail.record", formatRecord(team)],
    ["detail.rank", String(team.divisionRank)],
    ["detail.stadium", team.stadium],
    ["detail.location", `${team.city}, ${team.state}`],
  ];
  return (
    <section className={styles.panel}>
      <div className={styles.nav}>
        <Button onClick={onBack} className={styles.back} aria-label={t("detail.backToList", { name: backLabel })}>
          <span aria-hidden="true" className={styles.backArrow} />
          {backLabel}
        </Button>
        <Button variant="icon" onClick={onClose} aria-label={t("detail.close")}>
          <span aria-hidden="true" className={styles.close}>×</span>
        </Button>
      </div>
      <header className={styles.header}>
        <TeamLogo src={getLogo(team.abbr)} abbr={team.abbr} size={size.detailLogo} color={divisionColors[team.division]} />
        <div className={styles.headerText}>
          <h2 className={styles.name}>{t(`team.${team.abbr}` as MessageKey)}</h2>
          <p className={styles.division}>
            <Dot color={divisionColors[team.division]} />
            {division}
          </p>
        </div>
      </header>
      <dl className={styles.facts}>
        {rows.map(([key, value]) => (
          <div key={key} className={styles.fact}>
            <dt>{t(key)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.standings}>
        <h3 className={styles.standingsTitle}>{t("detail.standings", { division })}</h3>
        {standings}
      </div>
    </section>
  );
}
