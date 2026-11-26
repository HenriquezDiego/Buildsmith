import type { MetaProfile } from "./schema.js";
import { MetaProfileSchema } from "./schema.js";

/**
 * Curated meta-style skill targets — opinion layer, not game-file data.
 * All entries currently NO_VERIFICADO (community/heuristic starters).
 *
 * Weighting assumes high monster enrage uptime → Agitator ahead of Attack Boost.
 */
const RAW: MetaProfile[] = [
  {
    id: "bow-element-fire",
    name: "Bow — Fire skill focus",
    weaponKind: "bow",
    description:
      "Fire Attack plus enrage/crit damage skills; Attack Boost kept lower.",
    targets: [
      { skillName: "Fire Attack", weight: 3 },
      { skillName: "Agitator", weight: 2.6 },
      { skillName: "Weakness Exploit", weight: 2.4 },
      { skillName: "Critical Boost", weight: 2.2 },
      { skillName: "Burst", weight: 2 },
      { skillName: "Maximum Might", weight: 1.8 },
      { skillName: "Critical Eye", weight: 1.5 },
      { skillName: "Attack Boost", weight: 1.1 },
      { skillName: "Spread/Power Shots", weight: 1.2 },
      { skillName: "Ballistics", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
      notes:
        "Assumes frequent enrage; Agitator > Attack Boost. Placeholder until a citable meta sheet is attached.",
    },
  },
  {
    id: "bow-raw-crit",
    name: "Bow — Raw / affinity",
    weaponKind: "bow",
    description:
      "Raw/crit bow; prioritizes Agitator and WEX over Attack Boost.",
    targets: [
      { skillName: "Agitator", weight: 3 },
      { skillName: "Weakness Exploit", weight: 2.8 },
      { skillName: "Critical Boost", weight: 2.5 },
      { skillName: "Burst", weight: 2.2 },
      { skillName: "Maximum Might", weight: 2 },
      { skillName: "Critical Eye", weight: 1.8 },
      { skillName: "Attack Boost", weight: 1.2 },
      { skillName: "Spread/Power Shots", weight: 1.2 },
      { skillName: "Ballistics", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
      notes: "Assumes frequent enrage; Agitator > Attack Boost.",
    },
  },
  {
    id: "lbg-element-support",
    name: "LBG — Element / ballistics",
    weaponKind: "light-bowgun",
    description: "Light Bowgun skill focus; ammo choice not simulated.",
    targets: [
      { skillName: "Ballistics", weight: 3 },
      { skillName: "Tetrad Shot", weight: 2.4 },
      { skillName: "Opening Shot", weight: 2.2 },
      { skillName: "Agitator", weight: 2.2 },
      { skillName: "Weakness Exploit", weight: 2 },
      { skillName: "Critical Boost", weight: 1.8 },
      { skillName: "Burst", weight: 1.6 },
      { skillName: "Critical Eye", weight: 1.3 },
      { skillName: "Attack Boost", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
      notes:
        "Ammo/rapid-fire specifics deferred with damage score. Enrage uptime → Agitator > Attack Boost.",
    },
  },
  {
    id: "hbg-ballistics",
    name: "HBG — Ballistics focus (provisional)",
    weaponKind: "heavy-bowgun",
    description: "Provisional third-weapon profile (ADR 0007).",
    targets: [
      { skillName: "Ballistics", weight: 3 },
      { skillName: "Tetrad Shot", weight: 2.4 },
      { skillName: "Opening Shot", weight: 2.2 },
      { skillName: "Agitator", weight: 2.2 },
      { skillName: "Weakness Exploit", weight: 2 },
      { skillName: "Critical Boost", weight: 1.8 },
      { skillName: "Burst", weight: 1.6 },
      { skillName: "Critical Eye", weight: 1.3 },
      { skillName: "Attack Boost", weight: 1 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source: "Buildsmith curated starter (not a published meta sheet)",
      consultedAt: "2026-11-26",
      notes: "Enrage uptime → Agitator > Attack Boost.",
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
