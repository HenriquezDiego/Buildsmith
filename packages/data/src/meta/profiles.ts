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
  return [{ skillName: elementSkill, weight: elementWeight }, ...base];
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
    id: "lbg-element-support",
    name: "LBG — Baseline (ammo / ballistics)",
    weaponKind: "light-bowgun",
    description: "LBG TU4 baseline; ammo choice not simulated.",
    targets: baselineTargets("light-bowgun"),
    attribution: {
      tag: "NO_VERIFICADO",
      source: "WeaponSkillPriority lbg-baseline-tu4",
      consultedAt: "2026-11-26",
      patch: "TU4",
      notes: "Ammo/rapid-fire specifics deferred with damage score.",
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
