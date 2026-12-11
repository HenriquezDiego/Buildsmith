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
  it("covers every enabled weapon in expertization order", () => {
    expect(WEAPON_EXPERT_ORDER).toEqual([
      "bow",
      "light-bowgun",
      "heavy-bowgun",
      "gunlance",
      "long-sword",
      "dual-blades",
      "sword-shield",
    ]);
    for (const kind of WEAPON_EXPERT_ORDER) {
      expect(weaponExpertPackFor(kind), kind).toBeDefined();
      expect(weaponSkillPriorityFor(kind), kind).toBeDefined();
    }
    expect(allWeaponExpertPacks()).toHaveLength(WEAPON_EXPERT_ORDER.length);
  });

  it("keeps festival / carve groups crushed in every pack", () => {
    for (const pack of allWeaponExpertPacks()) {
      expect(pack.excludeNameSubstrings.some((s) => /festival|carving/i.test(s))).toBe(
        true,
      );
      expect(pack.gogmaSkillPreferences["Festival Spirit"] ?? 1).toBeLessThan(0.1);
    }
  });

  it("merges weapon Gogma prefs over base without dropping unrelated keys", () => {
    const merged = mergeGogmaSkillPreferences(
      { "Lord's Soul": 12, "Some Other Set": 3 },
      "bow",
    );
    expect(merged.Gogmapocalypse).toBeGreaterThan(merged["Gore Magala's Tyranny"]!);
    expect(merged["Some Other Set"]).toBe(3);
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

describe("sword-shield expert pack (BK/Mopop guide)", () => {
  const pack = () => weaponExpertPackFor("sword-shield")!;

  it("ranks Lord's Soul above Gore and keeps Burst soft-cap 1", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps["Maximum Might"]).toBe(3);
    expect(p.softCaps.Antivirus).toBe(3);
    expect(p.gogmaSkillPreferences["Lord's Soul"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Gore Magala's Tyranny"]!,
    );
    expect(p.preferredGroups).toContain("Lord's Soul");
    expect(p.preferredSets).toContain("Gore Magala's Tyranny");
  });

  it("bans Counterstrike / Charge Master / Crit-Element traps from DPS", () => {
    const never = pack().dpsNeverSkills;
    for (const name of [
      "Counterstrike",
      "Charge Master",
      "Airborne",
      "Convert Element",
      "Elemental Absorption",
    ]) {
      expect(never).toContain(name);
    }
    const sns = weaponSkillPriorityFor("sword-shield")!;
    const critEle = sns.priorities.find((x) => x.skillName === "Critical Element")!;
    expect(critEle.role).toBe("filler");
    expect(critEle.weight).toBeLessThan(1);
  });
});

describe("light-bowgun expert pack (MHGH guide)", () => {
  const pack = () => weaponExpertPackFor("light-bowgun")!;

  it("prefers Element Focus with Gore + Gogmapocalypse", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps.Coalescence).toBe(3);
    expect(p.softCaps["Critical Element"]).toBe(3);
    expect(p.softCaps["Tetrad Shot"]).toBe(1);
    expect(p.softCaps.Focus).toBe(3);
    expect(p.gogmaSkillPreferences["Gore Magala's Tyranny"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Lord's Soul"]!,
    );
    expect(p.preferredSets).toEqual(
      expect.arrayContaining(["Gore Magala's Tyranny", "Gogmapocalypse"]),
    );
  });

  it("keeps Constitution / Counterstrike / Artillery out of DPS", () => {
    for (const name of ["Constitution", "Counterstrike", "Artillery"]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
  });
});

describe("heavy-bowgun expert pack (MHGH guide)", () => {
  const pack = () => weaponExpertPackFor("heavy-bowgun")!;

  it("prefers Element Focus with Gore + Gog + Lord's Soul", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.softCaps.Artillery).toBe(3);
    expect(p.softCaps["Special Ammo Boost"]).toBe(2);
    expect(p.softCaps.Counterstrike).toBe(3);
    expect(p.softCaps["Offensive Guard"]).toBe(3);
    expect(p.preferredSets).toEqual(
      expect.arrayContaining(["Gore Magala's Tyranny", "Gogmapocalypse"]),
    );
    expect(p.preferredGroups).toContain("Lord's Soul");
  });

  it("documents blast and counter reference builds", () => {
    const ids = pack().referenceBuilds.map((r) => r.id);
    expect(ids).toContain("hbg-wyvernblast");
    expect(ids).toContain("hbg-wyverncounter");
    expect(ids).toContain("hbg-spread-none");
    expect(ids).toContain("hbg-ele");
  });

  it("keeps Constitution out of DPS but leaves Counterstrike for blast/counter", () => {
    expect(pack().dpsNeverSkills).toContain("Constitution");
    expect(pack().dpsNeverSkills).not.toContain("Counterstrike");
  });
});

describe("long-sword expert pack (timmy/Mikalya guide)", () => {
  const pack = () => weaponExpertPackFor("long-sword")!;

  it("prefers Attack Focus with Gore over Lord's Soul on weapon", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("attack");
    expect(p.softCaps["Quick Sheathe"]).toBe(3);
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps.Counterstrike).toBe(3);
    expect(p.gogmaSkillPreferences["Gore Magala's Tyranny"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Lord's Soul"]!,
    );
  });

  it("bans Focus / Power Prolonger from DPS; Flayer is a 1-point filler post-TU4", () => {
    for (const name of ["Focus", "Power Prolonger"]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
    expect(pack().dpsNeverSkills).not.toContain("Flayer");
    expect(pack().softCaps.Flayer).toBe(1);
  });
});

describe("bow expert pack (MHGH Compendium)", () => {
  const pack = () => weaponExpertPackFor("bow")!;

  it("prefers Attack Focus with Gogmapocalypse first", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("attack");
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps.Constitution).toBe(3);
    expect(p.softCaps["Critical Element"]).toBe(3);
    expect(p.softCaps["Charge Master"]).toBeUndefined();
    expect(p.gogmaSkillPreferences.Gogmapocalypse!).toBeGreaterThan(
      p.gogmaSkillPreferences["Gore Magala's Tyranny"]!,
    );
    expect(p.preferredSets).toContain("Gogmapocalypse");
  });

  it("bans Pierce jewel / carve / diversion from DPS", () => {
    for (const name of ["Piercing Shots", "Carving Master", "Diversion"]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
  });

  it("raw Anti-Arkveld overlay: CB5 + Antivirus + CS3 + AB over Peak / Tetrad", () => {
    const raw = effectiveNames("bow", { element: false });
    expect(raw.get("Critical Boost")!).toBeGreaterThan(raw.get("Burst")!);
    expect(raw.get("Counterstrike")!).toBeGreaterThan(raw.get("Peak Performance")!);
    expect(raw.get("Attack Boost")!).toBeGreaterThan(raw.get("Tetrad Shot")!);
    const ele = effectiveNames("bow", { element: true });
    expect(ele.get("Peak Performance")!).toBeGreaterThan(ele.get("Counterstrike")!);
    expect(ele.get("Attack Boost")!).toBeLessThan(1);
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
