import { splitDivision, divisionOf, type ConferenceId, type Direction } from "../../data/teams";
import type { Filter } from "./viewState";

export type FilterTab = "all" | ConferenceId | Direction;

/** Conference the division tabs refer to; null when "All" is selected (SPEC R1). */
export function activeConference(filter: Filter): ConferenceId | null {
  if (filter === "all") return null;
  if (filter === "afc" || filter === "nfc") return filter;
  return splitDivision(filter).conference;
}

export function activeDirection(filter: Filter): Direction | null {
  if (filter === "all" || filter === "afc" || filter === "nfc") return null;
  return splitDivision(filter).direction;
}

/** Whether a tab shows as selected. A division filter also marks its conference. */
export function isTabSelected(filter: Filter, tab: FilterTab): boolean {
  if (tab === "all") return filter === "all";
  if (tab === "afc" || tab === "nfc") return activeConference(filter) === tab;
  return activeDirection(filter) === tab;
}

/** Direction tabs can only be used once a conference is chosen (SPEC R1). */
export function isTabEnabled(filter: Filter, tab: FilterTab): boolean {
  if (tab === "all" || tab === "afc" || tab === "nfc") return true;
  return activeConference(filter) !== null;
}

/** C1: the filter after pressing a tab (SPEC R1, R2). */
export function nextFilter(filter: Filter, tab: FilterTab): Filter {
  if (tab === "all") return "all";
  const conference = activeConference(filter);
  const direction = activeDirection(filter);
  if (tab === "afc" || tab === "nfc") {
    return direction ? divisionOf(tab, direction) : tab;
  }
  if (!conference) return filter;
  if (direction === tab) return conference;
  return divisionOf(conference, tab);
}
