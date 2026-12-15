import { describe, expect, it } from "vitest";
import type { EquipmentCatalog } from "@buildsmith/engine";
import {
  addableSkillNames,
  addRow,
  clampLevel,
  createCustomList,
  essentialDeviations,
  isRequired,
  moveToColumn,
  parseCustomList,
  removeRow,
  setRowLevel,
  setRowRequired,
  targetsFromCustomList,
  weightAt,
} from "./priority-edit";
import { targetsForElement } from "./objectives";

function skill(id: number, name: string, max: number, kind = "offense") {
  return {
    id,
    name,
    kind,
    ranks: Array.from({ length: max }, (_, i) => ({ level: i + 1 })),
  };
}

const catalog = {
  skills: new Map(
    [
      skill(1, "Artillery", 3),
      skill(2, "Load Shells", 2),
      skill(3, "Burst", 5),
      skill(4, "Earplugs", 3),
      skill(5, "Agitator", 5),
      skill(6, "Gogmapocalypse", 1, "set"),
    ].map((s) => [s.id, s]),
  ),
  decorations: new Map(),
  armor: new Map(),
  weapons: new Map(),
  charms: new Map(),
} as unknown as EquipmentCatalog;

const base = () =>
  createCustomList(catalog, [
    { skillId: 1, weight: 3, usefulLevel: 3, minLevel: 3 },
    { skillId: 2, weight: 2.6, usefulLevel: 2, minLevel: 2 },
    { skillId: 3, weight: 2.4, usefulLevel: 5 },
    { skillId: 5, weight: 2, usefulLevel: 3 },
  ]);

const roles = new Map([
  ["Artillery", "weapon"],
  ["Load Shells", "weapon"],
  ["Burst", "core"],
  ["Agitator", "core"],
]);

describe("weights by position", () => {
  it("keeps the same set of numbers when a skill moves", () => {
    const list = base();
    const moved = moveToColumn(list, "Agitator", "weapon", 0, roles);
    const weights = moved.rows.map((_, i) => weightAt(moved.slots, i));
    expect(weights).toEqual([3, 2.6, 2.4, 2]);
    expect(moved.rows.map((r) => r.skillName)).toEqual([
      "Agitator",
      "Artillery",
      "Load Shells",
      "Burst",
    ]);
  });

  it("keeps stepping down past the base slots, never below 0.1", () => {
    const slots = [1, 0.5];
    expect(weightAt(slots, 2)).toBe(0.4);
    expect(weightAt(slots, 3)).toBe(0.3);
    expect(weightAt(slots, 40)).toBe(0.1);
  });
});

describe("columns", () => {
  it("reorders inside a column by moving relative to its neighbours", () => {
    // Core is [Burst, Agitator]; drop Agitator first in Core.
    const moved = moveToColumn(base(), "Agitator", "core", 0, roles);
    expect(moved.rows.map((r) => r.skillName)).toEqual([
      "Artillery",
      "Load Shells",
      "Agitator",
      "Burst",
    ]);
    expect(moved.rows.find((r) => r.skillName === "Agitator")?.role).toBe("core");
  });

  it("moves across columns and changes the role", () => {
    // Burst (core) dropped at the top of Weapon: before Artillery.
    const moved = moveToColumn(base(), "Burst", "weapon", 0, roles);
    expect(moved.rows.map((r) => r.skillName)).toEqual([
      "Burst",
      "Artillery",
      "Load Shells",
      "Agitator",
    ]);
    expect(moved.rows[0]?.role).toBe("weapon");
  });

  it("drops after the column's last skill, or at the end for an empty column", () => {
    const end = moveToColumn(base(), "Artillery", "core", 99, roles);
    expect(end.rows.map((r) => r.skillName)).toEqual([
      "Load Shells",
      "Burst",
      "Agitator",
      "Artillery",
    ]);
    const empty = moveToColumn(base(), "Burst", "comfort", 0, roles);
    expect(empty.rows.at(-1)?.skillName).toBe("Burst");
    expect(empty.rows.at(-1)?.role).toBe("comfort");
  });

  it("keeps the same set of weights after any move", () => {
    const moved = moveToColumn(base(), "Burst", "weapon", 1, roles);
    expect(moved.slots).toEqual(base().slots);
  });
});

describe("levels", () => {
  it("clamps between 1 and the skill's real max rank", () => {
    const list = base();
    expect(clampLevel(10, 3)).toBe(3);
    expect(clampLevel(0, 3)).toBe(1);
    const up = setRowLevel(catalog, list, "Artillery", 10);
    expect(up.rows.find((r) => r.skillName === "Artillery")?.level).toBe(3);
    const down = setRowLevel(catalog, list, "Burst", 0);
    expect(down.rows.find((r) => r.skillName === "Burst")?.level).toBe(1);
  });

  it("starts uncapped skills at their max rank", () => {
    const rows = createCustomList(catalog, [{ skillId: 5, weight: 1 }]).rows;
    expect(rows[0]).toEqual({ skillName: "Agitator", level: 5 });
  });
});

