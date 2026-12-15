import { describe, expect, it } from "vitest";
import type { EquipmentCatalog } from "@buildsmith/engine";
import {
  effectivePriorityRows,
  targetsForElement,
  wantsElementSkills,
} from "./objectives";

function catalogWithSkills(names: string[]): EquipmentCatalog {
  return {
    skills: new Map(names.map((name, i) => [i + 1, { id: i + 1, name }])),
    decorations: new Map(),
    armor: new Map(),
    weapons: new Map(),
    charms: new Map(),
  } as unknown as EquipmentCatalog;
}

describe("targetsForElement", () => {
  const catalog = catalogWithSkills([
    "Water Attack",
    "Offensive Guard",
    "Critical Boost",
  ]);
  const waterAttack = (kind: "sword-shield" | "dual-blades") =>
    targetsForElement(catalog, "water", kind, "element").find(
      (t) => t.skillId === 1,
    );

  it("keeps SnS Element Attack at level 1 below Offensive Guard", () => {
    const og = targetsForElement(catalog, "water", "sword-shield", "element").find(
      (t) => t.skillId === 2,
    );
    expect(waterAttack("sword-shield")?.usefulLevel).toBe(1);
    expect(waterAttack("sword-shield")!.weight).toBeLessThan(og!.weight);
  });

  it("lets Gunlance gem Element Attack 1 when an element is selected, never on raw", () => {
    const gl = (element: "water" | "raw") =>
      targetsForElement(catalog, element, "gunlance", "attack").find(
        (t) => t.skillId === 1,
      );
    expect(gl("water")).toMatchObject({ weight: 1.75, usefulLevel: 1 });
    expect(gl("raw")).toBeUndefined();
  });

  it("keeps the default Element Attack 3 target on element weapons", () => {
    expect(waterAttack("dual-blades")).toMatchObject({ weight: 3, usefulLevel: 3 });
  });
});

describe("status objectives", () => {
  const catalog = catalogWithSkills([
    "Critical Status",
    "Poison Attack",
    "Paralysis Attack",
    "Fire Attack",
    "Critical Element",
  ]);
  const idOf = (name: string) =>
    [...catalog.skills.values()].find((s) => s.name === name)!.id;

  it("targets the matching Attack skill + Critical Status, no element skills", () => {
    const targets = targetsForElement(catalog, "poison", "dual-blades", "element");
    expect(targets.find((t) => t.skillId === idOf("Critical Status"))).toMatchObject(
      { usefulLevel: 3 },
    );
    expect(targets.find((t) => t.skillId === idOf("Poison Attack"))).toMatchObject(
      { usefulLevel: 3 },
    );
    expect(targets.some((t) => t.skillId === idOf("Paralysis Attack"))).toBe(false);
    expect(targets.some((t) => t.skillId === idOf("Fire Attack"))).toBe(false);
    expect(targets.some((t) => t.skillId === idOf("Critical Element"))).toBe(false);
  });

  it("drops Burst on Dual Blades but keeps it on Long Sword", () => {
    const withBurst = catalogWithSkills(["Burst", "Critical Status", "Paralysis Attack"]);
    const burstId = [...withBurst.skills.values()].find((x) => x.name === "Burst")!.id;
    const has = (kind: "dual-blades" | "long-sword") =>
      targetsForElement(withBurst, "paralysis", kind, "attack").some(
        (t) => t.skillId === burstId,
      );
    expect(has("dual-blades")).toBe(false);
    expect(has("long-sword")).toBe(true);
  });

  it("is not wanted as element skills and never applies to Gunlance", () => {
    expect(wantsElementSkills("paralysis", "dual-blades", "element")).toBe(false);
    const gl = targetsForElement(catalog, "poison", "gunlance", "attack");
    expect(gl.some((t) => t.skillId === idOf("Poison Attack"))).toBe(false);
  });

  it("shows the status package in the priority rows", () => {
    const names = effectivePriorityRows("sword-shield", "poison", "element").map(
      (r) => r.skillName,
    );
    expect(names).toContain("Poison Attack");
    expect(names).toContain("Critical Status");
    expect(names).not.toContain("Critical Element");
  });
});

