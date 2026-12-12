import { describe, expect, it } from "vitest";
import { FILTERS } from "../view/viewState";
import { getEmphasis, getFitTarget, getLogoSize, getVisibleTeams, selectionSurvives } from "./visibility";

describe("C3 visibility", () => {
  it("shows 32, 16 or 4 teams depending on the filter", () => {
    for (const f of FILTERS) {
      const expected = f === "all" ? 32 : f.includes("-") ? 4 : 16;
      expect(getVisibleTeams(f)).toHaveLength(expected);
    }
  });

  it("fits the overview for all and conferences, the stadiums for a division", () => {
    expect(getFitTarget("all")).toEqual({ kind: "overview" });
    expect(getFitTarget("afc")).toEqual({ kind: "overview" });
    const t = getFitTarget("nfc-north");
    expect(t.kind === "points" && t.points).toHaveLength(4);
  });

  it("emphasises the selected team and dims the others", () => {
    expect(getEmphasis("CHI", null)).toBe("normal");
    expect(getEmphasis("CHI", "CHI")).toBe("selected");
    expect(getEmphasis("GB", "CHI")).toBe("dimmed");
  });

  it("uses the logo sizes from the SPEC", () => {
    expect(getLogoSize("all", "desktop")).toBe(34);
    expect(getLogoSize("all", "mobile")).toBe(26);
    expect(getLogoSize("nfc-north", "desktop")).toBe(56);
    expect(getLogoSize("nfc-north", "mobile")).toBe(40);
  });

  it("drops a selection that the new filter excludes", () => {
    expect(selectionSurvives("CHI", "nfc-north")).toBe(true);
    expect(selectionSurvives("CHI", "afc")).toBe(false);
    expect(selectionSurvives(null, "afc")).toBe(true);
  });
});
