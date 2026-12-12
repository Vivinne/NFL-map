import { viewReducer, type Filter } from "../core/view";
import { selectionSurvives } from "../core/visibility";
import { commit } from "./commit";
import type { FlowDeps } from "./types";

/** W1: new filter; a selected team outside it is cleared (SPEC R3, R4, R12). */
export function changeFilter(deps: FlowDeps, filter: Filter): void {
  let next = viewReducer(deps.state, { type: "setFilter", filter });
  if (!selectionSurvives(next.team, filter)) next = viewReducer(next, { type: "closeAll" });
  if (next === deps.state) return;
  commit(deps, next, "push");
}