describe("Gunlance Artillery", () => {
  // Every TU4 GL guide (Icy Veins, Mobalytics, HunterSaga, Priam) lists
  // Artillery 3 as the floor; it is the top-weighted target on every focus.
  const catalog = catalogWithSkills([
    "Artillery",
    "Load Shells",
    "Offensive Guard",
    "Burst",
    "Attack Boost",
    "Water Attack",
  ]);

  it("marks Artillery 3 as a hard floor (shown as ≥3, never ≤3)", () => {
    const targets = targetsForElement(catalog, "raw", "gunlance", "attack");
    expect(targets.find((t) => t.skillId === 1)).toMatchObject({
      usefulLevel: 3,
      minLevel: 3,
    });
    const row = effectivePriorityRows("gunlance", "raw", "attack").find(
      (r) => r.skillName === "Artillery",
    );
    expect(row).toMatchObject({ usefulLevel: 3, minLevel: 3 });
    const load = targetsForElement(catalog, "raw", "gunlance", "attack").find(
      (t) => t.skillId === 2,
    );
    expect(load).toMatchObject({ usefulLevel: 2, minLevel: 2 });
    // Other weapons get no floor on Artillery.
    expect(
      effectivePriorityRows("heavy-bowgun", "raw", "attack", "wyvernblast").find(
        (r) => r.skillName === "Artillery",
      )?.minLevel,
    ).toBeUndefined();
  });

  it("always targets Artillery 3 as the heaviest skill", () => {
    for (const element of ["raw", "water"] as const) {
      for (const focus of ["attack", "affinity", "element"] as const) {
        const targets = targetsForElement(catalog, element, "gunlance", focus);
        const artillery = targets.find((t) => t.skillId === 1)!;
        expect(artillery.usefulLevel).toBe(3);
        const heaviest = Math.max(...targets.map((t) => t.weight));
        expect(artillery.weight).toBe(heaviest);
      }
    }
  });
});

describe("effectivePriorityRows", () => {
  it("injects Artillery/SAB/Focus and demotes Crit Boost for Wyvernblast", () => {
    const rows = effectivePriorityRows(
      "heavy-bowgun",
      "raw",
      "attack",
      "wyvernblast",
    );
    const artillery = rows.find((r) => r.skillName === "Artillery");
    const sab = rows.find((r) => r.skillName === "Special Ammo Boost");
    const focus = rows.find((r) => r.skillName === "Focus");
    const critBoost = rows.find((r) => r.skillName === "Critical Boost");
    expect(artillery?.usefulLevel).toBe(3);
    expect(sab).toBeDefined();
    expect(focus).toBeDefined();
    expect(artillery!.weight).toBeGreaterThan(critBoost?.weight ?? 0);
    expect(sab!.weight).toBeGreaterThan(critBoost?.weight ?? 0);
    expect(artillery!.rank).toBeLessThan(critBoost?.rank ?? 999);
    // Special ammo does not crit — overlay must demote Crit Boost below 2.
    expect(critBoost!.weight).toBeLessThan(2);
  });

  it("omits Artillery when HBG special ammo is none", () => {
    const rows = effectivePriorityRows(
      "heavy-bowgun",
      "raw",
      "attack",
      "none",
    );
    expect(rows.find((r) => r.skillName === "Artillery")).toBeUndefined();
  });

  it("applies the Bow raw Anti-Arkveld overlay only on the raw objective", () => {
    const w = (element: "raw" | "dragon", name: string) =>
      effectivePriorityRows("bow", element, "attack").find(
        (r) => r.skillName === name,
      )?.weight ?? 0;
    expect(w("raw", "Counterstrike")).toBeGreaterThan(w("raw", "Peak Performance"));
    expect(w("raw", "Attack Boost")).toBeGreaterThan(2);
    expect(w("dragon", "Peak Performance")).toBeGreaterThan(
      w("dragon", "Counterstrike"),
    );
    expect(
      effectivePriorityRows("bow", "raw", "attack").find(
        (r) => r.skillName === "Critical Boost",
      )?.usefulLevel,
    ).toBe(5);
  });

  it("raises LS Burst to 5 only on Element Focus (full element)", () => {
    const burst = (focus: "attack" | "element") =>
      effectivePriorityRows("long-sword", "water", focus).find(
        (r) => r.skillName === "Burst",
      );
    expect(burst("element")?.usefulLevel).toBe(5);
    expect(burst("attack")?.usefulLevel).toBe(1);
  });
});

