import type { ReactNode } from "react";
import type { LayoutMode } from "../../shared/device/useLayoutMode";
import styles from "./PageLayout.module.css";

export interface PageLayoutProps {
  mode: LayoutMode;
  brand: ReactNode;
  search: ReactNode;
  filters: ReactNode;
  language: ReactNode;
  map: ReactNode;
  /** List / details: a side panel on desktop, a bottom sheet on mobile. */
  panel: ReactNode;
}

/** L1 (SPEC v6 R16, R17). The map fills the screen like a map app; controls float on it.
 *  Desktop: panel on the left (brand, search, list), chips and language over the map.
 *  Mobile: search and language on top, chips below them, the sheet at the bottom. */
export function PageLayout({ mode, brand, search, filters, language, map, panel }: PageLayoutProps) {
  if (mode === "desktop") {
    return (
      <div className={styles.root} data-mode="desktop">
        <aside className={styles.side}>
          <div className={styles.sideTop}>
            <div className={styles.brand}>{brand}</div>
            {search}
          </div>
          {panel}
        </aside>
        <main className={styles.mapArea}>
          {map}
          <div className={styles.overlayDesktop}>
            <div className={styles.filters}>{filters}</div>
            <div className={styles.language}>{language}</div>
          </div>
        </main>
      </div>
    );
  }
  return (
    <div className={styles.root} data-mode="mobile">
      <main className={styles.mapArea}>
        {map}
        <div className={styles.overlayMobile}>
          <div className={styles.searchRow}>
            <div className={styles.searchCell}>{search}</div>
            <div className={styles.language}>{language}</div>
          </div>
          <div className={styles.filters}>{filters}</div>
        </div>
        {panel}
      </main>
    </div>
  );
}
