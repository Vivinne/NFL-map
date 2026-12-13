"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useDrawer } from "./DrawerProvider";
import styles from "./BottomDrawer.module.css";

export interface BottomDrawerProps {
  label: string;
  expandLabel: string;
  collapseLabel: string;
  /** Changes when the content changes, so the sheet scrolls back to the top. */
  contentKey: string;
  children: ReactNode;
}

/** L3: bottom sheet over the map on mobile. Collapsed, it shows the top of its content
 *  (title and hint) and the whole collapsed sheet is one tap target to open it. No swipe
 *  gesture is needed (SPEC v6 R17). */
export function BottomDrawer({ label, expandLabel, collapseLabel, contentKey, children }: BottomDrawerProps) {
  const { open, setOpen } = useDrawer();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [contentKey]);

  return (
    <section className={styles.drawer} data-open={open || undefined} aria-label={label}>
      <button
        type="button"
        className={styles.handle}
        aria-expanded={open}
        aria-label={open ? collapseLabel : expandLabel}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.grabber} aria-hidden="true" />
      </button>
      <div ref={scrollRef} className={styles.content}>
        {children}
      </div>
      {!open && (
        <button type="button" className={styles.cover} aria-hidden="true" tabIndex={-1} onClick={() => setOpen(true)} />
      )}
    </section>
  );
}
