import { describe, expect, it } from "vitest";
import { lower48 } from "./geo";

describe("D3 geo", () => {
  it("contains the lower 48 states plus DC and nothing else", () => {
    expect(lower48.features).toHaveLength(49);
    const ids = lower48.features.map((f) => String(f.id));
    expect(ids).not.toContain("02");
    expect(ids).not.toContain("15");
  });
});
