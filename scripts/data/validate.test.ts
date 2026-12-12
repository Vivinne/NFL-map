import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseCsv, validateTeams, type SourceTeam } from "./validate";

const csv = readFileSync("data/source/teams.csv", "utf8");
const logos = readdirSync("data/source/logos");
const clean = parseCsv(csv).rows;
const clone = () => clean.map((r) => ({ ...r }));

describe("D1 data rules", () => {
  it("accepts the current source data", () => {
    expect(parseCsv(csv).problems).toEqual([]);
    expect(validateTeams(clean, logos)).toEqual([]);
  });

  it("rejects a missing team", () => {
    expect(validateTeams(clone().slice(1), logos).join("\n")).toMatch(/Expected 32 teams/);
  });

  it("rejects a division with five teams", () => {
    const rows = clone();
    (rows[4] as SourceTeam).division = "East";
    (rows[4] as SourceTeam).conference = "AFC";
    expect(validateTeams(rows, logos).join("\n")).toMatch(/AFC East: expected 4 teams, found 5/);
  });

  it("rejects an empty field", () => {
    const rows = clone();
    (rows[0] as SourceTeam).stadium = "";
    expect(validateTeams(rows, logos).join("\n")).toMatch(/empty field "stadium"/);
  });

  it("rejects wins that do not match losses", () => {
    const rows = clone();
    (rows[0] as SourceTeam).wins = "11";
    expect(validateTeams(rows, logos).join("\n")).toMatch(/must equal league losses/);
  });

  it("rejects a missing logo", () => {
    expect(validateTeams(clean, logos.filter((f) => f !== "CHI.png")).join("\n")).toMatch(/CHI.png not found/);
  });

  it("rejects a duplicate team", () => {
    const rows = clone();
    rows[1] = { ...(rows[0] as SourceTeam) };
    expect(validateTeams(rows, logos).join("\n")).toMatch(/duplicate team/);
  });
});
