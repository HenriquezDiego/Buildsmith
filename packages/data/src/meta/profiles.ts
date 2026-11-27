import type { MetaProfile } from "./schema.js";
import { MetaProfileSchema } from "./schema.js";
import {
  targetsFromWeaponPriority,
  weaponSkillPriorityFor,
} from "./weapon-priorities.js";

function baselineTargets(
  weaponKind: MetaProfile["weaponKind"],
): MetaProfile["targets"] {
  const base = weaponSkillPriorityFor(weaponKind);
  if (!base) {
    throw new Error(`missing weapon skill priority for ${weaponKind}`);
  }
  return targetsFromWeaponPriority(base);
}

function withElementOverlay(
  weaponKind: MetaProfile["weaponKind"],
  elementSkill: string,
  elementWeight: number,
): MetaProfile["targets"] {
  const base = baselineTargets(weaponKind).filter(
    (t) => t.skillName !== elementSkill,
  );
  return [
    { skillName: elementSkill, weight: elementWeight, usefulLevel: 3 },
    ...base,
  ];
}

/**
 * Named meta variants — thin overlays on WeaponSkillPriority baselines (ADR 0009).
 * All entries NO_VERIFICADO; weights come from cited TU4 priority profiles.
 */
const RAW: MetaProfile[] = [
  {
    id: "bow-element-fire",
    name: "Bow — Fire (baseline + Fire Attack)",
    weaponKind: "bow",
    description:
      "Bow TU4 priority list with Fire Attack overlaid for elemental hunts.",
    targets: withElementOverlay("bow", "Fire Attack", 3.0),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority bow-baseline-tu4 + Fire Attack overlay (community TU4 guides)",
      consultedAt: "2026-11-26",
      patch: "TU4",
      notes: "Uses shared bow priority profile; Fire Attack is the only overlay.",
    },
  },
  {
    id: "bow-raw-crit",
    name: "Bow — Raw / affinity (baseline)",
    weaponKind: "bow",
    description: "Straight bow TU4 baseline priorities (no elemental overlay).",
    targets: baselineTargets("bow"),
    attribution: {
      tag: "NO_VERIFICADO",
      source: "WeaponSkillPriority bow-baseline-tu4",
      consultedAt: "2026-11-26",
      patch: "TU4",
    },
  },
  {
    id: "lbg-raw",
    name: "LBG — Raw / RF (baseline)",
    weaponKind: "light-bowgun",
    description:
      "LBG raw path: drops Crit Element/Coalescence; keeps Agitator/Max Might/Ballistics/Opening Shot/RF Up.",
    targets: baselineTargets("light-bowgun").filter((t) => {
      const base = weaponSkillPriorityFor("light-bowgun");
      const role = base?.priorities.find((p) => p.skillName === t.skillName)
        ?.role;
      return role !== "element";
    }),
    attribution: {
      tag: "NO_VERIFICADO",
      source: "WeaponSkillPriority lbg-baseline-tu4 (raw filter)",
      consultedAt: "2026-11-27",
      patch: "TU4.5",
      notes: "Ammo Normal/Pierce/Spread still via Gogma Focus in elemento mode.",
    },
  },
  {
    id: "lbg-element-fire",
    name: "LBG — Fire elemental (baseline + Fire Attack)",
    weaponKind: "light-bowgun",
    description:
      "Elemental LBG: Fire Attack over Coalescence/Crit Element/Focus package.",
    targets: withElementOverlay("light-bowgun", "Fire Attack", 3.2),
    attribution: {
      tag: "NO_VERIFICADO",
      source: "WeaponSkillPriority lbg-baseline-tu4 + Fire Attack overlay",
      consultedAt: "2026-11-27",
      patch: "TU4.5",
      notes: "Swap Fire Attack for Water/Thunder/Ice Attack on other elements.",
    },
  },
  {
    id: "hbg-ballistics",
    name: "HBG — Baseline (provisional)",
    weaponKind: "heavy-bowgun",
    description: "HBG TU4 baseline (ADR 0007 provisional third weapon).",
    targets: baselineTargets("heavy-bowgun"),
    attribution: {
      tag: "NO_VERIFICADO",
      source: "WeaponSkillPriority hbg-baseline-tu4",
      consultedAt: "2026-11-26",
      patch: "TU4",
    },
  },
];

export const META_PROFILES: MetaProfile[] = RAW.map((p) =>
  MetaProfileSchema.parse(p),
);

export function metaProfilesForWeapon(
  weaponKind: MetaProfile["weaponKind"],
): MetaProfile[] {
  return META_PROFILES.filter((p) => p.weaponKind === weaponKind);
}
