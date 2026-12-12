import { describe, expect, it } from "vitest";
import { DIVISIONS, dataMeta, formatRecord, getConference, getDivision, getDivisionLeader, getTeam, getTeams } from ".";

describe("D2 teams", () => {
  it("has 32 teams, 16 per conference, 4 per division", () => {
    expect(getTeams()).toHaveLength(32);
    expect(getConference("afc")).toHaveLength(16);
    for (const d of DIVISIONS) expect(getDivision(d)).toHaveLength(4);
  });

  it("formats records with and without ties", () => {
    expect(formatRecord({ wins: 10, losses: 2, ties: 0 })).toBe("10-2");
    expect(formatRecord({ wins: 7, losses: 4, ties: 1 })).toBe("7-4-1");
    expect(formatRecord({ wins: 0, losses: 0, ties: 0 })).toBe("0-0");
  });

  it("finds teams case-insensitively and returns null for unknown codes", () => {
    expect(getTeam("chi")?.name).toBe("Chicago Bears");
    expect(getTeam("XYZ")).toBeNull();
    expect(getTeam(null)).toBeNull();
  });

  it("orders a division by NFL.com rank", () => {
    expect(getDivision("nfc-north").map((t) => t.abbr)).toEqual(["CHI", "DET", "MIN", "GB"]);
    expect(getDivisionLeader("afc-east")?.abbr).toBe("BUF");
  });

  it("exposes season, week and source", () => {
    expect(dataMeta).toMatchObject({ season: 2026, throughWeek: 13, source: "NFL.com" });
  });
});
