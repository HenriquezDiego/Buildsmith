import type { MetaProfile } from "./schema.js";
import { MetaProfileSchema } from "./schema.js";

/**
 * Curated meta-style skill targets — opinion layer, not game-file data.
 * All entries currently NO_VERIFICADO (community/heuristic starters).
 */
const RAW: MetaProfile[] = [
  {
    id: "bow-element-fire",
    name: "Bow — Fire skill focus",
    weaponKind: "bow",
    description:
      "Starter weights favoring Fire Attack plus general bow damage skills.",
    targets: [
      { skillName: "Fire Attack", weight: 3 },
      { skillName: "Attack Boost", weight: 2 },
      { skillName: "Critical Eye", weight: 1.5 },
      { skillName: "Spread/Power Shots", weight: 1 },
      { skillName: "Ballistics", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
      notes: "Placeholder until a citable meta profile is attached.",
    },
  },
  {
    id: "bow-raw-crit",
    name: "Bow — Raw / affinity",
    weaponKind: "bow",
    description: "Raw-oriented bow skills without elemental attack.",
    targets: [
      { skillName: "Attack Boost", weight: 3 },
      { skillName: "Critical Eye", weight: 2.5 },
      { skillName: "Critical Boost", weight: 2 },
      { skillName: "Spread/Power Shots", weight: 1 },
      { skillName: "Ballistics", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
    },
  },
  {
    id: "lbg-element-support",
    name: "LBG — Element / ballistics",
    weaponKind: "light-bowgun",
    description: "Light Bowgun skill focus; ammo choice not simulated.",
    targets: [
      { skillName: "Ballistics", weight: 3 },
      { skillName: "Tetrad Shot", weight: 2 },
      { skillName: "Opening Shot", weight: 2 },
      { skillName: "Attack Boost", weight: 1.5 },
      { skillName: "Critical Eye", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
      notes: "Ammo/rapid-fire specifics deferred with damage score.",
    },
  },
  {
    id: "hbg-ballistics",
    name: "HBG — Ballistics focus (provisional)",
    weaponKind: "heavy-bowgun",
    description: "Provisional third-weapon profile (ADR 0007).",
    targets: [
      { skillName: "Ballistics", weight: 3 },
      { skillName: "Tetrad Shot", weight: 2 },
      { skillName: "Opening Shot", weight: 2 },
      { skillName: "Attack Boost", weight: 1.5 },
      { skillName: "Critical Eye", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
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
