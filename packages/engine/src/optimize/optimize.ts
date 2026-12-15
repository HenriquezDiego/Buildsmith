import { maxSkillLevel, type EquipmentCatalog } from "../catalog/types.js";
import type {
  ArmorSlot,
  BuildLoadout,
  RandomPins,
} from "../domain/types.js";
import { ARMOR_SLOTS } from "../domain/types.js";
import { estimateBuildDifficulty } from "../rng/difficulty.js";
import {
  estimateGogmaPairScore,
  gogmaActivationScoreBonus,
  gogmaArmorPieceBonus,
  gogmaThresholdBonus,
  pickTopGogmaPairs,
  type GogmaPair,
} from "../rng/gogma-pool.js";
import {
  applyTranscendence,
  type TranscendenceSlotRule,
} from "../rng/transcendence.js";
import { aggregateSkills } from "../skills/aggregate.js";
import { validateBuild } from "../validation/build.js";
import {
  applyGrantsToLevels,
  baseSkillLevels,
  marginalTargetValue,
  packDecorationsForBuild,
  type OpenDecoSlot,
} from "./decorations.js";
import { marginalSkillScore, scoreSkillLevels, scoreSkills } from "./score.js";
import type {
  MarginalGain,
  OptimizeRequest,
  OptimizeResult,
  ScoredBuild,
  SkillTarget,
} from "./types.js";

/** Final-form Artian / Gogma weapons in mhdb (Calamitous Angel, etc.). */
const ARTIAN_FINAL_RARITY = 8;

/** Innate skill levels already secured (pinned charm, weapon skills, prior pieces). */
function cloneSkillLevels(
  seed?: ReadonlyMap<number, number>,
): Map<number, number> {
  return seed ? new Map(seed) : new Map();
}

function addGrantLevels(
  levels: Map<number, number>,
  grants: readonly { skillId: number; level: number }[],
  catalog: EquipmentCatalog,
): void {
  for (const g of grants) {
    const def = catalog.skills.get(g.skillId);
    if (def?.kind === "set" || def?.kind === "group") continue;
    levels.set(g.skillId, (levels.get(g.skillId) ?? 0) + g.level);
  }
}

/** Baseline levels before armor search: pinned charm + fixed weapon skills. */
function armorSearchBaseline(
  catalog: EquipmentCatalog,
  pins: RandomPins | undefined,
  weaponId: number | undefined,
): Map<number, number> {
  const levels = new Map<number, number>();
  if (pins?.charm) {
    addGrantLevels(levels, pins.charm.skills, catalog);
  }
  if (weaponId !== undefined) {
    const weapon = catalog.weapons.get(weaponId);
    if (weapon) addGrantLevels(levels, weapon.skills, catalog);
  }
  return levels;
}

/**
 * Untargeted set/group baggage must not erase a clearly better flex piece
 * (e.g. Arkvulcan γ WEX3 + Hunger/Lord's Soul vs Analytic E.Y.E. WEX2 clean).
 * Cap negative set/group score to this fraction of flex skill value.
 */
const SET_BAGGAGE_VS_FLEX_CAP = 0.25;

/** Community set/group prefs + Festival-style excludes from the RNG profile. */
type SetGroupMeta = {
  preferences: Readonly<Record<string, number>>;
  excludeNameSubstrings: readonly string[];
};

function emptySetGroupMeta(): SetGroupMeta {
  return { preferences: {}, excludeNameSubstrings: [] };
}

function setGroupMetaFromRequest(request: OptimizeRequest): SetGroupMeta {
  return {
    preferences: request.gogmaRng?.skillPreferences ?? {},
    excludeNameSubstrings: request.gogmaRng?.excludeNameSubstrings ?? [],
  };
}

function isExcludedSetGroupName(
  name: string,
  excludeNameSubstrings: readonly string[],
): boolean {
  const n = name.toLowerCase();
  return excludeNameSubstrings.some((x) => n.includes(x.toLowerCase()));
}

