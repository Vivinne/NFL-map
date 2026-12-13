import type { ReactNode } from "react";
import styles from "./SidePanel.module.css";

/** L2: scrolling list / details area of the desktop side panel (SPEC v6 R16). */
export function SidePanel({ children, label, contentKey }: { children: ReactNode; label: string; contentKey: string }) {
  return (
    <section key={contentKey} className={styles.panel} aria-label={label}>
      {children}
    </section>
  );
}
