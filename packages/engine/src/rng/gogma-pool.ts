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

export type GogmaPair = {
  setSkillId: number;
  groupSkillId: number;
};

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

/**
 * Score a Gogma set/group candidate by activability with weapon counting as +1 piece.
 * Prefer skills that reach higher ranks when armor pieces fill remaining thresholds.
 */
export function scoreGogmaSkillActivability(
  catalog: EquipmentCatalog,
  skill: SkillDef,
  targets: readonly SkillTarget[],
): number {
  const armorSlots = armorSlotsCoveringSkill(catalog, skill.id);
  // Weapon + up to one piece per slot that offers the skill.
  const maxPieces = Math.min(armorSlots + 1, ARMOR_SLOTS.length + 1);
  const reachableLevel = resolveSetGroupLevel(skill, maxPieces);
  const t = targets.find((x) => x.skillId === skill.id);
  const targetBonus = t ? maxSkillLevel(skill) * t.weight : 0;
  // Activability dominates so we pick rolls we can actually complete with armor.
  return reachableLevel * 100 + armorSlots * 10 + targetBonus;
}

function pickBestByActivability(
  skills: readonly SkillDef[],
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
): SkillDef | null {
  if (skills.length === 0) return null;
  let best = skills[0]!;
  let bestScore = scoreGogmaSkillActivability(catalog, best, targets);
  for (let i = 1; i < skills.length; i++) {
    const s = skills[i]!;
    const sc = scoreGogmaSkillActivability(catalog, s, targets);
    if (sc > bestScore || (sc === bestScore && s.id < best.id)) {
      best = s;
      bestScore = sc;
    }
  }
  return best;
}

/**
 * Best set+group pair for ideal mode: prefer rolls that armor pieces can complete
 * when the Gogma weapon counts as one piece toward each.
 */
export function pickBestGogmaPair(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  excludeNameSubstrings: readonly string[] = [],
): GogmaPair | null {
  const { sets, groups } = listGogmaSkillPool(catalog, excludeNameSubstrings);
  const bestSet = pickBestByActivability(sets, catalog, targets);
  const bestGroup = pickBestByActivability(groups, catalog, targets);
  if (!bestSet || !bestGroup) return null;
  return { setSkillId: bestSet.id, groupSkillId: bestGroup.id };
}

/**
 * Top Gogma pairs to try in the ideal beam (set × group by activability).
 */
export function pickTopGogmaPairs(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  excludeNameSubstrings: readonly string[] = [],
  topSets = 3,
  topGroups = 2,
): GogmaPair[] {
  const { sets, groups } = listGogmaSkillPool(catalog, excludeNameSubstrings);
  const rankedSets = [...sets]
    .map((s) => ({
      s,
      score: scoreGogmaSkillActivability(catalog, s, targets),
    }))
    .sort((a, b) => b.score - a.score || a.s.id - b.s.id)
    .slice(0, topSets)
    .map((x) => x.s);
  const rankedGroups = [...groups]
    .map((s) => ({
      s,
      score: scoreGogmaSkillActivability(catalog, s, targets),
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
): number {
  const pair = pickBestGogmaPair(catalog, targets, excludeNameSubstrings);
  if (!pair) return 0;
  const set = catalog.skills.get(pair.setSkillId);
  const group = catalog.skills.get(pair.groupSkillId);
  let s = 0;
  if (set) s += scoreGogmaSkillActivability(catalog, set, targets);
  if (group) s += scoreGogmaSkillActivability(catalog, group, targets);
  // Soft bias so final-form Artian (3-3-3) enters the weapon beam.
  return s * 0.01 + 0.5;
}

/** Extra armor-piece score when the piece advances a chosen Gogma set/group. */
export function gogmaArmorPieceBonus(
  pieceSkills: readonly { skillId: number }[],
  gogma: GogmaPair | undefined,
): number {
  if (!gogma) return 0;
  let bonus = 0;
  for (const g of pieceSkills) {
    if (g.skillId === gogma.setSkillId) bonus += 3;
    if (g.skillId === gogma.groupSkillId) bonus += 2;
  }
  return bonus;
}