function pieceTargetScore(
  grants: readonly { skillId: number; level: number }[],
  targets: readonly SkillTarget[],
  catalog: EquipmentCatalog,
  gogma?: GogmaPair,
  currentLevels?: ReadonlyMap<number, number>,
  meta: SetGroupMeta = emptySetGroupMeta(),
): number {
  let flexScore = 0;
  for (const g of grants) {
    const def = catalog.skills.get(g.skillId);
    // Set/group: valued via carrier nudge / baggage / layout unlock — not innate levels.
    if (def?.kind === "set" || def?.kind === "group") continue;
    const t = targets.find((x) => x.skillId === g.skillId);
    if (t) {
      const cur = currentLevels?.get(g.skillId) ?? 0;
      const cap = def ? maxSkillLevel(def) : g.level;
      // Never value levels past the skill's max rank, and never past usefulLevel.
      const stop =
        t.usefulLevel !== undefined && t.usefulLevel > 0
          ? Math.min(cap, t.usefulLevel)
          : cap;
      const room = Math.max(0, stop - cur);
      flexScore += marginalSkillScore(
        cur,
        Math.min(g.level, room),
        t.weight,
        t.usefulLevel,
      );
    }
  }
  let setScore = setGroupPieceScore(grants, catalog, targets, gogma, meta);
  if (setScore < 0 && flexScore > 0) {
    setScore = Math.max(setScore, -flexScore * SET_BAGGAGE_VS_FLEX_CAP);
  }
  return flexScore + setScore;
}

/**
 * Soft cost per armor piece on an incomplete non-Gogma set/group.
 * High enough that juicy slots alone cannot justify Festival Spirit orphans.
 */
const ORPHAN_SET_PENALTY = 2.75;

/**
 * Per-piece opportunity cost for carrying a set/group that is not targeted and
 * not the active Gogma pair. Scales with threshold so 3-piece junk groups hurt more.
 */
function untargetedSetGroupBaggage(
  need: number,
): number {
  return Math.max(2.0, need * 0.9);
}

/**
 * Score set/group on a single piece:
 * - Gogma / targeted carriers: small positive so they stay in the beam
 * - Community-preferred (Lord's Soul, Arkveld's Hunger…): seed value, not baggage
 * - Excluded junk (Festival…): baggage so clean flex pieces still win
 */
function setGroupPieceScore(
  grants: readonly { skillId: number }[],
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  gogma?: GogmaPair,
  meta: SetGroupMeta = emptySetGroupMeta(),
): number {
  let s = 0;
  for (const g of grants) {
    const def = catalog.skills.get(g.skillId);
    if (def?.kind !== "set" && def?.kind !== "group") continue;
    const isGogma =
      gogma !== undefined &&
      ((gogma.setSkillId !== undefined && g.skillId === gogma.setSkillId) ||
        (gogma.groupSkillId !== undefined &&
          g.skillId === gogma.groupSkillId));
    if (isGogma) continue; // gogmaArmorPieceBonus handles pin carriers
    const target = targets.find((t) => t.skillId === g.skillId);
    const need = firstRankNeed(def);
    if (target && target.weight > 0) {
      // Wanted group/set: keep carriers available; unlock scored at layout.
      s += Math.min(1.2, target.weight * 0.25);
      continue;
    }
    const pref = meta.preferences[def.name];
    if (pref !== undefined && pref > 0) {
      // Soft seed so preferred carriers stay in the beam — not a veto over
      // the piece's own skills and gem slots. Full unlock is scored later.
      s += Math.min(1.2, pref * 0.1);
      continue;
    }
    if (isExcludedSetGroupName(def.name, meta.excludeNameSubstrings)) {
      s -= untargetedSetGroupBaggage(need);
      continue;
    }
    // Unknown set/group: light baggage only.
    s -= untargetedSetGroupBaggage(need) * 0.35;
  }
  return s;
}

function isPinnedGogmaSkill(skillId: number, gogma?: GogmaPair): boolean {
  if (!gogma) return false;
  return (
    (gogma.setSkillId !== undefined && skillId === gogma.setSkillId) ||
    (gogma.groupSkillId !== undefined && skillId === gogma.groupSkillId)
  );
}

/**
 * Penalize incomplete set/group skills that are not the active Gogma pair.
 * Weapon does not count toward normal armor set/group thresholds.
 * Completed but untargeted set/group still gets 0 (no reward for Carving Master).
 */
