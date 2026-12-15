import { describe, expect, it } from "vitest";
import type { EquipmentCatalog, ScoredBuild } from "@buildsmith/engine";
import { buildEquipmentRows, orderPieceDecorations } from "./loadout-view";

function miniCatalog(): EquipmentCatalog {
  return {
    skills: new Map([
      [1, { id: 1, name: "Attack Boost", kind: "weapon", ranks: [{ level: 1 }] }],
      [2, { id: 2, name: "Critical Eye", kind: "weapon", ranks: [{ level: 1 }] }],
      [3, { id: 3, name: "Speed Eating", kind: "armor", ranks: [{ level: 1 }] }],
    ]),
    weapons: new Map(),
    armor: new Map(),
    decorations: new Map([
      [
        10,
        {
          id: 10,
          name: "Attack Jewel 3",
          slot: 3,
          kind: "armor" as const,
          skills: [{ skillId: 1, level: 1 }],
        },
      ],
      [
        20,
        {
          id: 20,
          name: "Expert Jewel 2",
          slot: 2,
          kind: "armor" as const,
          skills: [{ skillId: 2, level: 1 }],
        },
      ],
      [
        30,
        {
          id: 30,
          name: "Sane Jewel 1",
          slot: 1,
          kind: "armor" as const,
          skills: [{ skillId: 3, level: 1 }],
        },
      ],
    ]),
    charms: new Map(),
  };
}

describe("orderPieceDecorations", () => {
  it("shows holes and jewels largest slot → smallest", () => {
    const catalog = miniCatalog();
    // Packing often emits small→large; UI must flip to game order.
    const ordered = orderPieceDecorations(
      [1, 3, 2],
      [30, 10, 20],
      catalog,
      [],
    );

    expect(ordered.slots).toEqual([3, 2, 1]);
    expect(ordered.filled).toEqual([10, 20, 30]);
    expect(ordered.jewels.map((j) => j.id)).toEqual([10, 20, 30]);
    expect(ordered.jewels.map((j) => j.slot)).toEqual([3, 2, 1]);
    expect(ordered.jewels.map((j) => j.skillLabel)).toEqual([
      "Attack Boost 1",
      "Critical Eye 1",
      "Speed Eating 1",
    ]);
  });

  it("keeps a ① jewel in the ① hole when a larger hole is free", () => {
    const catalog = miniCatalog();
    const ordered = orderPieceDecorations([2, 1], [30], catalog, []);

    expect(ordered.slots).toEqual([2, 1]);
    expect(ordered.filled).toEqual([undefined, 30]);
    expect(ordered.jewels.map((j) => j.id)).toEqual([30]);
    expect(ordered.comfortFilled).toEqual([false, false]);
  });

  it("marks comfort jewels on the matching hole after reorder", () => {
    const catalog = miniCatalog();
    const ordered = orderPieceDecorations(
      [3, 1],
      [30, 10],
      catalog,
      [30],
    );

    expect(ordered.slots).toEqual([3, 1]);
    expect(ordered.filled).toEqual([10, 30]);
    expect(ordered.comfortFilled).toEqual([false, true]);
    expect(ordered.jewels.map((j) => !!j.comfort)).toEqual([false, true]);
  });
});

describe("buildEquipmentRows transcendence marker", () => {
  function catalogWithArmor(): EquipmentCatalog {
    const base = miniCatalog();
    return {
      ...base,
      weapons: new Map([
        [1, { id: 1, name: "Blade", kind: "gunlance", rarity: 8, slots: [3], skills: [] }],
      ]) as unknown as EquipmentCatalog["weapons"],
      armor: new Map([
        // R6 upgrades the first two positions; R8 is left unchanged.
        [10, { id: 10, name: "Helm R6", kind: "head", rarity: 6, slots: [1, 1], skills: [] }],
        [11, { id: 11, name: "Mail R8", kind: "chest", rarity: 8, slots: [3], skills: [] }],
      ]) as unknown as EquipmentCatalog["armor"],
    };
  }

  const scored = {
    build: {
      weaponId: 1,
      armor: { head: 10, chest: 11 },
      weaponDecorationIds: [],
      armorDecorationIds: {},
    },
  } as unknown as ScoredBuild;

  it("marks only pieces whose slots were upgraded when transcendence is assumed", () => {
    const rows = buildEquipmentRows(scored, catalogWithArmor(), {
      assumeTranscendence: true,
    });
    const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
    expect(byKey.head?.transcended).toBe(true);
    expect(byKey.chest?.transcended).toBeUndefined();
    expect(byKey.weapon?.transcended).toBeUndefined();
  });

  it("marks nothing when transcendence is not assumed", () => {
    const rows = buildEquipmentRows(scored, catalogWithArmor());
    expect(rows.some((r) => r.transcended)).toBe(false);
  });
});
