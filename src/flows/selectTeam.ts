import { viewReducer } from "../core/view";
import { commit } from "./commit";
import type { FlowDeps } from "./types";

/** W2: show one team's details; on mobile the drawer opens (SPEC R10, R17). */
export function selectTeam(deps: FlowDeps, abbr: string, openDrawer?: () => void): void {
  const next = viewReducer(deps.state, { type: "selectTeam", team: abbr });
  openDrawer?.();
  if (next === deps.state) return;
  commit(deps, next, "push");
}