function orphanSetGroupPenalty(
  armor: Partial<Record<ArmorSlot, number>>,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  gogma?: GogmaPair,
  meta: SetGroupMeta = emptySetGroupMeta(),
): number {
  const counts = new Map<number, number>();
  for (const slot of ARMOR_SLOTS) {
    const id = armor[slot];
    if (id === undefined) continue;
    const piece = catalog.armor.get(id);
    if (!piece) continue;
    for (const g of piece.skills) {
      const def = catalog.skills.get(g.skillId);
      if (def?.kind !== "set" && def?.kind !== "group") continue;
      if (isPinnedGogmaSkill(g.skillId, gogma)) continue;
      counts.set(g.skillId, (counts.get(g.skillId) ?? 0) + 1);
    }
  }

  let penalty = 0;
  for (const [skillId, count] of counts) {
    const def = catalog.skills.get(skillId);
    if (!def) continue;
    const need = firstRankNeed(def);
    const wanted = targets.some((t) => t.skillId === skillId && t.weight > 0);
    const pref = meta.preferences[def.name] ?? 0;
    const excluded = isExcludedSetGroupName(
      def.name,
      meta.excludeNameSubstrings,
    );
    if (need <= 0) continue;
    if (count < need) {
      if (wanted || pref > 0) {
        // Building toward a wanted/meta set — no cost for a single seed piece.
        if (count >= 2) penalty += count * ORPHAN_SET_PENALTY * 0.15;
      } else if (excluded) {
        penalty += count * ORPHAN_SET_PENALTY;
      } else if (count === 1) {
        // Lone unknown tag: ignore (skills/slots decide the piece).
      } else {
        penalty += count * ORPHAN_SET_PENALTY;
      }
    } else if (!wanted && pref <= 0) {
      // Completed junk group (e.g. Festival Spirit): no scoreSkills reward, but
      // still spent armor pieces that could have carried a useful group.
      penalty += need * (ORPHAN_SET_PENALTY * 0.35);
    }
  }
  return penalty;
}

/** Layout bonus when a targeted or community-preferred set/group unlocks. */
function targetedSetGroupUnlockBonus(
  armor: Partial<Record<ArmorSlot, number>>,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  gogma?: GogmaPair,
  meta: SetGroupMeta = emptySetGroupMeta(),
): number {
  const counts = new Map<number, number>();
  for (const slot of ARMOR_SLOTS) {
    const id = armor[slot];
    if (id === undefined) continue;
    const piece = catalog.armor.get(id);
    if (!piece) continue;
    for (const g of piece.skills) {
      const def = catalog.skills.get(g.skillId);
      if (def?.kind !== "set" && def?.kind !== "group") continue;
      if (isPinnedGogmaSkill(g.skillId, gogma)) continue;
      counts.set(g.skillId, (counts.get(g.skillId) ?? 0) + 1);
    }
  }

  let bonus = 0;
  for (const t of targets) {
    if (t.weight <= 0) continue;
    if (isPinnedGogmaSkill(t.skillId, gogma)) continue;
    const def = catalog.skills.get(t.skillId);
    if (def?.kind !== "set" && def?.kind !== "group") continue;
    const pieces = counts.get(t.skillId) ?? 0;
    const need = firstRankNeed(def);
    if (need > 0 && pieces >= need) {
      bonus += scoreSkillLevels(
        1,
        t.weight,
        t.usefulLevel,
      );
    }
  }
  // Preferred groups (Lord's Soul, etc.) even when not in skill-weight targets.
  for (const [skillId, pieces] of counts) {
    if (targets.some((t) => t.skillId === skillId && t.weight > 0)) continue;
    if (isPinnedGogmaSkill(skillId, gogma)) continue;
    const def = catalog.skills.get(skillId);
    if (!def || (def.kind !== "set" && def.kind !== "group")) continue;
    const pref = meta.preferences[def.name] ?? 0;
    if (pref <= 0) continue;
    const need = firstRankNeed(def);
    if (need > 0 && pieces >= need) {
      bonus += Math.min(6, pref * 0.4);
    }
  }
  return bonus;
}

/** Estimate deco value of a piece's slots without overcapping within the piece. */
function estimateSlotTargetValue(
  slots: readonly number[],
  kind: "weapon" | "armor",
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  seedLevels?: ReadonlyMap<number, number>,
): number {
  const levels = cloneSkillLevels(seedLevels);
  let total = 0;
  for (const size of [...slots].sort((a, b) => b - a)) {
    let best = 0;
    let bestId: number | null = null;
    for (const deco of catalog.decorations.values()) {
      if (deco.kind !== kind || deco.slot > size) continue;
      const v = marginalTargetValue(deco.skills, levels, targets, catalog);
      if (v > best) {
        best = v;
        bestId = deco.id;
      }
    }
    if (bestId === null || best <= 0) continue;
    const deco = catalog.decorations.get(bestId);
    if (!deco) continue;
    total += best;
    applyGrantsToLevels(levels, deco.skills, catalog);
  }
  return total;
}

