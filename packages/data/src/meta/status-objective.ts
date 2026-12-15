/**
 * Status objectives (poison / paralysis / sleep / blast) — the status twin of
 * the elemental objective. mhdb weapon specials only carry these four
 * statuses (plus the five elements).
 *
 * Skill package (all NO_VERIFICADO community consensus):
 * - <Status> Attack 3 (+5/10/20% buildup, +10/20/50 flat) — Game8 skill list.
 * - Critical Status 3 — extra buildup on crits for all four statuses
 *   (Game8 test, QuestDuo DB, LootLore, Switchblade SnS).
 * - Weakness Exploit / Critical Boost / Agitator already come from the weapon
 *   baseline; Critical Element and the five Element Attack skills are dropped
 *   because status replaces the element on the weapon. Burst is NOT dropped
 *   globally (Mobalytics para LS runs Burst 5; QuestDuo DB says no Burst) —
 *   that is a per-weapon call in weapon-expert-packs.ts.
 *
 * Per-weapon tuning and Bow/Bowgun Functionality jewels are layered on top
 * in weapon-expert-packs.ts.
 */

import type { WeaponKind } from "@buildsmith/engine";

export const STATUS_KEYS = ["poison", "paralysis", "sleep", "blast"] as const;
export type StatusKey = (typeof STATUS_KEYS)[number];

export function isStatusKey(value: string): value is StatusKey {
  return (STATUS_KEYS as readonly string[]).includes(value);
}

/** mhdb skill name of the matching "<Status> Attack" weapon skill. */
export const STATUS_ATTACK_SKILL: Readonly<Record<StatusKey, string>> = {
  poison: "Poison Attack",
  paralysis: "Paralysis Attack",
  sleep: "Sleep Attack",
  blast: "Blast Attack",
};

export type StatusSkillTarget = {
  skillName: string;
  weight: number;
  usefulLevel: number;
};

/** mhdb skill that lets a Bow load the status coating (no effect on other weapons). */
export const STATUS_FUNCTIONALITY_SKILL: Readonly<Record<StatusKey, string>> = {
  poison: "Poison Functionality",
  paralysis: "Para Functionality",
  sleep: "Sleep Functionality",
  blast: "Blast Functionality",
};

type StatusTuning = {
  criticalStatus: number;
  statusAttack: number;
  /** Bow coating jewel (Paracoat / Poisoncoat / …), 1 level. */
  functionality?: number;
  /** Skills that do not belong in a status build for this weapon. */
  drop?: readonly string[];
};

/**
 * Per-weapon weights. Community consensus (NO_VERIFICADO): status only adds
 * buildup, 8-9★ monsters allow ~1-2 procs, so status skills stay *below* the
 * damage cores (WEX / Critical Boost / Agitator) everywhere, and more so where
 * the weapon applies status poorly.
 * - Dual Blades: the status weapon — Critical Status + Attack 3, no Burst (QuestDuo).
 * - Sword & Shield: wiggler.pet calls status ~5% of damage; Game8/Switchblade run it.
 * - Long Sword: Paralysis Attack 3 matters, Critical Status optional (Switchblade).
 * - Bow: status coatings cost 30-40% DPS; only the Functionality jewel for an
 *   occasional proc (Reddit r/MHWilds, Steam), so status skills are weak.
 * - Light Bowgun: rapid-fire status is close to elemental DPS; Critical Status 2-3.
 * - Heavy Bowgun: dedicated status builds are "not worth it" (Reddit, Game8).
 * Foray / Poison Duration Up are intentionally absent: poison lasts ~20 s and
 * Foray uptime is ~29% vs Agitator ~73% (r/MonsterHunterMeta test).
 */
const DEFAULT_TUNING: StatusTuning = { criticalStatus: 2.4, statusAttack: 2.2 };
const STATUS_TUNING: Partial<Record<WeaponKind, StatusTuning>> = {
  "dual-blades": {
    criticalStatus: 3.0,
    statusAttack: 2.6,
    drop: ["Burst"],
  },
  "sword-shield": { criticalStatus: 2.2, statusAttack: 2.0 },
  "long-sword": { criticalStatus: 2.0, statusAttack: 2.6 },
  // Attack/Critical Status are dead weight without the coating, so the
  // Functionality jewel must outrank them (one jewel, then modest extras).
  bow: { criticalStatus: 1.6, statusAttack: 1.8, functionality: 6.0 },
  // Game8: Critical Status level 1 does nothing on bowguns (2-3 matter);
  // the Attack skill is the real buildup source.
  "light-bowgun": { criticalStatus: 2.2, statusAttack: 2.6 },
  "heavy-bowgun": { criticalStatus: 1.2, statusAttack: 1.6 },
};

function tuningFor(weaponKind: WeaponKind | undefined): StatusTuning {
  return (weaponKind && STATUS_TUNING[weaponKind]) || DEFAULT_TUNING;
}

/** Status package: matching Attack skill + Critical Status (+ Bow Functionality). */
export function statusSkillOverlay(
  status: StatusKey,
  weaponKind?: WeaponKind,
): StatusSkillTarget[] {
  const t = tuningFor(weaponKind);
  const out: StatusSkillTarget[] = [
    { skillName: "Critical Status", weight: t.criticalStatus, usefulLevel: 3 },
    {
      skillName: STATUS_ATTACK_SKILL[status],
      weight: t.statusAttack,
      usefulLevel: 3,
    },
  ];
  if (t.functionality !== undefined) {
    out.push({
      skillName: STATUS_FUNCTIONALITY_SKILL[status],
      weight: t.functionality,
      usefulLevel: 1,
    });
  }
  return out;
}

/** Weapon-specific skills dropped on top of the elemental ones (DB: Burst). */
export function statusExtraDroppedSkills(
  weaponKind: WeaponKind | undefined,
): readonly string[] {
  return tuningFor(weaponKind).drop ?? [];
}

/** Elemental skills that never apply to a status build. */
export const STATUS_DROPPED_SKILL_NAMES: ReadonlySet<string> = new Set([
  "Critical Element",
  "Fire Attack",
  "Water Attack",
  "Thunder Attack",
  "Ice Attack",
  "Dragon Attack",
]);

export const STATUS_ATTRIBUTION = {
  tag: "NO_VERIFICADO" as const,
  source:
    "Game8 skill list + Critical Status test (https://game8.co/games/Monster-Hunter-Wilds/archives/501577); QuestDuo DB TU4; LootLore status builds; Switchblade SnS",
  consultedAt: "2026-12-14",
  patch: "TU4",
};
