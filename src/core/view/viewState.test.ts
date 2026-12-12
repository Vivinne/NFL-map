import { describe, expect, it } from "vitest";
import { initialView, isFilter, viewReducer, type ViewState } from "./viewState";

const run = (actions: Parameters<typeof viewReducer>[1][], start: ViewState = initialView) =>
  actions.reduce(viewReducer, start);

describe("C1 view state", () => {
  it("selects a team and goes back to the list", () => {
    const s = run([{ type: "selectTeam", team: "CHI" }, { type: "back" }]);
    expect(s.team).toBeNull();
  });

  it("goes back to the previous team, with no step limit", () => {
    const teams = Array.from({ length: 60 }, (_, i) => `T${i}`);
    let s = run(teams.map((team) => ({ type: "selectTeam" as const, team })));
    for (let i = 58; i >= 0; i--) {
      s = viewReducer(s, { type: "back" });
      expect(s.team).toBe(`T${i}`);
    }
    expect(viewReducer(s, { type: "back" }).team).toBeNull();
  });

  it("does not record the same team twice in a row", () => {
    const s = run([{ type: "selectTeam", team: "CHI" }, { type: "selectTeam", team: "CHI" }]);
    expect(s.trail).toEqual([]);
  });

  it("closeAll clears the selection but keeps the filter", () => {
    const s = run([
      { type: "setFilter", filter: "nfc-north" },
      { type: "selectTeam", team: "CHI" },
      { type: "selectTeam", team: "DET" },
      { type: "closeAll" },
    ]);
    expect(s).toEqual({ filter: "nfc-north", team: null, trail: [] });
  });

  it("back with nothing selected changes nothing", () => {
    expect(viewReducer(initialView, { type: "back" })).toBe(initialView);
  });

  it("recognises valid filters only", () => {
    expect(isFilter("afc-east")).toBe(true);
    expect(isFilter("afc-central")).toBe(false);
    expect(isFilter(3)).toBe(false);
  });
});
