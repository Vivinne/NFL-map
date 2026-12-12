import { initialView, type ViewState } from "../core/view";
import { changeFilter, changeLanguage, closeAll, goBack, restoreFromUrl, selectTeam, type FlowDeps } from "./index";

function setup(state: ViewState = initialView, search = "") {
  window.history.replaceState(null, "", `/${search}`);
  const calls: ViewState[] = [];
  const deps: FlowDeps = { state, restore: (s) => calls.push(s), lang: "en", prefix: "" };
  return { deps, calls };
}

describe("flows", () => {
  it("W1 writes the filter to the URL and clears a team outside it", () => {
    const { deps, calls } = setup({ filter: "nfc", team: "CHI", trail: [] });
    changeFilter(deps, "afc");
    expect(calls.at(-1)).toEqual({ filter: "afc", team: null, trail: [] });
    expect(window.location.search).toBe("?view=afc&lang=en");
  });

  it("W1 keeps a team inside the new filter", () => {
    const { deps, calls } = setup({ filter: "nfc", team: "CHI", trail: [] });
    changeFilter(deps, "nfc-north");
    expect(calls.at(-1)?.team).toBe("CHI");
  });

  it("W2 selects, opens the drawer and pushes history", () => {
    const { deps, calls } = setup();
    let opened = false;
    const before = window.history.length;
    selectTeam(deps, "KC", () => (opened = true));
    expect(opened).toBe(true);
    expect(calls.at(-1)?.team).toBe("KC");
    expect(window.location.search).toBe("?team=kc&lang=en");
    expect(window.history.length).toBe(before + 1);
  });

  it("W3 returns to the previous team", () => {
    const { deps, calls } = setup({ filter: "all", team: "DET", trail: ["CHI"] });
    goBack(deps);
    expect(calls.at(-1)).toEqual({ filter: "all", team: "CHI", trail: [] });
  });

  it("W4 closes and keeps the filter", () => {
    const { deps, calls } = setup({ filter: "afc-west", team: "DEN", trail: ["KC"] });
    closeAll(deps);
    expect(calls.at(-1)).toEqual({ filter: "afc-west", team: null, trail: [] });
  });

  it("W5 restores view and language from the URL", () => {
    const { deps, calls } = setup();
    let lang = "";
    restoreFromUrl(deps, "?view=nfc-north&team=chi&lang=zh", (l) => (lang = l));
    expect(calls.at(-1)).toEqual({ filter: "nfc-north", team: "CHI", trail: [] });
    expect(lang).toBe("zh");
  });

  it("W6 changes only the language", () => {
    const { deps, calls } = setup({ filter: "afc", team: "BUF", trail: [] }, "?view=afc&team=buf&lang=en");
    let lang = "";
    changeLanguage(deps, "zh", (l) => (lang = l));
    expect(lang).toBe("zh");
    expect(calls).toHaveLength(0);
    expect(window.location.search).toBe("?view=afc&team=buf&lang=zh");
  });

  it("keeps parameters that belong to a host site", () => {
    const { deps } = setup(initialView, "?tab=map");
    deps.prefix = "map-";
    changeFilter(deps, "nfc");
    expect(window.location.search).toBe("?tab=map&map-view=nfc&map-lang=en");
  });
});
