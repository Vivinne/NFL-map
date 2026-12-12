"use client";
import { useState } from "react";
import styles from "./TeamLogo.module.css";

export interface TeamLogoProps {
  src: string | null;
  abbr: string;
  size: number;
  /** Division color used by the text fallback (SPEC 6). */
  color: string;
  opacity?: number;
}

/** S2: official logo with a text fallback when the image is missing or fails to load. */
export function TeamLogo({ src, abbr, size, color, opacity = 1 }: TeamLogoProps) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, opacity };
  if (!src || failed) {
    return (
      <span className={styles.fallback} style={{ ...style, color }} aria-hidden="true">
        {abbr}
      </span>
    );
  }
  return <img src={src} alt="" className={styles.logo} style={style} draggable={false} onError={() => setFailed(true)} />;
}
