import type { ConferenceId, DivisionId } from "../../data/teams";
import { CONFERENCES, DIVISIONS } from "../../data/teams";

export type Filter = "all" | ConferenceId | DivisionId;

export const FILTERS: Filter[] = ["all", ...CONFERENCES, ...DIVISIONS];

export function isFilter(value: unknown): value is Filter {
  return typeof value === "string" && (FILTERS as string[]).includes(value);
}

export interface ViewState {
  filter: Filter;
  /** Selected team abbreviation, or null when the standings list is shown. */
  team: string | null;
  /** Teams viewed before the current one, for the back button (no limit). */
  trail: string[];
}

export const initialView: ViewState = { filter: "all", team: null, trail: [] };

export type ViewAction =
  | { type: "setFilter"; filter: Filter }
  | { type: "selectTeam"; team: string }
  | { type: "back" }
  | { type: "closeAll" }
  | { type: "restore"; state: ViewState };

/** C1: owner of the view state and its history. */
export function viewReducer(state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case "setFilter":
      if (action.filter === state.filter) return state;
      return { ...state, filter: action.filter };
    case "selectTeam":
      if (action.team === state.team) return state;
      return {
        ...state,
        team: action.team,
        trail: state.team ? [...state.trail, state.team] : state.trail,
      };
    case "back": {
      if (!state.team) return state;
      const trail = state.trail.slice(0, -1);
      const previous = state.trail[state.trail.length - 1] ?? null;
      return { ...state, team: previous, trail };
    }
    case "closeAll":
      if (!state.team && state.trail.length === 0) return state;
      return { ...state, team: null, trail: [] };
    case "restore":
      return action.state;
  }
}