function fillBuildDecorations(
  base: {
    weaponId: number;
    armor: Partial<Record<ArmorSlot, number>>;
    charmId?: number;
    pins?: RandomPins;
  },
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  options?: {
    reserveComfortSlots?: number;
    fillLeftoverWithComfort?: boolean;
  },
): BuildLoadout {
  const grants: { skillId: number; level: number }[] = [];
  const open: OpenDecoSlot[] = [];

  const weapon = catalog.weapons.get(base.weaponId);
  if (weapon) {
    grants.push(...weapon.skills);
    for (const size of weapon.slots) {
      open.push({ owner: "weapon", size, kind: "weapon" });
    }
  }

  for (const slot of ARMOR_SLOTS) {
    const pieceId = base.armor[slot];
    if (pieceId === undefined) continue;
    const piece = catalog.armor.get(pieceId);
    if (!piece) continue;
    for (const g of piece.skills) {
      const def = catalog.skills.get(g.skillId);
      // Set/group piece counts are not decoration levels — skip here.
      if (def?.kind === "set" || def?.kind === "group") continue;
      grants.push(g);
    }
    for (const size of piece.slots) {
      open.push({ owner: slot, size, kind: "armor" });
    }
  }

  if (base.pins?.charm) {
    grants.push(...base.pins.charm.skills);
    for (const hole of base.pins.charm.slots) {
      if (hole.size <= 0) continue;
      open.push({ owner: "charm", size: hole.size, kind: hole.kind });
    }
  } else if (base.charmId !== undefined) {
    const charm = catalog.charms.get(base.charmId);
    if (charm && !charm.random) {
      grants.push(...charm.skills);
      for (const size of charm.slots) {
        // Craftable charms are armor decoration slots.
        open.push({ owner: "charm", size, kind: "armor" });
      }
    }
  }

  // Gogma set/group are piece-count skills; they don't consume decoration caps.
  const levels = baseSkillLevels(grants, catalog);
  const packed = packDecorationsForBuild(open, levels, catalog, targets, {
    reserveComfortSlots: options?.reserveComfortSlots ?? 0,
    ...(options?.fillLeftoverWithComfort
      ? { fillLeftoverWithComfort: true }
      : {}),
  });

  const build: BuildLoadout = {
    weaponId: base.weaponId,
    armor: base.armor,
    weaponDecorationIds: packed.weaponDecorationIds,
    armorDecorationIds: packed.armorDecorationIds,
  };
  if (packed.charmDecorationIds.length > 0) {
    build.charmDecorationIds = packed.charmDecorationIds;
  }
  if (packed.comfortDecorationIds.length > 0) {
    build.comfortDecorationIds = packed.comfortDecorationIds;
  }
  if (base.charmId !== undefined) build.charmId = base.charmId;
  if (base.pins) build.pins = base.pins;
  return build;
}

function evaluate(
  build: BuildLoadout,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  gogma?: GogmaPair,
  meta: SetGroupMeta = emptySetGroupMeta(),
): ScoredBuild | null {
  const validation = validateBuild(build, catalog);
  if (!validation.ok) return null;
  const skills = aggregateSkills(build, catalog);
  // Skills drive the score; junk incomplete sets cost; preferred unlocks reward.
  const score =
    scoreSkills(skills, targets) -
    orphanSetGroupPenalty(build.armor, catalog, targets, gogma, meta) +
    targetedSetGroupUnlockBonus(
      build.armor,
      catalog,
      targets,
      gogma,
      meta,
    );
  return { build, skills, score };
}

/** Drop set/group skill IDs from piece scoring so every slot does not go mono-set. */
function flexTargets(
  targets: readonly SkillTarget[],
  gogma?: GogmaPair,
): SkillTarget[] {
  if (!gogma) return [...targets];
  return targets.filter((t) => {
    if (gogma.setSkillId !== undefined && t.skillId === gogma.setSkillId) {
      return false;
    }
    if (
      gogma.groupSkillId !== undefined &&
      t.skillId === gogma.groupSkillId
    ) {
      return false;
    }
    return true;
  });
}

function pieceCarriesSkill(
  skills: readonly { skillId: number }[],
  skillId: number,
): boolean {
  return skills.some((g) => g.skillId === skillId);
}

/**
 * Rank armor per slot by skills + slots + set/group value (wanted vs baggage),
 * keeping pinned Gogma carriers in the beam for thresholds.
 */
