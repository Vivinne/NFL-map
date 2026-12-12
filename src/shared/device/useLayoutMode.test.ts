import { describe, expect, it } from "vitest";
import { modeForWidth } from "./useLayoutMode";

describe("modeForWidth", () => {
  it("treats 899 px as mobile and 900 px as desktop", () => {
    expect(modeForWidth(899)).toBe("mobile");
    expect(modeForWidth(900)).toBe("desktop");
  });
});
