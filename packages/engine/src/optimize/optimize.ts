import type { EquipmentCatalog } from "../catalog/types.js";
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
import { scoreSkills } from "./score.js";
import type {
  MarginalGain,
  OptimizeRequest,
  OptimizeResult,
  ScoredBuild,
  SkillTarget,
} from "./types.js";

/** Final-form Artian / Gogma weapons in mhdb (Calamitous Angel, etc.). */
const ARTIAN_FINAL_RARITY = 8;

function pieceTargetScore(
  grants: readonly { skillId: number; level: number }[],
  targets: readonly SkillTarget[],
  catalog: EquipmentCatalog,
): number {
  let s = 0;
  for (const g of grants) {
    const t = targets.find((x) => x.skillId === g.skillId);
    if (t) s += g.level * t.weight;
    const def = catalog.skills.get(g.skillId);
    if (def?.kind === "set" || def?.kind === "group") {
      s += 0.05;
    }
  }
  return s;
}

/** Estimate deco value of a piece's slots without overcapping within the piece. */
function estimateSlotTargetValue(
  slots: readonly number[],
  kind: "weapon" | "armor",
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
): number {
  const levels = new Map<number, number>();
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
): BuildLoadout {
  const grants: { skillId: number; level: number }[] = [];
  const open: OpenDecoSlot[] = [];

  const weapon = catalog.weapons.get(base.weaponId);
  if (weapon) {
    grants.push(...weapon.skills);
    for (const size of weapon.slots) {
      open.push({ owner: "weapon", size });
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
      open.push({ owner: slot, size });
    }
  }

  if (base.pins?.charm) {
    grants.push(...base.pins.charm.skills);
  } else if (base.charmId !== undefined) {
    const charm = catalog.charms.get(base.charmId);
    if (charm && !charm.random) grants.push(...charm.skills);
  }

  // Gogma set/group are piece-count skills; they don't consume decoration caps.
  const levels = baseSkillLevels(grants, catalog);
  const packed = packDecorationsForBuild(open, levels, catalog, targets);

  const build: BuildLoadout = {
    weaponId: base.weaponId,
    armor: base.armor,
    weaponDecorationIds: packed.weaponDecorationIds,
    armorDecorationIds: packed.armorDecorationIds,
  };
  if (base.charmId !== undefined) build.charmId = base.charmId;
  if (base.pins) build.pins = base.pins;
  return build;
}

function evaluate(
  build: BuildLoadout,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
): ScoredBuild | null {
  const validation = validateBuild(build, catalog);
  if (!validation.ok) return null;
  const skills = aggregateSkills(build, catalog);
  return { build, skills, score: scoreSkills(skills, targets) };
}

/**
 * Rank armor per slot by innate target skills + capped slot estimate,
 * biased toward pieces that complete a Gogma set/group (+1 weapon piece).
 */
function topArmorBySlot(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  beam: number,
  gogma?: GogmaPair,
): Record<ArmorSlot, number[]> {
  const out = {} as Record<ArmorSlot, number[]>;
  for (const slot of ARMOR_SLOTS) {
    out[slot] = [...catalog.armor.values()]
      .filter((a) => a.kind === slot)
      .map((a) => ({
        id: a.id,
        score:
          pieceTargetScore(a.skills, targets, catalog) +
          gogmaArmorPieceBonus(a.skills, gogma) +
          estimateSlotTargetValue(a.slots, "armor", catalog, targets),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, beam)
      .map((a) => a.id);
  }
  return out;
}

function cartesianArmor(
  bySlot: Record<ArmorSlot, number[]>,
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
  return combos;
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

  return kindWeapons
    .filter((w) => {
      if (!w.isArtian) return true;
      if (request.mode === "ideal") {
        if ((w.rarity ?? 0) < ARTIAN_FINAL_RARITY) return false;
        // Prefer Gogma finals (higher reinforcement caps) over base Artian R8.
        if (hasGogmaFinal) {
          if (w.isGogma !== true) return false;
          if (request.gogmaFocus && w.gogmaFocus !== request.gogmaFocus) {
            return false;
          }
          return true;
        }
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
  if (request.mode === "pinned" && request.pins?.charm) {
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
  const weapons = candidateWeapons(workingCatalog, request);
  const charms = candidateCharms(workingCatalog, request);

  const scored: ScoredBuild[] = [];

  for (const weaponId of weapons) {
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
        ),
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
          if (request.mode === "pinned" && request.pins?.charm) {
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
          );
          const row = evaluate(build, workingCatalog, request.targets);
          if (row) {
            // Soft bonus: prefer activating high-meta Gogma set/group rolls.
            if (gogma) {
              row.score += gogmaActivationScoreBonus(
                workingCatalog,
                gogma,
                row.skills,
                request.gogmaRng?.skillPreferences,
              );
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