function topArmorBySlot(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  beam: number,
  gogma?: GogmaPair,
  baseline?: ReadonlyMap<number, number>,
  meta: SetGroupMeta = emptySetGroupMeta(),
): Record<ArmorSlot, number[]> {
  const flex = flexTargets(targets, gogma);
  const out = {} as Record<ArmorSlot, number[]>;
  for (const slot of ARMOR_SLOTS) {
    const scored = [...catalog.armor.values()]
      .filter((a) => a.kind === slot)
      .map((a) => ({
        id: a.id,
        skills: a.skills,
        score:
          pieceTargetScore(a.skills, flex, catalog, gogma, baseline, meta) +
          gogmaArmorPieceBonus(a.skills, gogma) +
          estimateSlotTargetValue(a.slots, "armor", catalog, flex, baseline),
      }))
      .sort((a, b) => b.score - a.score);

    const picked: number[] = [];
    const pushUnique = (id: number) => {
      if (!picked.includes(id)) picked.push(id);
    };

    // Best flex pieces first (skills/slots that actually score the build).
    for (const row of scored) {
      if (picked.length >= Math.max(2, beam - 1)) break;
      pushUnique(row.id);
    }
    // Ensure pinned set/group carriers remain available for threshold mixing.
    if (gogma?.setSkillId !== undefined) {
      const setCarrier = scored.find((r) =>
        pieceCarriesSkill(r.skills, gogma.setSkillId!),
      );
      if (setCarrier) pushUnique(setCarrier.id);
    }
    if (gogma?.groupSkillId !== undefined) {
      const groupCarrier = scored.find((r) =>
        pieceCarriesSkill(r.skills, gogma.groupSkillId!),
      );
      if (groupCarrier) pushUnique(groupCarrier.id);
    }
    for (const row of scored) {
      if (picked.length >= beam + 1) break;
      pushUnique(row.id);
    }
    out[slot] = picked.slice(0, Math.max(beam, picked.length));
  }
  return out;
}

function countGogmaArmorPieces(
  armor: Partial<Record<ArmorSlot, number>>,
  catalog: EquipmentCatalog,
  gogma: GogmaPair,
): { setPieces: number; groupPieces: number } {
  let setPieces = 0;
  let groupPieces = 0;
  for (const slot of ARMOR_SLOTS) {
    const id = armor[slot];
    if (id === undefined) continue;
    const piece = catalog.armor.get(id);
    if (!piece) continue;
    if (
      gogma.setSkillId !== undefined &&
      pieceCarriesSkill(piece.skills, gogma.setSkillId)
    ) {
      setPieces += 1;
    }
    if (
      gogma.groupSkillId !== undefined &&
      pieceCarriesSkill(piece.skills, gogma.groupSkillId)
    ) {
      groupPieces += 1;
    }
  }
  return { setPieces, groupPieces };
}

function firstRankNeed(def: { ranks: readonly { setPiecesRequired?: number | null }[] } | undefined): number {
  if (!def) return 0;
  const needs = def.ranks
    .map((r) => r.setPiecesRequired ?? 0)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  return needs[0] ?? 0;
}

function layoutUnlocksGogma(
  armor: Partial<Record<ArmorSlot, number>>,
  catalog: EquipmentCatalog,
  gogma: GogmaPair,
): { setOk: boolean; groupOk: boolean } {
  const { setPieces, groupPieces } = countGogmaArmorPieces(
    armor,
    catalog,
    gogma,
  );
  // Weapon +1 only for pinned halves; omitted half counts as already "ok".
  const setNeed =
    gogma.setSkillId !== undefined
      ? firstRankNeed(catalog.skills.get(gogma.setSkillId))
      : 0;
  const groupNeed =
    gogma.groupSkillId !== undefined
      ? firstRankNeed(catalog.skills.get(gogma.groupSkillId))
      : 0;
  return {
    setOk: setNeed <= 0 || setPieces + 1 >= setNeed,
    groupOk: groupNeed <= 0 || groupPieces + 1 >= groupNeed,
  };
}

function scoreArmorLayout(
  armor: Partial<Record<ArmorSlot, number>>,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  gogma?: GogmaPair,
  baseline?: ReadonlyMap<number, number>,
  meta: SetGroupMeta = emptySetGroupMeta(),
): number {
  const flex = flexTargets(targets, gogma);
  const levels = cloneSkillLevels(baseline);
  let score = 0;
  for (const slot of ARMOR_SLOTS) {
    const id = armor[slot];
    if (id === undefined) continue;
    const piece = catalog.armor.get(id);
    if (!piece) continue;
    // Marginal value vs levels already secured (charm / weapon / earlier pieces).
    score += pieceTargetScore(
      piece.skills,
      flex,
      catalog,
      gogma,
      levels,
      meta,
    );
    addGrantLevels(levels, piece.skills, catalog);
    score += estimateSlotTargetValue(
      piece.slots,
      "armor",
      catalog,
      flex,
      levels,
    );
  }
  score -= orphanSetGroupPenalty(armor, catalog, targets, gogma, meta);
  score += targetedSetGroupUnlockBonus(
    armor,
    catalog,
    targets,
    gogma,
    meta,
  );
  if (gogma) {
    const { setPieces, groupPieces } = countGogmaArmorPieces(
      armor,
      catalog,
      gogma,
    );
    score += gogmaThresholdBonus(catalog, gogma, setPieces, groupPieces);
    // Hard preference: both pinned set and group must unlock.
    const unlock = layoutUnlocksGogma(armor, catalog, gogma);
    if (unlock.setOk && unlock.groupOk) score += 40;
    else if (unlock.setOk || unlock.groupOk) score += 8;
  }
  return score;
}

