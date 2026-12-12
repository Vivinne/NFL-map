"use client";
import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { initialView, viewReducer, type Filter, type ViewState } from "./viewState";

export interface ViewApi {
  state: ViewState;
  setFilter: (filter: Filter) => void;
  selectTeam: (team: string) => void;
  back: () => void;
  closeAll: () => void;
  restore: (state: ViewState) => void;
}

const ViewContext = createContext<ViewApi | null>(null);

export function ViewProvider({ children, initial = initialView }: { children: ReactNode; initial?: ViewState }) {
  const [state, dispatch] = useReducer(viewReducer, initial);
  const api = useMemo<ViewApi>(
    () => ({
      state,
      setFilter: (filter) => dispatch({ type: "setFilter", filter }),
      selectTeam: (team) => dispatch({ type: "selectTeam", team }),
      back: () => dispatch({ type: "back" }),
      closeAll: () => dispatch({ type: "closeAll" }),
      restore: (s) => dispatch({ type: "restore", state: s }),
    }),
    [state],
  );
  return <ViewContext.Provider value={api}>{children}</ViewContext.Provider>;
}

export function useView(): ViewApi {
  const api = useContext(ViewContext);
  if (!api) throw new Error("useView must be used inside ViewProvider");
  return api;
}
