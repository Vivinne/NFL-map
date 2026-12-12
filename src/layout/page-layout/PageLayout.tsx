import type { ReactNode } from "react";
import type { LayoutMode } from "../../shared/device/useLayoutMode";
import styles from "./PageLayout.module.css";

export interface PageLayoutProps {
  mode: LayoutMode;
  brand: ReactNode;
  filters: ReactNode;
  language: ReactNode;
  map: ReactNode;
  /** Side panel (desktop) or bottom drawer (mobile), already wrapped by the shell. */
  panel: ReactNode;
}

/** L1: header + map + panel. Desktop: one 56 px header row and a 360 px side panel (SPEC R16).
 *  Mobile: brand and language on row one, filters on row two, map full width (SPEC R17). */
export function PageLayout({ mode, brand, filters, language, map, panel }: PageLayoutProps) {
  return (
    <div className={styles.root} data-mode={mode}>
      <header className={styles.header}>
        <div className={styles.brand}>{brand}</div>
        <div className={styles.filters}>{filters}</div>
        <div className={styles.language}>{language}</div>
      </header>
      <main className={styles.body}>
        <div className={styles.map}>{map}</div>
        {panel}
      </main>
    </div>
  );
}