function cartesianArmor(
  bySlot: Record<ArmorSlot, number[]>,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  gogma: GogmaPair | undefined,
  keep: number,
  baseline?: ReadonlyMap<number, number>,
  meta: SetGroupMeta = emptySetGroupMeta(),
): Array<Partial<Record<ArmorSlot, number>>> {
  let combos: Array<Partial<Record<ArmorSlot, number>>> = [{}];
  for (const slot of ARMOR_SLOTS) {
    const ids = bySlot[slot] ?? [];
    const next: Array<Partial<Record<ArmorSlot, number>>> = [];
    for (const prev of combos) {
      if (ids.length === 0) {
        next.push({ ...prev });
        continue;
      }
      for (const id of ids) {
        next.push({ ...prev, [slot]: id });
      }
    }
    combos = next;
  }

  const scored = combos
    .map((armor) => ({
      armor,
      score: scoreArmorLayout(
        armor,
        catalog,
        targets,
        gogma,
        baseline,
        meta,
      ),
      unlock: gogma
        ? layoutUnlocksGogma(armor, catalog, gogma)
        : { setOk: true, groupOk: true },
    }))
    .sort((a, b) => b.score - a.score);

  // Prefer complete set+group unlocks; fall back if the beam cannot reach both.
  const complete = scored.filter((r) => r.unlock.setOk && r.unlock.groupOk);
  const pool = complete.length > 0 ? complete : scored;
  return pool.slice(0, keep).map((r) => r.armor);
}

