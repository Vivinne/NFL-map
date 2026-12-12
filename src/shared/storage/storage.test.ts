import { afterEach, describe, expect, it, vi } from "vitest";
import { readPref, writePref } from "./storage";

describe("storage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("writes and reads a value", () => {
    writePref("lang", "zh");
    expect(readPref("lang")).toBe("zh");
  });

  it("returns null when nothing is stored", () => {
    expect(readPref("missing")).toBeNull();
  });

  it("does not throw when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => writePref("lang", "en")).not.toThrow();
    expect(readPref("lang")).toBeNull();
  });
});
