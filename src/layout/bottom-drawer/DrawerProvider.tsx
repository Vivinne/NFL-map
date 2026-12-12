"use client";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export interface DrawerApi {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DrawerContext = createContext<DrawerApi | null>(null);

/** L3: owns whether the mobile drawer is expanded. */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const api = useMemo(() => ({ open, setOpen }), [open]);
  return <DrawerContext.Provider value={api}>{children}</DrawerContext.Provider>;
}

export function useDrawer(): DrawerApi {
  const api = useContext(DrawerContext);
  if (!api) throw new Error("useDrawer must be used inside DrawerProvider");
  return api;
}
