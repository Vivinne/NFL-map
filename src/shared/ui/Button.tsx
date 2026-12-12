import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "text": label button; "icon": square 44 px hit area for a single glyph. */
  variant?: "text" | "icon";
  children: ReactNode;
}

/** S2 base button: visible press feedback (tint + 1 px shift), pointer cursor, focus ring. */
export function Button({ variant = "text", className, children, type = "button", ...rest }: ButtonProps) {
  const classes = [styles.button, variant === "icon" ? styles.icon : styles.text, className]
    .filter(Boolean)
    .join(" ");
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