describe("wantsElementSkills", () => {
  it("is false for Raw objective", () => {
    expect(wantsElementSkills("raw", "bow", "element")).toBe(false);
  });

  it("is true for elemental Bow regardless of Focus (coatings still deal element)", () => {
    expect(wantsElementSkills("fire", "bow", "attack")).toBe(true);
    expect(wantsElementSkills("fire", "bow", "element")).toBe(true);
  });

  it("is false for LBG/HBG Attack or Affinity Focus (Normal/Pierce physical tables)", () => {
    expect(wantsElementSkills("fire", "light-bowgun", "attack")).toBe(false);
    expect(wantsElementSkills("fire", "heavy-bowgun", "affinity")).toBe(false);
  });

  it("is true for LBG/HBG Element Focus with an element selected", () => {
    expect(wantsElementSkills("thunder", "light-bowgun", "element")).toBe(true);
  });

  it("is false for Gunlance even with an element selected (shelling is raw)", () => {
    expect(wantsElementSkills("dragon", "gunlance", "attack")).toBe(false);
    expect(wantsElementSkills("dragon", "gunlance", "element")).toBe(false);
    expect(wantsElementSkills("raw", "gunlance", "attack")).toBe(false);
  });

  it("is false for LS Attack/Affinity Focus (raw / element-flavored) and true for Element Focus", () => {
    expect(wantsElementSkills("fire", "long-sword", "attack")).toBe(false);
    expect(wantsElementSkills("fire", "long-sword", "affinity")).toBe(false);
    expect(wantsElementSkills("fire", "long-sword", "element")).toBe(true);
  });

  it("is true for Dual Blades with an element regardless of Focus (element-skewed weapon)", () => {
    expect(wantsElementSkills("fire", "dual-blades", "attack")).toBe(true);
    expect(wantsElementSkills("fire", "dual-blades", "affinity")).toBe(true);
    expect(wantsElementSkills("fire", "dual-blades", "element")).toBe(true);
    expect(wantsElementSkills("raw", "dual-blades", "element")).toBe(false);
  });

  it("is true for Sword & Shield with an element regardless of Focus (element-matched Kyrie Verd)", () => {
    expect(wantsElementSkills("fire", "sword-shield", "attack")).toBe(true);
    expect(wantsElementSkills("fire", "sword-shield", "element")).toBe(true);
    expect(wantsElementSkills("raw", "sword-shield", "element")).toBe(false);
  });
});

describe("Gunlance Earplugs", () => {
  it("is a core Earplugs 2 target by default, just under Counterstrike", () => {
    const rows = effectivePriorityRows("gunlance", "raw", "attack");
    const ep = rows.find((r) => r.skillName === "Earplugs");
    const cs = rows.find((r) => r.skillName === "Counterstrike");
    expect(ep?.usefulLevel).toBe(2);
    expect(ep?.role).toBe("core");
    expect(ep!.weight).toBeLessThan(cs!.weight);
    expect(ep!.weight).toBeGreaterThanOrEqual(2);
  });
});
