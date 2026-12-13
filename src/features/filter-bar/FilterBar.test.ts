import { chipsFor } from "./FilterBar";

describe("chipsFor", () => {
  it("shows only All and the two conferences at first", () => {
    expect(chipsFor("all")).toEqual(["all", "afc", "nfc"]);
  });
  it("adds the divisions of the chosen conference right after it", () => {
    expect(chipsFor("nfc-north")).toEqual(["all", "afc", "nfc", "nfc-east", "nfc-north", "nfc-south", "nfc-west"]);
    expect(chipsFor("afc")).toEqual(["all", "afc", "afc-east", "afc-north", "afc-south", "afc-west", "nfc"]);
  });
});
