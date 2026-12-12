import { isTabEnabled, isTabSelected, nextFilter } from "./filterTabs";

describe("filter tabs", () => {
  it("switching conference keeps the direction", () => {
    expect(nextFilter("nfc-north", "afc")).toBe("afc-north");
    expect(nextFilter("nfc", "afc")).toBe("afc");
  });
  it("pressing the selected division returns to its conference", () => {
    expect(nextFilter("afc-west", "west")).toBe("afc");
  });
  it("picks a division inside the current conference", () => {
    expect(nextFilter("nfc", "south")).toBe("nfc-south");
    expect(nextFilter("afc-east", "north")).toBe("afc-north");
  });
  it("direction tabs are disabled under All", () => {
    expect(isTabEnabled("all", "east")).toBe(false);
    expect(nextFilter("all", "east")).toBe("all");
    expect(isTabEnabled("nfc", "east")).toBe(true);
  });
  it("marks conference and direction for a division", () => {
    expect(isTabSelected("nfc-north", "nfc")).toBe(true);
    expect(isTabSelected("nfc-north", "north")).toBe(true);
    expect(isTabSelected("nfc-north", "all")).toBe(false);
  });
});
