import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import {
  charmInnateMaxLevel,
  cheapestDecoSlotForSkill,
  clampCharmInnateLevel,
} from "./charm-rules.js";

describe("charmInnateMaxLevel", () => {
  const catalog = makeTestCatalog();

  it("caps ① weapon skills at Lv3 and ② armor skills at Lv2", () => {
    // Attack Boost (72) has a 1-slot weapon jewel.
    expect(cheapestDecoSlotForSkill(catalog, 72)).toBe(1);
    expect(charmInnateMaxLevel(catalog, 72, 0)).toBe(3);

    catalog.skills.set(41, {
      id: 41,
      name: "Peak Performance",
      kind: "armor",
      ranks: [
        { level: 1 },
        { level: 2 },
        { level: 3 },
        { level: 4 },
        { level: 5 },
      ],
    });
    catalog.decorations.set(80, {
      id: 80,
      name: "Peak Jewel [2]",
      slot: 2,
      kind: "armor",
      skills: [{ skillId: 41, level: 1 }],
    });

    expect(charmInnateMaxLevel(catalog, 41, 0)).toBe(0); // not skill-1 eligible
    expect(charmInnateMaxLevel(catalog, 41, 1)).toBe(2);
    expect(clampCharmInnateLevel(catalog, 41, 1, 5)).toBe(2);
  });

  it("allows ① armor skills up to Lv4 (Constitution-style)", () => {
    expect(charmInnateMaxLevel(catalog, 40, 1)).toBe(3); // Earplugs ranks max 3
    catalog.skills.set(42, {
      id: 42,
      name: "Constitution",
      kind: "armor",
      ranks: [
        { level: 1 },
        { level: 2 },
        { level: 3 },
        { level: 4 },
        { level: 5 },
      ],
    });
    catalog.decorations.set(81, {
      id: 81,
      name: "Physiology Jewel [1]",
      slot: 1,
      kind: "armor",
      skills: [{ skillId: 42, level: 1 }],
    });
    expect(charmInnateMaxLevel(catalog, 42, 1)).toBe(4);
  });
});
