import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import { validateBuild } from "./build.js";

describe("validateBuild", () => {
  const catalog = makeTestCatalog();

  it("accepts a coherent loadout", () => {
    const result = validateBuild(
      {
        weaponId: 1,
        armor: { head: 10, chest: 11 },
        charmId: 70,
        weaponDecorationIds: [51, 50],
        armorDecorationIds: { head: [60] },
      },
      catalog,
    );
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("rejects armor in the wrong slot", () => {
    const result = validateBuild(
      {
        weaponId: 1,
        armor: { head: 20 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
      },
      catalog,
    );
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "armor-slot-mismatch")).toBe(
      true,
    );
  });

  it("rejects armor decoration on weapon slots", () => {
    const result = validateBuild(
      {
        weaponId: 1,
        armor: {},
        weaponDecorationIds: [60],
        armorDecorationIds: {},
      },
      catalog,
    );
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "decoration-kind")).toBe(true);
  });

  it("requires pins for random charms", () => {
    const result = validateBuild(
      {
        weaponId: 1,
        armor: {},
        charmId: 71,
        weaponDecorationIds: [],
        armorDecorationIds: {},
      },
      catalog,
    );
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((i) => i.code === "random-charm-needs-pin"),
    ).toBe(true);
  });

  it("rejects oversized weapon decorations", () => {
    const result = validateBuild(
      {
        weaponId: 1,
        armor: {},
        weaponDecorationIds: [51, 51, 51],
        armorDecorationIds: {},
      },
      catalog,
    );
    expect(result.ok).toBe(false);
    expect(result.issues.some((i) => i.code === "weapon-slots")).toBe(true);
  });
});
