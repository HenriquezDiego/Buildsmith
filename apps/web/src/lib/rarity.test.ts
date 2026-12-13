import { describe, expect, it } from "vitest";
import { rarityColor } from "./rarity";

describe("rarityColor", () => {
  it("maps Wilds rarities 1–8 to the wiki colors", () => {
    expect(rarityColor(1)).toBe("#969696");
    expect(rarityColor(5)).toBe("#5CAEBB");
    expect(rarityColor(8)).toBe("#C76D46");
  });

  it("returns undefined for unknown rarity", () => {
    expect(rarityColor(undefined)).toBeUndefined();
    expect(rarityColor(0)).toBeUndefined();
    expect(rarityColor(12)).toBeUndefined();
  });
});
