import type { ReactNode } from "react";
import styles from "./SidePanel.module.css";

/** L2: fixed 360 px panel on the right, always visible on desktop (SPEC R16). */
export function SidePanel({ children, label }: { children: ReactNode; label: string }) {
  return (
    <aside className={styles.panel} aria-label={label}>
      {children}
    </aside>
  );
}
