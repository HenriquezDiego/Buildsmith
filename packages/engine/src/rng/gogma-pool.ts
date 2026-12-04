import {
  maxSkillLevel,
  type EquipmentCatalog,
  type SkillDef,
} from "../catalog/types.js";
import { ARMOR_SLOTS } from "../domain/types.js";
import type { SkillTarget } from "../optimize/types.js";

export type GogmaSkillPool = {
  sets: SkillDef[];
  groups: SkillDef[];
};

/** Ideal picks always fill both; pinned mode may omit a useless half. */
export type GogmaPair = {
  setSkillId?: number;
  groupSkillId?: number;
};

export type GogmaPreferenceMap = Readonly<Record<string, number>>;

/** Catalog set/group skills eligible for Gogma rolls (festival/event names filtered). */
export function listGogmaSkillPool(
  catalog: EquipmentCatalog,
  excludeNameSubstrings: readonly string[] = [],
): GogmaSkillPool {
  const exclude = excludeNameSubstrings.map((s) => s.toLowerCase());
  const filtered = [...catalog.skills.values()].filter((s) => {
    if (s.kind !== "set" && s.kind !== "group") return false;
    if (exclude.length === 0) return true;
    const n = s.name.toLowerCase();
    return !exclude.some((x) => n.includes(x));
  });
  return {
    sets: filtered.filter((s) => s.kind === "set"),
    groups: filtered.filter((s) => s.kind === "group"),
  };
}

function resolveSetGroupLevel(
  def: SkillDef,
  pieces: number,
): number {
  let active = 0;
  for (const rank of def.ranks) {
    const need = rank.setPiecesRequired ?? 0;
    if (pieces >= need && rank.level > active) {
      active = rank.level;
    }
  }
  return active;
}

/**
 * How many distinct armor slots have at least one piece granting `skillId`.
 * Used to judge whether a Gogma roll (+1 weapon piece) can reach set/group thresholds.
 */
export function armorSlotsCoveringSkill(
  catalog: EquipmentCatalog,
  skillId: number,
): number {
  let n = 0;
  for (const slot of ARMOR_SLOTS) {
    const has = [...catalog.armor.values()].some(
      (a) =>
        a.kind === slot && a.skills.some((g) => g.skillId === skillId),
    );
    if (has) n += 1;
  }
  return n;
}

export function preferenceWeightFor(
  skill: SkillDef,
  preferences: GogmaPreferenceMap | undefined,
): number {
  if (!preferences) return 1;
  return preferences[skill.name] ?? 1;
}

/**
 * Score a Gogma set/group candidate for ideal ranking.
 * Meta preference (curated, NO VERIFICADO) dominates; activability is required
 * so we do not pick rolls that armor cannot complete with weapon as +1 piece.
 */
export function scoreGogmaSkillActivability(
  catalog: EquipmentCatalog,
  skill: SkillDef,
  targets: readonly SkillTarget[],
  preferences?: GogmaPreferenceMap,
): number {
  const armorSlots = armorSlotsCoveringSkill(catalog, skill.id);
  const maxPieces = Math.min(armorSlots + 1, ARMOR_SLOTS.length + 1);
  const reachableLevel = resolveSetGroupLevel(skill, maxPieces);
  const t = targets.find((x) => x.skillId === skill.id);
  const targetBonus = t ? maxSkillLevel(skill) * t.weight : 0;
  const meta = preferenceWeightFor(skill, preferences);

  if (reachableLevel <= 0) {
    // Keep tiny score so unlisted orphans sort last.
    return meta * 0.01;
  }

  // Meta tier first (Gore/Gogmapocalypse ≫ random Fulgur-by-id), then activation depth.
  return meta * 1000 + reachableLevel * 100 + armorSlots * 10 + targetBonus;
}

function pickBestByScore(
  skills: readonly SkillDef[],
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  preferences?: GogmaPreferenceMap,
): SkillDef | null {
  if (skills.length === 0) return null;
  let best = skills[0]!;
  let bestScore = scoreGogmaSkillActivability(
    catalog,
    best,
    targets,
    preferences,
  );
  for (let i = 1; i < skills.length; i++) {
    const s = skills[i]!;
    const sc = scoreGogmaSkillActivability(catalog, s, targets, preferences);
    if (sc > bestScore || (sc === bestScore && s.id < best.id)) {
      best = s;
      bestScore = sc;
    }
  }
  return best;
}

/**
 * Best set+group pair for ideal mode: meta preference × activability.
 */
export function pickBestGogmaPair(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  excludeNameSubstrings: readonly string[] = [],
  preferences?: GogmaPreferenceMap,
): GogmaPair | null {
  const { sets, groups } = listGogmaSkillPool(catalog, excludeNameSubstrings);
  const bestSet = pickBestByScore(sets, catalog, targets, preferences);
  const bestGroup = pickBestByScore(groups, catalog, targets, preferences);
  if (!bestSet || !bestGroup) return null;
  return { setSkillId: bestSet.id, groupSkillId: bestGroup.id };
}

/**
 * Top Gogma pairs to try in the ideal beam (set × group by meta+activability).
 */
