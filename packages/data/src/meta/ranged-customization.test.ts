import { describe, expect, it } from "vitest";
import { rangedCustomizationPicks } from "./ranged-customization.js";

describe("rangedCustomizationPicks (per-weapon pools)", () => {
  it("returns nothing without a weapon / unknown gun", () => {
    expect(rangedCustomizationPicks(undefined, "element", { element: "fire" })).toEqual(
      [],
    );
    expect(
      rangedCustomizationPicks(
        { name: "Hope Rifle I", kind: "light-bowgun" },
        "element",
        { element: "fire" },
      ),
    ).toEqual([]);
  });

  it("Thundacrus Rex: Mod1 magazine pool + Mod2 Elemental Boost (not two Boosts)", () => {
    const picks = rangedCustomizationPicks(
      { name: "Thundacrus Rex", kind: "light-bowgun" },
      "element",
      { element: "thunder" },
    );
    expect(picks).toEqual([
      { slot: "equippedMod", slotIndex: 1, value: "rapidFireMagazine" },
      { slot: "equippedMod", slotIndex: 2, value: "elementalBoost" },
      { slot: "equippedSpecialAmmo", slotIndex: 1, value: "wyvernblast" },
    ]);
  });

  it("Animilater / Bethorned: powder Mod1 + RF Magazine Mod2 + Adhesive", () => {
    const picks = rangedCustomizationPicks(
      { name: "Bethorned Agony", kind: "light-bowgun" },
      "element",
      { element: "fire" },
    );
    expect(picks.map((p) => p.value)).toEqual([
      "elementalAmmoPowder",
      "rapidFireMagazine",
      "adhesive",
    ]);
  });

  it("Greifen: powder + ignition upgrade + only piercer/blast specials", () => {
    const picks = rangedCustomizationPicks(
      { name: "Greifen", kind: "heavy-bowgun" },
      "element",
      { element: "fire", hbgSpecialAmmo: "wyvernblast" },
    );
    expect(picks.map((p) => p.value)).toEqual([
      "elementalAmmoPowder",
      "ignitionModeUpgrade",
      "wyvernblast",
      "wyvernpiercer",
    ]);
    expect(picks.filter((p) => p.value === "wyvernheart")).toHaveLength(0);
  });

  it("Insurrection: spread mag + Standard upgrade + heart/counter only", () => {
    const picks = rangedCustomizationPicks(
      { name: "Insurrection Cannon", kind: "heavy-bowgun" },
      "attack",
      { element: "raw", hbgSpecialAmmo: "none" },
    );
    expect(picks.map((p) => p.value)).toEqual([
      "spreadMagazine",
      "standardModeUpgrade",
      "wyvernheart",
      "wyverncounter",
    ]);
  });
});
