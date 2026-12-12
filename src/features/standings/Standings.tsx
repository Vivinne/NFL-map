"use client";
import { useLocale } from "../../core/locale";
import { activeConference, type Filter } from "../../core/view";
import { isDivisionFilter } from "../../core/visibility";
import type { MessageKey } from "../../data/i18n/messages";
import { getLogo } from "../../data/logos/logos";
import { CONFERENCES, DIVISIONS, formatRecord, getDivision, getDivisionLeader, type DivisionId, type Team } from "../../data/teams";
import { Dot, TeamLogo } from "../../shared/ui";
import { divisionColors, size } from "../../shared/tokens/tokens";
import styles from "./Standings.module.css";

export interface StandingsProps {
  filter: Filter;
  onTeamClick: (abbr: string) => void;
}

/** F3: division leaders (All / AFC / NFC) or one division's full table (SPEC R9). */
export function Standings({ filter, onTeamClick }: StandingsProps) {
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
          <p className={styles.subtitle}>{t("division.subtitle")}</p>
        </header>
        <DivisionTable division={division} highlight={null} onTeamClick={onTeamClick} />
      </section>
    );
  }
  const conference = activeConference(filter);
  const groups = CONFERENCES.filter((c) => !conference || c === conference);
  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>{t("leaders.title")}</h2>
        <p className={styles.subtitle}>{t("leaders.subtitle")}</p>
      </header>
      {groups.map((c) => (
        <div key={c} className={styles.group}>
          <h3 className={styles.groupTitle}>{t(`group.${c}`)}</h3>
          <ul className={styles.list}>
            {DIVISIONS.filter((d) => d.startsWith(c)).map((d) => {
              const leader = getDivisionLeader(d);
              return leader ? <LeaderRow key={d} team={leader} onTeamClick={onTeamClick} /> : null;
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

function LeaderRow({ team, onTeamClick }: { team: Team; onTeamClick: (abbr: string) => void }) {
  const { t } = useLocale();
  return (
    <li>
      <button type="button" className={styles.leaderRow} onClick={() => onTeamClick(team.abbr)}>
        <TeamLogo src={getLogo(team.abbr)} abbr={team.abbr} size={size.leaderLogo} color={divisionColors[team.division]} />
        <span className={styles.leaderText}>
          <span className={styles.teamName}>{t(`team.${team.abbr}` as MessageKey)}</span>
          <span className={styles.meta}>
            <Dot color={divisionColors[team.division]} />
            {t(`division.${team.division}` as MessageKey)}
          </span>
        </span>
        <span className={styles.record}>{formatRecord(team)}</span>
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
