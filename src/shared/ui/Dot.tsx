import styles from "./Dot.module.css";

/** Small division color dot (the only place division colors appear in text areas). */
export function Dot({ color }: { color: string }) {
  return <span className={styles.dot} style={{ background: color }} aria-hidden="true" />;
}
