import { describe, expect, it } from "vitest";
import {
  BASELINE_AMMO_SKILL_NAMES,
  ammoSkillOverlayForGogmaFocus,
} from "./gogma-focus.js";
import {
  hbgSpecialAmmoOverlay,
  type HbgSpecialAmmo,
} from "./hbg-special-ammo.js";
import { weaponSkillPriorityFor } from "./weapon-priorities.js";
import {
  WEAPON_EXPERT_ORDER,
  allWeaponExpertPacks,
  gogmaExcludeNameSubstringsFor,
  mergeGogmaSkillPreferences,
  weaponExpertPackFor,
} from "./weapon-expert-packs.js";

function effectiveNames(
  weaponKind: (typeof WEAPON_EXPERT_ORDER)[number],
  opts: {
    element?: boolean;
    focus?: "attack" | "affinity" | "element";
    hbgSpecial?: HbgSpecialAmmo;
  } = {},
): Map<string, number> {
  const profile = weaponSkillPriorityFor(weaponKind)!;
  const includeElement = opts.element !== false;
  const focus = opts.focus ?? "attack";
  const map = new Map<string, number>();
  for (const p of profile.priorities) {
    if (!includeElement && p.role === "element") continue;
    if (BASELINE_AMMO_SKILL_NAMES.has(p.skillName)) continue;
    map.set(p.skillName, p.weight);
  }
  for (const row of ammoSkillOverlayForGogmaFocus(weaponKind, focus)) {
    map.set(row.skillName, row.weight);
  }
  if (weaponKind === "heavy-bowgun" && opts.hbgSpecial) {
    for (const row of hbgSpecialAmmoOverlay(opts.hbgSpecial)) {
      map.set(row.skillName, row.weight);
    }
  }
  if (!includeElement) {
    for (const row of weaponExpertPackFor(weaponKind)?.rawOverlay ?? []) {
      map.set(row.skillName, row.weight);
    }
  }
  return map;
}

describe("weapon expert packs", () => {
  it("lists the enabled weapons in expertization order", () => {
    expect(WEAPON_EXPERT_ORDER).toEqual([
      "bow",
      "light-bowgun",
      "heavy-bowgun",
      "gunlance",
      "long-sword",
      "dual-blades",
      "sword-shield",
    ]);
  });

  it("keeps festival / carve groups crushed in every pack", () => {
    for (const pack of allWeaponExpertPacks()) {
      expect(pack.excludeNameSubstrings.some((s) => /festival|carving/i.test(s))).toBe(
        true,
      );
      expect(pack.gogmaSkillPreferences["Festival Spirit"] ?? 1).toBeLessThan(0.1);
    }
  });

  it("keeps only preferred / pack-overridden Gogma prefs per weapon", () => {
    const merged = mergeGogmaSkillPreferences(
      {
        "Lord's Soul": 12,
        "Lord's Fury": 5,
        "Some Other Set": 3,
        Gogmapocalypse: 12,
      },
      "gunlance",
    );
    // Pack wants Lord's Soul + Nu Udra / Gogma / Ebony — not Lord's Fury.
    expect(merged["Lord's Soul"]).toBe(11);
    expect(merged.Gogmapocalypse).toBe(11);
    expect(merged["Nu Udra's Mutiny"]).toBe(12);
    expect(merged["Ebony Odogaron's Power"]).toBe(12);
    expect(merged["Lord's Fury"]).toBeUndefined();
    expect(merged["Some Other Set"]).toBeUndefined();
  });

  it("pack weights win over base for the same skill name", () => {
    const merged = mergeGogmaSkillPreferences(
      { "Lord's Soul": 12, Gogmapocalypse: 12 },
      "bow",
    );
    expect(merged.Gogmapocalypse).toBeGreaterThan(merged["Gore Magala's Tyranny"]!);
    expect(merged["Lord's Soul"]).toBeDefined();
  });

  it("extends exclude substrings per weapon", () => {
    const excl = gogmaExcludeNameSubstringsFor("bow", ["festival"]);
    expect(excl).toContain("festival");
    expect(excl).toContain("carving");
  });

  it("documents soft-caps that match baseline usefulLevel when present", () => {
    for (const pack of allWeaponExpertPacks()) {
      const profile = weaponSkillPriorityFor(pack.weaponKind)!;
      for (const [skill, cap] of Object.entries(pack.softCaps)) {
        const row = profile.priorities.find((p) => p.skillName === skill);
        if (!row) continue;
        if (row.usefulLevel !== undefined) {
          expect(row.usefulLevel, `${pack.weaponKind} ${skill}`).toBe(cap);
        }
      }
    }
  });
});