describe("add / remove", () => {
  it("removes a skill and lets the user add it back at the end", () => {
    const removed = removeRow(base(), "Burst");
    expect(removed.rows.some((r) => r.skillName === "Burst")).toBe(false);
    const added = addRow(catalog, removed, "Burst");
    expect(added.rows.at(-1)).toEqual({
      skillName: "Burst",
      level: 5,
      role: "filler",
    });
    expect(addRow(catalog, added, "Burst")).toBe(added);
  });

  it("never offers set/group skills or ones already listed", () => {
    const names = addableSkillNames(catalog, base());
    expect(names).toContain("Earplugs");
    expect(names).not.toContain("Gogmapocalypse");
    expect(names).not.toContain("Artillery");
  });
});

describe("targets from the custom list", () => {
  it("keeps a floor only while the skill sits exactly at it", () => {
    const floors = { Artillery: 3, "Load Shells": 2 };
    const same = targetsFromCustomList(catalog, base(), floors);
    expect(same.find((t) => t.skillId === 1)?.minLevel).toBe(3);

    const lowered = targetsFromCustomList(
      catalog,
      setRowLevel(catalog, base(), "Artillery", 2),
      floors,
    );
    const art = lowered.find((t) => t.skillId === 1);
    expect(art?.minLevel).toBeUndefined();
    expect(art?.usefulLevel).toBe(2);
  });

  it("makes any skill a hard floor at its level when marked required", () => {
    const list = setRowRequired(
      setRowLevel(catalog, base(), "Burst", 4),
      "Burst",
      true,
    );
    const burst = targetsFromCustomList(catalog, list).find((t) => t.skillId === 3);
    expect(burst).toMatchObject({ minLevel: 4, usefulLevel: 4 });
    // not required -> no floor
    const off = setRowRequired(list, "Burst", false);
    expect(
      targetsFromCustomList(catalog, off).find((t) => t.skillId === 3)?.minLevel,
    ).toBeUndefined();
  });

  it("a required skill follows the level the user picks", () => {
    const required = setRowRequired(base(), "Agitator", true);
    const raised = setRowLevel(catalog, required, "Agitator", 5);
    expect(
      targetsFromCustomList(catalog, raised).find((t) => t.skillId === 5)?.minLevel,
    ).toBe(5);
    // a pack floor stays required after changing its level too
    const floors = { Artillery: 3 };
    const lowered = setRowLevel(catalog, base(), "Artillery", 2, floors);
    expect(isRequired(lowered.rows[0]!, floors)).toBe(true);
    expect(
      targetsFromCustomList(catalog, lowered, floors).find((t) => t.skillId === 1)
        ?.minLevel,
    ).toBe(2);
    // ...unless the user turns it off
    const off = setRowRequired(lowered, "Artillery", false);
    expect(isRequired(off.rows[0]!, floors)).toBe(false);
  });

  it("keeps required through moves and storage", () => {
    const list = setRowRequired(base(), "Agitator", true);
    const moved = moveToColumn(list, "Agitator", "weapon", 0, roles);
    expect(moved.rows[0]).toMatchObject({ skillName: "Agitator", required: true });
    expect(parseCustomList(JSON.parse(JSON.stringify(moved)))).toEqual(moved);
  });

  it("round-trips the default targets unchanged", () => {
    const real = targetsForElement(catalog, "raw", "gunlance", "attack");
    const list = createCustomList(catalog, real);
    const back = targetsFromCustomList(catalog, list);
    expect(back.map((t) => t.skillId).sort()).toEqual(
      real.map((t) => t.skillId).sort(),
    );
  });
});

describe("notices", () => {
  it("reports removed or lowered essentials, never anything else", () => {
    const essential = new Set(["Artillery", "Burst"]);
    let list = removeRow(base(), "Artillery");
    list = setRowLevel(catalog, list, "Burst", 2);
    list = removeRow(list, "Agitator");
    expect(essentialDeviations(list, base(), essential)).toEqual([
      { skillName: "Artillery", kind: "removed" },
      { skillName: "Burst", kind: "lowered", baseLevel: 5 },
    ]);
    expect(essentialDeviations(base(), base(), essential)).toEqual([]);
  });

  it("notes when a community floor was made optional", () => {
    const floors = { Artillery: 3 };
    const essential = new Set(["Artillery"]);
    const relaxed = setRowRequired(base(), "Artillery", false);
    expect(essentialDeviations(relaxed, base(), essential, floors)).toEqual([
      { skillName: "Artillery", kind: "relaxed" },
    ]);
    expect(essentialDeviations(base(), base(), essential, floors)).toEqual([]);
  });
});

describe("storage", () => {
  it("rejects malformed lists and accepts valid ones", () => {
    expect(parseCustomList(null)).toBeNull();
    expect(parseCustomList({ rows: "x", slots: [] })).toBeNull();
    expect(parseCustomList({ rows: [{ skillName: 1 }], slots: [1] })).toBeNull();
    expect(parseCustomList(JSON.parse(JSON.stringify(base())))).toEqual(base());
  });
});
