"use client";
import { useLocale } from "../../core/locale";
import { isTabEnabled, isTabSelected, nextFilter, activeConference, type Filter, type FilterTab } from "../../core/view";
import { DIRECTIONS, divisionOf } from "../../data/teams";
import { divisionColors } from "../../shared/tokens/tokens";
import styles from "./FilterBar.module.css";

export interface FilterBarProps {
  filter: Filter;
  onChange: (filter: Filter) => void;
}

const GROUPS: FilterTab[] = ["all", "afc", "nfc"];

/** F1: text tabs for All / AFC / NFC and the four directions (SPEC R1, R2). */
export function FilterBar({ filter, onChange }: FilterBarProps) {
  const { t } = useLocale();
  const conference = activeConference(filter);

  const renderTab = (tab: FilterTab) => {
    const selected = isTabSelected(filter, tab);
    const enabled = isTabEnabled(filter, tab);
    const isDirection = !GROUPS.includes(tab);
    const underline =
      isDirection && conference && selected
        ? divisionColors[divisionOf(conference, tab as (typeof DIRECTIONS)[number])]
        : undefined;
    const label = isDirection ? t(`direction.${tab}` as "direction.east") : t(`filter.${tab}` as "filter.all");
    return (
      <button
        key={tab}
        type="button"
        className={styles.tab}
        aria-pressed={selected}
        disabled={!enabled}
        data-selected={selected || undefined}
        style={underline ? { ["--tab-underline" as string]: underline } : undefined}
        onClick={() => {
          const next = nextFilter(filter, tab);
          if (next !== filter) onChange(next);
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <nav className={styles.bar} aria-label={t("filter.label")}>
      <div className={styles.group}>{GROUPS.map(renderTab)}</div>
      <span className={styles.divider} aria-hidden="true" />
      <div className={styles.group}>{DIRECTIONS.map(renderTab)}</div>
    </nav>
  );
}