describe("weapon expert reference builds (priority audit)", () => {
  for (const pack of allWeaponExpertPacks()) {
    describe(pack.weaponKind, () => {
      for (const ref of pack.referenceBuilds) {
        it(ref.id, () => {
          // "sns-guard" is the meta Kyrie path — do not treat "guard" as raw-only.
          const isRaw =
            /raw|ark|none|shelling|spread-none/i.test(ref.id) ||
            (/guard/i.test(ref.id) && pack.weaponKind !== "sword-shield");
          const isEle = /ele|pierce|eternal|kyrie/i.test(ref.id) && !isRaw;
          const isWyvernblast = /wyvernblast/i.test(ref.id);
          const isWyverncounter = /wyverncounter/i.test(ref.id);
          const isWyvernheart = /wyvernheart/i.test(ref.id);
          const isWyvernpiercer = /wyvernpiercer/i.test(ref.id);
          // LBG/HBG/Bow packs: raw refs → Attack Focus. Bow pierce refs → Element Focus.
          // Bow Calamitous Angel meta (bow-ele-gogma) stays Attack Focus + element gems.
          const focus =
            (pack.weaponKind === "light-bowgun" ||
              pack.weaponKind === "heavy-bowgun" ||
              pack.weaponKind === "bow") &&
            isRaw
              ? "attack"
              : pack.weaponKind === "dual-blades" ||
                  (pack.weaponKind === "bow" && isEle && /pierce/i.test(ref.id)) ||
                  (pack.weaponKind === "sword-shield" && isEle) ||
                  (pack.weaponKind === "long-sword" && isEle) ||
                  (pack.weaponKind === "light-bowgun" && isEle) ||
                  (pack.weaponKind === "heavy-bowgun" && isEle)
                ? "element"
                : pack.preferredFocus;

          const hbgSpecial = isWyvernblast
            ? "wyvernblast"
            : isWyverncounter
              ? "wyverncounter"
              : isWyvernheart
                ? "wyvernheart"
                : isWyvernpiercer
                  ? "wyvernpiercer"
                  : "none";

          const weights = effectiveNames(pack.weaponKind, {
            element: isEle || (!isRaw && pack.preferredFocus === "element"),
            focus,
            ...(pack.weaponKind === "heavy-bowgun" ? { hbgSpecial } : {}),
          });

          for (const name of ref.mustInclude) {
            expect(
              (weights.get(name) ?? 0) > 0,
              `${pack.weaponKind}/${ref.id} missing ${name}`,
            ).toBe(true);
          }
          for (const name of ref.mustExclude ?? []) {
            // Excluded either absent or in dpsNever (comfort roles may still sit in baseline).
            if (pack.dpsNeverSkills.includes(name)) {
              const row = weaponSkillPriorityFor(pack.weaponKind)?.priorities.find(
                (p) => p.skillName === name,
              );
              expect(
                row === undefined || row.role === "comfort" || row.role === "filler",
                `${pack.weaponKind} should not promote ${name} as DPS core`,
              ).toBe(true);
              continue;
            }
            expect(
              weights.get(name) ?? 0,
              `${pack.weaponKind}/${ref.id} should exclude ${name}`,
            ).toBe(0);
          }
        });
      }

      it("preferred sets are listed and weighted", () => {
        for (const set of pack.preferredSets) {
          expect(pack.gogmaSkillPreferences[set] ?? 0).toBeGreaterThan(5);
        }
      });
    });
  }
});
