import { useSyncExternalStore } from "react";
import { breakpoint } from "../tokens/tokens";

export type LayoutMode = "desktop" | "mobile";

const query = `(min-width: ${breakpoint.desktopMin}px)`;

export function modeForWidth(width: number): LayoutMode {
  return width >= breakpoint.desktopMin ? "desktop" : "mobile";
}

function subscribe(onChange: () => void): () => void {
  const list = window.matchMedia(query);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}

function getSnapshot(): LayoutMode {
  return window.matchMedia(query).matches ? "desktop" : "mobile";
}

/** S4: "desktop" at 900 px and wider, otherwise "mobile". Null during server render. */
export function useLayoutMode(): LayoutMode | null {
  return useSyncExternalStore<LayoutMode | null>(subscribe, getSnapshot, () => null);
}
