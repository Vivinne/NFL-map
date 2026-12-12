import { describe, expect, it } from "vitest";
import en from "./en.json";
import zh from "./zh-Hant.json";
import { format, messages } from "./messages";
import { getTeams } from "../teams";

describe("D5 i18n", () => {
  it("has the same keys in both languages", () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
  });

  it("has a name for every team in both languages", () => {
    for (const t of getTeams()) {
      expect(messages.en[`team.${t.abbr}` as keyof typeof en]).toBe(t.name);
      expect(messages.zh[`team.${t.abbr}` as keyof typeof en]).toBeTruthy();
    }
  });

  it("keeps Chinese text out of the English file", () => {
    const cjk = [...JSON.stringify(en)].filter((ch) => (ch.codePointAt(0) ?? 0) >= 0x3400);
    expect(cjk).toEqual([]);
  });

  it("fills placeholders and keeps unknown ones visible", () => {
    expect(format("{a} and {b}", { a: 1 })).toBe("1 and {b}");
  });
});
