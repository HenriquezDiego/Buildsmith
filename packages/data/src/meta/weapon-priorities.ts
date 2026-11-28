import type { WeaponSkillPriority } from "./schema.js";
import { WeaponSkillPrioritySchema } from "./schema.js";

/**
 * Baseline skill priorities per enabled weapon (ADR 0009).
 * Community-guide consensus for TU4 — NO VERIFICADO vs game files.
 * Weights decrease with rank for the skill-beam optimizer (ADR 0006).
 */
const RAW: WeaponSkillPriority[] = [
  {
    id: "bow-baseline-tu4",
    weaponKind: "bow",
    name: "Bow — TU4 baseline",
    description:
      "MHGH Bow Compendium DPS: WEX/Agitator/Crit Boost/Burst2; Con≤3 (+ food BBLo); weapon gems Spread/Tetrad/Ballistics + Charge Master for ele.",
    priorities: [
      { rank: 1, skillName: "Weakness Exploit", weight: 3.3, role: "core" },
      { rank: 2, skillName: "Agitator", weight: 3.2, role: "core" },
      { rank: 3, skillName: "Critical Boost", weight: 3.0, role: "core" },
      {
        rank: 4,
        skillName: "Burst",
        weight: 2.8,
        role: "core",
        usefulLevel: 2,
      },
      {
        rank: 5,
        skillName: "Antivirus",
        weight: 2.6,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Constitution",
        weight: 2.4,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Stamina Surge",
        weight: 2.2,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 8,
        skillName: "Spread/Power Shots",
        weight: 2.15,
        role: "weapon",
      },
      {
        rank: 9,
        skillName: "Charge Master",
        weight: 2.05,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Ballistics",
        weight: 2.0,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 11,
        skillName: "Tetrad Shot",
        weight: 1.9,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Maximum Might",
        weight: 1.8,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 13,
        skillName: "Counterstrike",
        weight: 1.7,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 14, skillName: "Critical Element", weight: 1.55, role: "element" },
      {
        rank: 15,
        skillName: "Coalescence",
        weight: 1.4,
        role: "element",
        usefulLevel: 3,
      },
      { rank: 16, skillName: "Critical Eye", weight: 1.0, role: "filler" },
      { rank: 17, skillName: "Attack Boost", weight: 0.55, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "https://docs.google.com/document/d/1i3qfZtagi5CFrIKdTlNM-DN2cMowdOwwkAVOWvMccUE (MH:Wilds Bow Compendium — p_chu / ninjazenia, MH:GH)",
      consultedAt: "2026-11-27",
      patch: "TU4",
      notes:
        "Gogma DPS: Con≤3 assumes meal Black Belt Lo (BBLo), not Hi. BBHi is for raw Anti-Arkveld / lower-Con paths. Weapon gems Charge Master + Tetrad (Bandolier) + Spread. Pierce coatings use Spread/Power Shots (not Pierce jewel). Burst soft-cap Lv2.",
    },
  },
  {
    id: "lbg-baseline-tu4",
    weaponKind: "light-bowgun",
    name: "LBG — TU4.5 baseline",
    description:
      "MHGH LBG consensus: Agitator/Max Might/Burst/Antivirus armor; Ballistics/Opening Shot/Rapid Fire Up weapon; Coalescence+Crit Element for elemental. Attack Boost filler.",
    priorities: [
      // Armor (raw + element shared staples)
      { rank: 1, skillName: "Agitator", weight: 3.1, role: "core" },
      {
        rank: 2,
        skillName: "Maximum Might",
        weight: 2.9,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 3,
        skillName: "Burst",
        weight: 2.7,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 4,
        skillName: "Antivirus",
        weight: 2.6,
        role: "core",
        usefulLevel: 3,
      },
      // Weapon — critical distance / RF loop
      {
        rank: 5,
        skillName: "Ballistics",
        weight: 2.55,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Opening Shot",
        weight: 2.45,
        role: "weapon",
        usefulLevel: 3,
      },
      { rank: 7, skillName: "Rapid Fire Up", weight: 2.35, role: "weapon" },
      // Raw crit package (dropped when element Focus / raw element mode)
      { rank: 8, skillName: "Critical Boost", weight: 2.2, role: "core" },
      // Elemental package (filtered out on raw / Attack·Affinity Focus)
      {
        rank: 9,
        skillName: "Coalescence",
        weight: 2.15,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Critical Element",
        weight: 2.05,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 11,
        skillName: "Focus",
        weight: 1.9,
        role: "weapon",
        usefulLevel: 3,
      },
      // Ammo stand-in — replaced by Gogma Focus overlay when set
      { rank: 12, skillName: "Piercing Shots", weight: 1.75, role: "weapon" },
      {
        rank: 13,
        skillName: "Tetrad Shot",
        weight: 1.55,
        role: "weapon",
        usefulLevel: 1,
      },
      { rank: 14, skillName: "Weakness Exploit", weight: 1.45, role: "core" },
      {
        rank: 15,
        skillName: "Ambush",
        weight: 1.25,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 16,
        skillName: "Counterstrike",
        weight: 1.1,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 17, skillName: "Attack Boost", weight: 0.55, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "MHGH Light Bowgun Guide v1.4.5 (Dingus, Cylon, Damo, UnkemptHerald, Scrub) — community skill-priority tables",
      consultedAt: "2026-11-27",
      patch: "TU4.5",
      notes:
        "Raw: Crit Boost + ammo shot skills + Ballistics/Opening Shot/RF Up; armor Agitator→Max Might→Burst1→Antivirus. Element: Element Attack + Crit Element + Opening Shot/Focus/Tetrad; armor Coalescence→Max Might→Burst→Agitator→Antivirus. Attack Boost unused in meta sets. Ammo Normal/Pierce/Spread via Gogma Focus overlay.",
    },
  },
  {
    id: "hbg-baseline-tu4",
    weaponKind: "heavy-bowgun",
    name: "HBG — TU4 baseline",
    description:
      "WEX/Agitator then ammo skill, crit package, Ballistics/Tetrad. Attack Boost low.",
    priorities: [
      { rank: 1, skillName: "Weakness Exploit", weight: 3.0, role: "core" },
      { rank: 2, skillName: "Agitator", weight: 2.8, role: "core" },
      { rank: 3, skillName: "Piercing Shots", weight: 2.5, role: "weapon" },
      { rank: 4, skillName: "Critical Boost", weight: 2.2, role: "core" },
      { rank: 5, skillName: "Critical Eye", weight: 2.0, role: "core" },
      { rank: 6, skillName: "Ballistics", weight: 1.9, role: "weapon" },
      { rank: 7, skillName: "Tetrad Shot", weight: 1.7, role: "weapon" },
      { rank: 8, skillName: "Opening Shot", weight: 1.5, role: "weapon" },
      { rank: 9, skillName: "Special Ammo Boost", weight: 1.4, role: "weapon" },
      { rank: 10, skillName: "Antivirus", weight: 1.3, role: "core" },
      { rank: 11, skillName: "Burst", weight: 1.2, role: "core" },
      { rank: 12, skillName: "Attack Boost", weight: 0.7, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "https://www.switchbladegaming.com/monster-hunter-wilds/heavy-bowgun-build/ ; https://game.antewise.com/guides/mhw-heavy-bowgun-build/ ; https://mobalytics.gg/mhw/builds/endgame-heavy-bowgun-meta",
      consultedAt: "2026-11-26",
      patch: "TU4",
      notes:
        "Piercing Shots as default ammo skill; Spread/Normal variants can override later. Guard omitted (shield-optional).",
    },
  },
];

export const WEAPON_SKILL_PRIORITIES: WeaponSkillPriority[] = RAW.map((p) =>
  WeaponSkillPrioritySchema.parse(p),
);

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
