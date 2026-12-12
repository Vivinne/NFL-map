import type { DivisionId } from "../../shared/tokens/tokens";

export type { DivisionId };
export type ConferenceId = "afc" | "nfc";
export type Direction = "east" | "north" | "south" | "west";

export interface Team {
  abbr: string;
  name: string;
  conference: ConferenceId;
  division: DivisionId;
  divisionRank: number;
  wins: number;
  losses: number;
  ties: number;
  stadium: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
}

export interface DataMeta {
  season: number;
  seasonType: string;
  throughWeek: number;
  source: string;
  sourceUrl: string;
  retrieved: string;
}

export const CONFERENCES: ConferenceId[] = ["afc", "nfc"];
export const DIRECTIONS: Direction[] = ["east", "north", "south", "west"];
export const DIVISIONS: DivisionId[] = CONFERENCES.flatMap((c) =>
  DIRECTIONS.map((d) => `${c}-${d}` as DivisionId),
);

export function divisionOf(conference: ConferenceId, direction: Direction): DivisionId {
  return `${conference}-${direction}` as DivisionId;
}

export function splitDivision(id: DivisionId): { conference: ConferenceId; direction: Direction } {
  const [conference, direction] = id.split("-") as [ConferenceId, Direction];
  return { conference, direction };
}
