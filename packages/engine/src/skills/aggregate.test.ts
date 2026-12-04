import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import { aggregateSkills } from "./aggregate.js";

describe("aggregateSkills", () => {
  const catalog = makeTestCatalog();

  it("sums normal skills and clamps to max rank", () => {
    const rows = aggregateSkills(
      {
        weaponId: 1,
        armor: { head: 10, chest: 11 },
        charmId: 70,
        weaponDecorationIds: [50, 50, 50],
        armorDecorationIds: {},
      },
      catalog,
    );
    // weapon Crit Eye 1; armor Attack 1+1; charm Attack 1; three Attack jewels +1 each = Attack 5 capped
    const attack = rows.find((r) => r.skillId === 72);
    expect(attack?.level).toBe(5);
    const crit = rows.find((r) => r.skillId === 3);
    expect(crit?.level).toBe(1);
  });

  it("activates set bonus at piece thresholds (mhdb setPiecesRequired shape)", () => {
    const two = aggregateSkills(
      {
        weaponId: 1,
        armor: { head: 10, chest: 11 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
      },
      catalog,
    );
    expect(two.find((r) => r.skillId === 100)?.level).toBe(1);

    const four = aggregateSkills(
      {
        weaponId: 1,
        armor: { head: 10, chest: 11, arms: 12, waist: 13 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
      },
      catalog,
    );
    expect(four.find((r) => r.skillId === 100)?.level).toBe(2);
  });

  it("applies pinned RNG charm skills", () => {
    const rows = aggregateSkills(
      {
        weaponId: 1,
        armor: {},
        weaponDecorationIds: [],
        armorDecorationIds: {},
        pins: {
          charm: {
            skills: [{ skillId: 72, level: 2 }],
            slots: [{ size: 1, kind: "armor" }],
          },
        },
      },
      catalog,
    );
    expect(rows.find((r) => r.skillId === 72)?.level).toBe(2);
  });

  it("counts Gogma weapon as +1 set/group piece (not full unlock)", () => {
    // Set 100 needs 2 pieces for Lv1 — weapon alone is not enough.
    const weaponOnly = aggregateSkills(
      {
        weaponId: 3,
        armor: {},
        weaponDecorationIds: [],
        armorDecorationIds: {},
        pins: { gogma: { setSkillId: 100, groupSkillId: 200 } },
      },
      catalog,
    );
    expect(weaponOnly.find((r) => r.skillId === 100)).toBeUndefined();
    expect(weaponOnly.find((r) => r.skillId === 200)).toBeUndefined();

    // Weapon + 1 armor with set 100 → 2 pieces → Lv1.
    const withOne = aggregateSkills(
      {
        weaponId: 3,
        armor: { head: 10 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
        pins: { gogma: { setSkillId: 100, groupSkillId: 200 } },
      },
      catalog,
    );
    expect(withOne.find((r) => r.skillId === 100)?.level).toBe(1);

    // Group 200 needs 3 pieces: weapon + 2 armor → Lv1.
    const withGroup = aggregateSkills(
      {
        weaponId: 3,
        armor: { arms: 12, waist: 13 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
        pins: { gogma: { setSkillId: 100, groupSkillId: 200 } },
      },
      catalog,
    );
    expect(withGroup.find((r) => r.skillId === 200)?.level).toBe(1);
  });

  it("ignores omitted Gogma group when only set is pinned", () => {
    const rows = aggregateSkills(
      {
        weaponId: 3,
        armor: { arms: 12, waist: 13 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
        pins: { gogma: { setSkillId: 100 } },
      },
      catalog,
    );
    // Weapon + head-less set pieces: set 100 needs 2 → weapon alone is not enough;
    // no set armor here, so set stays off. Group must not appear at all.
    expect(rows.find((r) => r.skillId === 200)).toBeUndefined();

    const withSetArmor = aggregateSkills(
      {
        weaponId: 3,
        armor: { head: 10 },
        weaponDecorationIds: [],
        armorDecorationIds: {},
        pins: { gogma: { setSkillId: 100 } },
      },
      catalog,
    );
    expect(withSetArmor.find((r) => r.skillId === 100)?.level).toBe(1);
    expect(withSetArmor.find((r) => r.skillId === 200)).toBeUndefined();
  });
});
