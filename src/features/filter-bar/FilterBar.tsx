"use client";
import { useEffect, useRef } from "react";
import { useLocale } from "../../core/locale";
import type { Filter } from "../../core/view";
import type { MessageKey } from "../../data/i18n/messages";
import { CONFERENCES, DIVISIONS } from "../../data/teams";
import { divisionColors } from "../../shared/tokens/tokens";
import styles from "./FilterBar.module.css";

export interface FilterBarProps {
  filter: Filter;
  onChange: (filter: Filter) => void;
}

/** All, then each conference followed by its divisions once that conference is in use. */
export function chipsFor(filter: Filter): Filter[] {
  const conference = filter === "all" ? null : (filter.split("-")[0] as (typeof CONFERENCES)[number]);
  return [
    "all",
    ...CONFERENCES.flatMap((c) => [c as Filter, ...(c === conference ? DIVISIONS.filter((d) => d.startsWith(`${c}-`)) : [])]),
  ];
}

/** F1: one row of chips floating over the map. Every chip names exactly what it shows.
 *  A conference's division chips appear once that conference is chosen; tapping the
 *  selected chip again steps back out (SPEC v6 R1, R2). */
export function FilterBar({ filter, onChange }: FilterBarProps) {
  const { t } = useLocale();
  const barRef = useRef<HTMLElement>(null);

  // Keep the selected chip on screen when the row is wider than the phone.
  useEffect(() => {
    const bar = barRef.current;
    const chip = bar?.querySelector<HTMLElement>("[data-selected]");
    if (!bar || !chip) return;
    const left = chip.offsetLeft;
    if (left < bar.scrollLeft || left + chip.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollTo({ left: Math.max(0, left - bar.clientWidth / 2 + chip.offsetWidth / 2), behavior: "smooth" });
    }
  }, [filter]);

  return (
    <nav ref={barRef} className={styles.bar} aria-label={t("filter.label")}>
      {chipsFor(filter).map((chip) => {
        const selected = chip === filter;
        const isDivision = chip.includes("-");
        const label = isDivision ? t(`division.${chip}` as MessageKey) : t(`filter.${chip}` as MessageKey);
        return (
          <button
            key={chip}
            type="button"
            className={styles.chip}
            aria-pressed={selected}
            data-selected={selected || undefined}
            onClick={() => onChange(selected ? parentOf(chip) : chip)}
          >
            {isDivision && (
              <span
                className={styles.dot}
                style={{ background: divisionColors[chip as keyof typeof divisionColors] }}
                aria-hidden="true"
              />
            )}
            {label}
          </button>
        );
      })}
    </nav>
  );
}

function parentOf(filter: Filter): Filter {
  if (filter === "all" || filter === "afc" || filter === "nfc") return "all";
  return filter.split("-")[0] as Filter;
}