export function pickTopGogmaPairs(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  excludeNameSubstrings: readonly string[] = [],
  topSets = 3,
  topGroups = 2,
  preferences?: GogmaPreferenceMap,
): GogmaPair[] {
  const { sets, groups } = listGogmaSkillPool(catalog, excludeNameSubstrings);
  const rankedSets = [...sets]
    .map((s) => ({
      s,
      score: scoreGogmaSkillActivability(catalog, s, targets, preferences),
    }))
    .sort((a, b) => b.score - a.score || a.s.id - b.s.id)
    .slice(0, topSets)
    .map((x) => x.s);
  const rankedGroups = [...groups]
    .map((s) => ({
      s,
      score: scoreGogmaSkillActivability(catalog, s, targets, preferences),
    }))
    .sort((a, b) => b.score - a.score || a.s.id - b.s.id)
    .slice(0, topGroups)
    .map((x) => x.s);

  const pairs: GogmaPair[] = [];
  for (const set of rankedSets) {
    for (const group of rankedGroups) {
      pairs.push({ setSkillId: set.id, groupSkillId: group.id });
    }
  }
  return pairs;
}

/** Heuristic contribution used when ranking Artian weapons into the beam. */
export function estimateGogmaPairScore(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  excludeNameSubstrings: readonly string[] = [],
  preferences?: GogmaPreferenceMap,
): number {
  const pair = pickBestGogmaPair(
    catalog,
    targets,
    excludeNameSubstrings,
    preferences,
  );
  if (!pair) return 0;
  let s = 0;
  if (pair.setSkillId !== undefined) {
    const set = catalog.skills.get(pair.setSkillId);
    if (set) {
      s += scoreGogmaSkillActivability(catalog, set, targets, preferences);
    }
  }
  if (pair.groupSkillId !== undefined) {
    const group = catalog.skills.get(pair.groupSkillId);
    if (group) {
      s += scoreGogmaSkillActivability(catalog, group, targets, preferences);
    }
  }
  return s * 0.01 + 0.5;
}

/** Soft objective bonus once a Gogma set/group is actually activated on a build. */
export function gogmaActivationScoreBonus(
  catalog: EquipmentCatalog,
  gogma: GogmaPair,
  skills: readonly { skillId: number; level: number }[],
  preferences?: GogmaPreferenceMap,
): number {
  let bonus = 0;
  for (const key of ["setSkillId", "groupSkillId"] as const) {
    const id = gogma[key];
    if (id === undefined) continue;
    const def = catalog.skills.get(id);
    const level = skills.find((s) => s.skillId === id)?.level ?? 0;
    if (!def || level <= 0) continue;
    const meta = preferenceWeightFor(def, preferences);
    bonus += level * (meta * 0.15);
  }
  return bonus;
}

/**
 * Tiny per-piece nudge so set/group carriers stay in the beam.
 * Real set value is `gogmaThresholdBonus` on full armor layouts (avoid mono-set).
 */
export function gogmaArmorPieceBonus(
  pieceSkills: readonly { skillId: number }[],
  gogma: GogmaPair | undefined,
): number {
  if (!gogma) return 0;
  let bonus = 0;
  for (const g of pieceSkills) {
    if (
      gogma.setSkillId !== undefined &&
      g.skillId === gogma.setSkillId
    ) {
      bonus += 0.35;
    }
    if (
      gogma.groupSkillId !== undefined &&
      g.skillId === gogma.groupSkillId
    ) {
      bonus += 0.25;
    }
  }
  return bonus;
}

/**
 * Score set/group activation from piece counts (weapon already counted as +1).
 * Rewards unlocking ranks; penalizes stacking past the highest threshold.
 */
export function gogmaThresholdBonus(
  catalog: EquipmentCatalog,
  gogma: GogmaPair | undefined,
  armorSetPieces: number,
  armorGroupPieces: number,
): number {
  if (!gogma) return 0;
  // Weapon contributes +1 only for halves that are actually pinned/rolled.
  let bonus = 0;
  if (gogma.setSkillId !== undefined) {
    bonus += thresholdUnlockScore(
      catalog.skills.get(gogma.setSkillId),
      armorSetPieces + 1,
    );
  }
  if (gogma.groupSkillId !== undefined) {
    bonus += thresholdUnlockScore(
      catalog.skills.get(gogma.groupSkillId),
      armorGroupPieces + 1,
    );
  }
  return bonus;
}

function thresholdUnlockScore(
  def: SkillDef | undefined,
  pieces: number,
): number {
  if (!def) return 0;
  const needs = def.ranks
    .map((r) => r.setPiecesRequired ?? 0)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  if (needs.length === 0) return 0;

  let bonus = 0;
  let unlocked = 0;
  for (const rank of def.ranks) {
    const need = rank.setPiecesRequired ?? 0;
    if (need > 0 && pieces >= need) {
      bonus += 5 + rank.level * 3;
      unlocked = Math.max(unlocked, need);
    }
  }
  const maxNeed = needs[needs.length - 1] ?? 0;
  // Progress nudge if one armor piece away from next rank.
  const next = needs.find((n) => n > pieces);
  if (next !== undefined && next - pieces === 1) bonus += 1.25;
  // Discourage filling every slot with the same set past activation.
  if (maxNeed > 0 && pieces > maxNeed) {
    bonus -= (pieces - maxNeed) * 2.5;
  } else if (unlocked > 0 && pieces > unlocked && next === undefined) {
    // Already at max rank — soft penalty for extras.
    bonus -= (pieces - unlocked) * 1.5;
  }
  return bonus;
}
