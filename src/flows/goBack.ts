import { viewReducer } from "../core/view";
import { commit } from "./commit";
import type { FlowDeps } from "./types";

/** W3: back to the previous team, or to the standings (SPEC R11). */
export function goBack(deps: FlowDeps): void {
  const next = viewReducer(deps.state, { type: "back" });
  if (next === deps.state) return;
  commit(deps, next, "replace");
}
