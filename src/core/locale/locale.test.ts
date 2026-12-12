import { describe, expect, it } from "vitest";
import { decideLang } from "./locale";

describe("C4 locale", () => {
  it("prefers the address", () => {
    expect(decideLang("en", "zh", ["zh-TW"])).toBe("en");
  });
  it("then the remembered choice", () => {
    expect(decideLang(null, "zh", ["en-US"])).toBe("zh");
  });
  it("then the browser language", () => {
    expect(decideLang(null, null, ["zh-TW", "en"])).toBe("zh");
    expect(decideLang(null, null, ["zh-Hant"])).toBe("zh");
    expect(decideLang(null, null, ["zh-HK"])).toBe("zh");
    expect(decideLang(null, null, ["en-US", "zh-TW"])).toBe("en");
    expect(decideLang(null, null, ["ja-JP"])).toBe("en");
    expect(decideLang(null, null, [])).toBe("en");
  });
  it("ignores an unknown remembered value", () => {
    expect(decideLang(null, "fr", ["en"])).toBe("en");
  });
});
