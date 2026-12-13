"use client";
import { useLocale } from "../../core/locale";
import type { Filter } from "../../core/view";
import { isDivisionFilter } from "../../core/visibility";
import type { MessageKey } from "../../data/i18n/messages";
import { getLogo } from "../../data/logos/logos";
import { CONFERENCES, DIVISIONS, formatRecord, getDivision, getDivisionLeader, type DivisionId } from "../../data/teams";
import { Dot, TeamLogo } from "../../shared/ui";
import { divisionColors, size } from "../../shared/tokens/tokens";
import styles from "./Standings.module.css";

export interface StandingsProps {
  filter: Filter;
  onTeamClick: (abbr: string) => void;
  onDivisionClick: (division: DivisionId) => void;
}

/** F3: the list beside the map. All / AFC / NFC: one row per division (with its leader) that
 *  opens the division. A division: its four teams, each opening the team (SPEC v6 R9). */
export function Standings({ filter, onTeamClick, onDivisionClick }: StandingsProps) {
  const { t } = useLocale();
  if (isDivisionFilter(filter)) {
    const division = filter as DivisionId;
    return (
      <section className={styles.panel}>
        <header className={styles.header}>
          <h2 className={styles.title}>
            <Dot color={divisionColors[division]} />
            {t(`division.${division}` as MessageKey)}
          </h2>
          <p className={styles.subtitle}>{t("browse.divisionHint")}</p>
        </header>
        <ul className={styles.list}>
          {getDivision(division).map((team) => (
            <li key={team.abbr}>
              <button type="button" className={styles.row} onClick={() => onTeamClick(team.abbr)}>
                <span className={styles.rank}>{team.divisionRank}</span>
                <TeamLogo src={getLogo(team.abbr)} abbr={team.abbr} size={size.leaderLogo} color={divisionColors[team.division]} />
                <span className={styles.rowText}>
                  <span className={styles.teamName}>{t(`team.${team.abbr}` as MessageKey)}</span>
                  <span className={styles.meta}>{team.stadium}</span>
                </span>
                <span className={styles.record}>{formatRecord(team)}</span>
                <span className={styles.chevron} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  const conference = filter === "afc" || filter === "nfc" ? filter : null;
  const groups = CONFERENCES.filter((c) => !conference || c === conference);
  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>{conference ? t(`filter.${conference}`) : t("browse.titleAll")}</h2>
        <p className={styles.subtitle}>{t("browse.hint")}</p>
      </header>
      {groups.map((c) => (
        <div key={c} className={styles.group}>
          {!conference && <h3 className={styles.groupTitle}>{t(`filter.${c}`)}</h3>}
          <ul className={styles.list}>
            {DIVISIONS.filter((d) => d.startsWith(c)).map((d) => (
              <DivisionRow key={d} division={d} onClick={() => onDivisionClick(d)} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function DivisionRow({ division, onClick }: { division: DivisionId; onClick: () => void }) {
  const { t } = useLocale();
  const leader = getDivisionLeader(division);
  return (
    <li>
      <button type="button" className={styles.row} onClick={onClick}>
        {leader && (
          <TeamLogo src={getLogo(leader.abbr)} abbr={leader.abbr} size={size.leaderLogo} color={divisionColors[division]} />
        )}
        <span className={styles.rowText}>
          <span className={styles.teamName}>
            <Dot color={divisionColors[division]} />
            {t(`division.${division}` as MessageKey)}
          </span>
          {leader && (
            <span className={styles.meta}>
              {t("browse.leader", { team: t(`team.${leader.abbr}` as MessageKey), record: formatRecord(leader) })}
            </span>
          )}
        </span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>
    </li>
  );
}

export interface DivisionTableProps {
  division: DivisionId;
  /** Team whose row gets the light grey background. */
  highlight: string | null;
  onTeamClick: (abbr: string) => void;
}

/** F3: rank, team, W, L, T for one division. Also used inside the team detail (via the shell). */
export function DivisionTable({ division, highlight, onTeamClick }: DivisionTableProps) {
  const { t } = useLocale();
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col" className={styles.teamHead} colSpan={2}>
            {t("table.team")}
          </th>
          <th scope="col" className={styles.num}>{t("table.wins")}</th>
          <th scope="col" className={styles.num}>{t("table.losses")}</th>
          <th scope="col" className={styles.num}>{t("table.ties")}</th>
        </tr>
      </thead>
      <tbody>
        {getDivision(division).map((team) => (
          <tr key={team.abbr} data-highlight={team.abbr === highlight || undefined}>
            <td className={styles.rank}>{team.divisionRank}</td>
            <td className={styles.teamCell}>
              <button
                type="button"
                className={styles.teamButton}
                aria-current={team.abbr === highlight || undefined}
                onClick={() => onTeamClick(team.abbr)}
              >
                <TeamLogo src={getLogo(team.abbr)} abbr={team.abbr} size={size.tableLogo} color={divisionColors[team.division]} />
                <span className={styles.teamName}>{t(`team.${team.abbr}` as MessageKey)}</span>
              </button>
            </td>
            <td className={styles.num}>{team.wins}</td>
            <td className={styles.num}>{team.losses}</td>
            <td className={styles.num}>{team.ties}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