function candidateWeapons(
  catalog: EquipmentCatalog,
  request: OptimizeRequest,
): number[] {
  if (request.weaponId !== undefined) return [request.weaponId];
  const exclude =
    request.gogmaRng?.excludeNameSubstrings ?? ([] as readonly string[]);
  const prefs = request.gogmaRng?.skillPreferences;
  const gogmaBoost =
    request.mode === "ideal"
      ? estimateGogmaPairScore(catalog, request.targets, exclude, prefs)
      : 0;

  const kindWeapons = [...catalog.weapons.values()].filter(
    (w) => w.kind === request.weaponKind,
  );
  const hasGogmaFinal = kindWeapons.some(
    (w) => w.isGogma === true && (w.rarity ?? 0) >= ARTIAN_FINAL_RARITY,
  );
  // Pinned Gogma set/group skills only exist on Gogma Artian weapons.
  const gogmaPinned = request.pins?.gogma !== undefined;
  const requireGogma =
    gogmaPinned || (request.mode === "ideal" && hasGogmaFinal);

  return kindWeapons
    .filter((w) => {
      if (requireGogma) {
        if (w.isGogma !== true) return false;
        if ((w.rarity ?? 0) < ARTIAN_FINAL_RARITY) return false;
        if (request.gogmaFocus && w.gogmaFocus !== request.gogmaFocus) {
          return false;
        }
        return true;
      }
      if (!w.isArtian) return true;
      if (request.mode === "ideal") {
        // Prefer Gogma finals when present; otherwise keep final-form Artian R8.
        if ((w.rarity ?? 0) < ARTIAN_FINAL_RARITY) return false;
        return true;
      }
      return true;
    })
    .map((w) => {
      let score =
        pieceTargetScore(w.skills, request.targets, catalog) +
        w.slots.reduce((n, s) => n + s, 0) * 0.01;
      if (w.isGogma && request.mode === "ideal") {
        score += gogmaBoost;
      }
      return { id: w.id, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(3, request.beamPerSlot ?? 10))
    .map((w) => w.id);
}

/**
 * Gogma pairs to evaluate for a weapon.
 * Ideal Artian: top activatable pairs. Pinned: user pin only. Else: none.
 */
function gogmaCandidatesForWeapon(
  weaponId: number,
  catalog: EquipmentCatalog,
  request: OptimizeRequest,
): Array<GogmaPair | undefined> {
  if (request.mode === "pinned") {
    return [request.pins?.gogma];
  }

  if (request.pins?.gogma) {
    return [request.pins.gogma];
  }

  const weapon = catalog.weapons.get(weaponId);
  if (request.mode !== "ideal" || !weapon?.isGogma) {
    return [undefined];
  }

  const pairs = pickTopGogmaPairs(
    catalog,
    request.targets,
    request.gogmaRng?.excludeNameSubstrings ?? [],
    2,
    2,
    request.gogmaRng?.skillPreferences,
  );
  return pairs.length > 0 ? pairs : [undefined];
}

function candidateCharms(
  catalog: EquipmentCatalog,
  request: OptimizeRequest,
): Array<number | undefined> {
  // Ideal synthetic / pinned RNG talisman — skip craftable charm beam.
  if (request.pins?.charm) {
    return [undefined];
  }
  const fixed = [...catalog.charms.values()]
    .filter((c) => !c.random)
    .map((c) => ({
      id: c.id,
      score: pieceTargetScore(c.skills, request.targets, catalog),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((c) => c.id);
  // Skip the empty-charm candidate when a positive charm exists — fewer combos.
  return fixed.length > 0 ? fixed : [undefined];
}

/**
 * Skill-weighted optimizer (ADR 0006). Not expected-damage ranking.
 */
export function optimizeBuild(
  catalog: EquipmentCatalog,
  request: OptimizeRequest,
): OptimizeResult {
  if (request.targets.length === 0) {
    return { mode: request.mode, objective: "weighted-skills", builds: [] };
  }

  const transcendenceRule: TranscendenceSlotRule | undefined =
    request.assumeTranscendence === true
      ? (request.transcendenceSlotRule ?? undefined)
      : undefined;
  const transcendence = applyTranscendence(
    catalog,
    request.assumeTranscendence ? (request.transcendenceEntries ?? []) : [],
    transcendenceRule,
  );
  const workingCatalog = transcendence.catalog;

  const beam = request.beamPerSlot ?? 10;
  const topN = request.topN ?? 5;
  const setMeta = setGroupMetaFromRequest(request);
  const weapons = candidateWeapons(workingCatalog, request);
  const charms = candidateCharms(workingCatalog, request);

  const scored: ScoredBuild[] = [];

  for (const weaponId of weapons) {
    const baseline = armorSearchBaseline(
      workingCatalog,
      request.pins,
      weaponId,
    );
    const gogmaOptions = gogmaCandidatesForWeapon(
      weaponId,
      workingCatalog,
      request,
    );

    for (const gogma of gogmaOptions) {
      const armors = cartesianArmor(
        topArmorBySlot(
          workingCatalog,
          request.targets,
          beam,
          gogma,
          baseline,
          setMeta,
        ),
        workingCatalog,
        request.targets,
        gogma,
        // Keep a manageable mix of threshold-complete + high-flex layouts.
        Math.max(24, beam * 8),
        baseline,
        setMeta,
      );

      for (const armor of armors) {
        for (const charmId of charms) {
          const partial: {
            weaponId: number;
            armor: Partial<Record<ArmorSlot, number>>;
            charmId?: number;
            pins?: RandomPins;
          } = { weaponId, armor };
          if (charmId !== undefined) partial.charmId = charmId;

          const pins: RandomPins = {};
          if (request.pins?.charm) {
            pins.charm = request.pins.charm;
            delete partial.charmId;
          }
          if (gogma) {
            pins.gogma = gogma;
          }
          const weaponDef = workingCatalog.weapons.get(weaponId);
          const isGogma = weaponDef?.isGogma === true;
          if (request.pins?.reinforcements) {
            pins.reinforcements = request.pins.reinforcements;
          } else if (
            isGogma &&
            request.idealReinforcements &&
            request.idealReinforcements.length > 0
          ) {
            // Gogma reinforcement tiers (EX caps) — not base Artian R8.
            pins.reinforcements = request.idealReinforcements;
          }
          if (pins.charm || pins.gogma || pins.reinforcements) {
            partial.pins = pins;
          }

          const build = fillBuildDecorations(
            partial,
            workingCatalog,
            request.targets,
            {
              ...(request.reserveComfortSlots !== undefined
                ? { reserveComfortSlots: request.reserveComfortSlots }
                : {}),
              ...(request.fillLeftoverWithComfort
                ? { fillLeftoverWithComfort: true }
                : {}),
            },
          );
          const row = evaluate(
            build,
            workingCatalog,
            request.targets,
            gogma,
            setMeta,
          );
          if (row) {
            // Prefer activating the rolled/pinned Gogma set+group.
            if (gogma) {
              row.score += gogmaActivationScoreBonus(
                workingCatalog,
                gogma,
                row.skills,
                request.gogmaRng?.skillPreferences,
              );
              if (gogma.setSkillId !== undefined) {
                const setOn =
                  (row.skills.find((s) => s.skillId === gogma.setSkillId)
                    ?.level ?? 0) > 0;
                if (setOn) row.score += 12;
              }
              if (gogma.groupSkillId !== undefined) {
                const groupOn =
                  (row.skills.find((s) => s.skillId === gogma.groupSkillId)
                    ?.level ?? 0) > 0;
                if (groupOn) row.score += 12;
              }
            }

            const difficultyOpts: Parameters<typeof estimateBuildDifficulty>[2] =
              {
                assumeTranscendence: request.assumeTranscendence === true,
                transcendenceApplied: transcendence.applied,
              };
            if (request.gogmaRng) difficultyOpts.gogma = request.gogmaRng;
            if (request.charmRng) difficultyOpts.charm = request.charmRng;
            row.difficulty = estimateBuildDifficulty(
              build,
              workingCatalog,
              difficultyOpts,
            );
            scored.push(row);
          }
        }
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const builds = uniqueBuilds(scored).slice(0, topN);

  const result: OptimizeResult = {
    mode: request.mode,
    objective: "weighted-skills",
    builds,
  };

  if (request.mode === "pinned" && request.pins && builds[0]) {
    result.marginal = computeMarginal(
      workingCatalog,
      request,
      builds[0].score,
    );
  }

  return result;
}

function uniqueBuilds(rows: ScoredBuild[]): ScoredBuild[] {
  const seen = new Set<string>();
  const out: ScoredBuild[] = [];
  for (const row of rows) {
    const key = JSON.stringify(row.build);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
  }
  return out;
}

function marginalRequest(
  request: OptimizeRequest,
  pins: RandomPins | undefined,
): OptimizeRequest {
  const next: OptimizeRequest = {
    weaponKind: request.weaponKind,
    targets: request.targets,
    topN: 1,
    mode: pins ? "pinned" : "ideal",
  };
  if (request.weaponId !== undefined) next.weaponId = request.weaponId;
  if (request.beamPerSlot !== undefined) next.beamPerSlot = request.beamPerSlot;
  if (pins) next.pins = pins;
  if (request.assumeTranscendence !== undefined) {
    next.assumeTranscendence = request.assumeTranscendence;
  }
  if (request.transcendenceEntries) {
    next.transcendenceEntries = request.transcendenceEntries;
  }
  if (request.transcendenceSlotRule) {
    next.transcendenceSlotRule = request.transcendenceSlotRule;
  }
  if (request.gogmaRng) next.gogmaRng = request.gogmaRng;
  if (request.charmRng) next.charmRng = request.charmRng;
  if (request.idealReinforcements) {
    next.idealReinforcements = request.idealReinforcements;
  }
  if (request.gogmaFocus) next.gogmaFocus = request.gogmaFocus;
  return next;
}

function computeMarginal(
  catalog: EquipmentCatalog,
  request: OptimizeRequest,
  scoreWithPin: number,
): MarginalGain[] {
  const pins = request.pins;
  if (!pins) return [];
  const gains: MarginalGain[] = [];

  if (pins.charm) {
    const without: RandomPins = { ...pins };
    delete without.charm;
    const freed = optimizeBuild(
      catalog,
      marginalRequest(request, without.gogma ? without : undefined),
    );
    const best = freed.builds[0];
    if (best) {
      gains.push({
        pin: "charm",
        scoreWithPin,
        scoreWithoutPin: best.score,
        delta: best.score - scoreWithPin,
        bestWithoutPin: best,
      });
    }
  }

  if (pins.gogma) {
    const without: RandomPins = { ...pins };
    delete without.gogma;
    const freed = optimizeBuild(
      catalog,
      marginalRequest(request, without.charm ? without : undefined),
    );
    const best = freed.builds[0];
    if (best) {
      gains.push({
        pin: "gogma",
        scoreWithPin,
        scoreWithoutPin: best.score,
        delta: best.score - scoreWithPin,
        bestWithoutPin: best,
      });
    }
  }

  return gains.sort((a, b) => b.delta - a.delta);
}
