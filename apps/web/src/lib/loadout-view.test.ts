import { describe, expect, it } from "vitest";
import type { EquipmentCatalog } from "@buildsmith/engine";
import { orderPieceDecorations } from "./loadout-view";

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
