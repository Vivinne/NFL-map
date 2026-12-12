import { describe, expect, it } from "vitest";
import { buildSearch, parseUrl, writeUrl } from "./urlState";

describe("C2 url", () => {
  it("reads view, team and language", () => {
    expect(parseUrl("?view=nfc-north&team=chi&lang=zh")).toEqual({
      view: { filter: "nfc-north", team: "CHI", trail: [] },
      lang: "zh",
    });
  });

  it("ignores unknown values", () => {
    expect(parseUrl("?view=afc-central&team=xyz&lang=fr")).toEqual({
      view: { filter: "all", team: null, trail: [] },
      lang: null,
    });
  });

  it("writes and reads back the same state", () => {
    const view = { filter: "afc-east" as const, team: "BUF", trail: [] };
    expect(parseUrl(buildSearch(view, "en")).view).toEqual(view);
  });

  it("uses a prefix and keeps host parameters", () => {
    const s = buildSearch({ filter: "nfc", team: null, trail: [] }, "zh", "map-", "?tab=map");
    expect(s).toBe("?tab=map&map-view=nfc&map-lang=zh");
    expect(parseUrl(s, "map-").view.filter).toBe("nfc");
    expect(parseUrl(s).view.filter).toBe("all");
  });

  it("does not write when the address is unchanged", () => {
    window.history.replaceState(null, "", "/?lang=en");
    expect(writeUrl("?lang=en", "push")).toBe(false);
    expect(writeUrl("?lang=zh", "push")).toBe(true);
    expect(window.location.search).toBe("?lang=zh");
  });
});
