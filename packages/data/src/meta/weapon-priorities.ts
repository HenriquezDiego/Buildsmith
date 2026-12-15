import type { WeaponSkillPriority } from "./schema.js";
import { WeaponSkillPrioritySchema } from "./schema.js";
import { WEAPON_METAS } from "./weapons/index.js";

/**
 * Baseline skill priorities per enabled weapon (ADR 0009).
 * Community-guide consensus for TU4 — NO VERIFICADO vs game files.
 * Weights decrease with rank for the skill-beam optimizer (ADR 0006).
 */
const RAW: WeaponSkillPriority[] = [
  {
    id: "sword-shield-baseline-tu4",
    weaponKind: "sword-shield",
    name: "Sword & Shield — TU4 baseline",
    description:
      "Wilds SnS Guide §2.1 (BK/Mopop): armor WEX5 + Max Might3 + Burst1 + Agitator + Antivirus(Gore); weapon Crit Boost + Master's Touch + Offensive Guard3. Crit Element / Coalescence near-worthless; Counterstrike does not proc off Perfect Guard.",
    priorities: [
      // Weapon gems first — CB point-for-point beats OG+Ele Attack (guide §2.1C).
      { rank: 1, skillName: "Critical Boost", weight: 3.45, role: "weapon" },
      { rank: 2, skillName: "Weakness Exploit", weight: 3.35, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.2,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Master's Touch",
        weight: 3.1,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 5,
        skillName: "Antivirus",
        weight: 3.0,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Offensive Guard",
        weight: 2.9,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Burst",
        weight: 2.75,
        role: "core",
        usefulLevel: 1,
      },
      { rank: 8, skillName: "Agitator", weight: 2.65, role: "core" },
      {
        rank: 9,
        skillName: "Latent Power",
        weight: 2.35,
        role: "core",
      },
      {
        rank: 10,
        skillName: "Adrenaline Rush",
        weight: 2.05,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 11,
        skillName: "Flayer",
        weight: 1.85,
        role: "filler",
        usefulLevel: 1,
      },
      // Guide ranks AB 1–3 above Crit Eye; soft-cap 3 (no space for 4–5 yet).
      {
        rank: 12,
        skillName: "Attack Boost",
        weight: 1.4,
        role: "weapon",
        usefulLevel: 3,
      },
      { rank: 13, skillName: "Critical Eye", weight: 1.15, role: "filler" },
      {
        rank: 14,
        skillName: "Handicraft",
        weight: 1.05,
        role: "weapon",
        usefulLevel: 1,
      },
      // Incidental on Gore armor — do not gem for (guide §2.1A rank 4–5).
      {
        rank: 15,
        skillName: "Coalescence",
        weight: 0.65,
        role: "filler",
        usefulLevel: 1,
      },
      {
        rank: 16,
        skillName: "Critical Element",
        weight: 0.5,
        role: "filler",
        usefulLevel: 1,
      },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Sword and Shield Guide by BK, MOPOP, HungryDave, PokerDew — §2.1 Skill Priority / §3.1 Kyrie Verd (https://docs.google.com/document/d/1AUrozQQ77v71PAN-HkXdCjHSzC4QM0zFlDmT6RhEZSM); https://mobalytics.gg/mhw/builds/endgame-sword-and-shield-meta; https://wiggler.pet/wilds/endgame/sword_and_shield",
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "Re-checked against guide v1.4.3 (TU4.51): §2.1 tiers unchanged; every §3.2 Kyrie set gems Crit Boost 3 + Offensive Guard 3 // Element Attack 1 + Master's Touch, god charm adds Crit Eye 3 or Attack Boost 4 (equal DPS). Best weapon = Kyrie Verd (Gogma). Element Focus slightly preferred over Attack Focus (<0.05% DPS; better affinity for Master's Touch). Weapon gems Crit Boost + Master's Touch + Offensive Guard (or Ele Attack / Handicraft). Armor Lord's Soul + Gore Magala's Tyranny + Antivirus3; Burst soft-cap 1. Crit Element / Coalescence / Counterstrike / Charge Master are not DPS picks. Jin Dahaad's Revolt often free with Lord's Soul AT Jin pieces.",
    },
  },
];

const LEGACY: WeaponSkillPriority[] = RAW.map((p) =>
  WeaponSkillPrioritySchema.parse(p),
);

for (const meta of WEAPON_METAS) {
  if (LEGACY.some((p) => p.weaponKind === meta.weaponKind)) {
    throw new Error(
      `${meta.weaponKind} priorities are defined in meta/weapons/ and in weapon-priorities.ts; delete the legacy block`,
    );
  }
}

/** One-file-per-weapon entries first, then weapons not migrated yet. */
export const WEAPON_SKILL_PRIORITIES: WeaponSkillPriority[] = [
  ...WEAPON_METAS.map((m) => m.priority),
  ...LEGACY,
];

export function weaponSkillPriorityFor(
  weaponKind: WeaponSkillPriority["weaponKind"],
): WeaponSkillPriority | undefined {
  return WEAPON_SKILL_PRIORITIES.find((p) => p.weaponKind === weaponKind);
}

/** Convert ordered priorities into optimizer skill targets. */
export function targetsFromWeaponPriority(
  profile: WeaponSkillPriority,
): Array<{ skillName: string; weight: number; usefulLevel?: number }> {
  return [...profile.priorities]
    .sort((a, b) => a.rank - b.rank)
    .map((p) => {
      const row: { skillName: string; weight: number; usefulLevel?: number } = {
        skillName: p.skillName,
        weight: p.weight,
      };
      if (p.usefulLevel !== undefined) row.usefulLevel = p.usefulLevel;
      return row;
    });
}
