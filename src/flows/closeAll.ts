import { viewReducer } from "../core/view";
import { commit } from "./commit";
import type { FlowDeps } from "./types";

/** W4: clear the selection, keep the filter (SPEC R11, R13). */
export function closeAll(deps: FlowDeps): void {
  const next = viewReducer(deps.state, { type: "closeAll" });
  if (next === deps.state) return;
  commit(deps, next, "replace");
}
