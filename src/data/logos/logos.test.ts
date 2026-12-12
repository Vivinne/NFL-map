import { describe, expect, it } from "vitest";
import { getTeams } from "../teams";
import { getLogo } from "./logos";

describe("D4 logos", () => {
  it("has a logo for every team", () => {
    for (const t of getTeams()) expect(getLogo(t.abbr)).toBeTruthy();
  });
  it("returns null for an unknown team", () => {
    expect(getLogo("XYZ")).toBeNull();
  });
});
