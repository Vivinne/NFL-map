import generated from "./teams.generated.json";
import type { ConferenceId, DataMeta, DivisionId, Team } from "./types";

const all = generated.teams as Team[];

export const dataMeta = generated.meta as DataMeta;

export function getTeams(): readonly Team[] {
  return all;
}

export function getTeam(abbr: string | null | undefined): Team | null {
  if (!abbr) return null;
  return all.find((t) => t.abbr === abbr.toUpperCase()) ?? null;
}

/** Teams of one division, in NFL.com rank order. */
export function getDivision(id: DivisionId): Team[] {
  return all.filter((t) => t.division === id).sort((a, b) => a.divisionRank - b.divisionRank);
}

export function getConference(id: ConferenceId): Team[] {
  return all.filter((t) => t.conference === id);
}

export function getDivisionLeader(id: DivisionId): Team | null {
  return getDivision(id)[0] ?? null;
}

/** SPEC R14: "10-2" without ties, "7-4-1" with ties. */
export function formatRecord(t: Pick<Team, "wins" | "losses" | "ties">): string {
  return t.ties > 0 ? `${t.wins}-${t.losses}-${t.ties}` : `${t.wins}-${t.losses}`;
}
