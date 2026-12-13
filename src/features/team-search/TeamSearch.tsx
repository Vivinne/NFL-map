"use client";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { useLocale } from "../../core/locale";
import { LANGS, type MessageKey } from "../../data/i18n/messages";
import { getLogo } from "../../data/logos/logos";
import { formatRecord, getTeams, type Team } from "../../data/teams";
import { TeamLogo } from "../../shared/ui";
import { divisionColors, size } from "../../shared/tokens/tokens";
import styles from "./TeamSearch.module.css";

export interface TeamSearchProps {
  onSelect: (abbr: string) => void;
}

const MAX_RESULTS = 6;

/** Matches the team name in either language, the city, the state or the abbreviation. */
export function searchTeams(query: string, nameIn: (lang: (typeof LANGS)[number], key: MessageKey) => string): Team[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return getTeams()
    .filter((team) => {
      const key = `team.${team.abbr}` as MessageKey;
      const haystack = [...LANGS.map((l) => nameIn(l, key)), team.city, team.state, team.abbr, team.stadium];
      return haystack.some((text) => text.toLowerCase().includes(q));
    })
    .slice(0, MAX_RESULTS);
}

/** F7: search box with a short result list (SPEC v6 R24). */
export function TeamSearch({ onSelect }: TeamSearchProps) {
  const { t, tIn } = useLocale();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const results = useMemo(() => searchTeams(query, tIn), [query, tIn]);
  const open = query.trim().length > 0;

  const choose = (team: Team | undefined) => {
    if (!team) return;
    onSelect(team.abbr);
    setQuery("");
    setActive(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      choose(results[active]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setQuery("");
    }
  };

  return (
    <div className={styles.search}>
      <div className={styles.box}>
        <span className={styles.icon} aria-hidden="true" />
        <input
          type="search"
          className={styles.input}
          value={query}
          placeholder={t("search.placeholder")}
          aria-label={t("search.label")}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${listId}-${results[active].abbr}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button type="button" className={styles.clear} aria-label={t("search.clear")} onClick={() => setQuery("")}>
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>
      {open && (
        <ul id={listId} role="listbox" className={styles.results}>
          {results.length === 0 && <li className={styles.empty}>{t("search.noResults")}</li>}
          {results.map((team, i) => (
            <li
              key={team.abbr}
              id={`${listId}-${team.abbr}`}
              role="option"
              aria-selected={i === active}
              className={styles.result}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(team)}
            >
              <TeamLogo src={getLogo(team.abbr)} abbr={team.abbr} size={size.tableLogo} color={divisionColors[team.division]} />
              <span className={styles.resultText}>
                <span className={styles.name}>{t(`team.${team.abbr}` as MessageKey)}</span>
                <span className={styles.meta}>
                  {team.city}, {team.state}
                </span>
              </span>
              <span className={styles.record}>{formatRecord(team)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
