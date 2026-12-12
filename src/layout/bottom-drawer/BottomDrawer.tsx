"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useDrawer } from "./DrawerProvider";
import styles from "./BottomDrawer.module.css";

export interface BottomDrawerProps {
  title: string;
  expandLabel: string;
  collapseLabel: string;
  /** Changes when the content changes, so the drawer scrolls back to the top. */
  contentKey: string;
  children: ReactNode;
}

/** L3: drawer over the map on mobile. Collapsed it shows only the title and a toggle;
 *  no swipe gesture is needed (SPEC R17). */
export function BottomDrawer({ title, expandLabel, collapseLabel, contentKey, children }: BottomDrawerProps) {
  const { open, setOpen } = useDrawer();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [contentKey]);

  return (
    <section className={styles.drawer} data-open={open || undefined} aria-label={title}>
      <button
        type="button"
        className={styles.grabberButton}
        aria-expanded={open}
        aria-label={open ? collapseLabel : expandLabel}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.grabber} aria-hidden="true" />
      </button>
      <div className={styles.bar} onClick={() => setOpen(true)}>
        <h2 className={styles.title}>{title}</h2>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-label={expandLabel}
          tabIndex={-1}
          onClick={() => setOpen(true)}
        >
          <span aria-hidden="true" className={styles.chevron} />
        </button>
      </div>
      <div ref={scrollRef} className={styles.content} inert={!open}>
        {children}
      </div>
    </section>
  );
}
