import type { EquipmentCatalog } from "../catalog/types.js";
import type {
  ArmorSlot,
  BuildLoadout,
  RandomPins,
} from "../domain/types.js";
import { ARMOR_SLOTS } from "../domain/types.js";
import { estimateBuildDifficulty } from "../rng/difficulty.js";
import { applyTranscendence } from "../rng/transcendence.js";
import { aggregateSkills } from "../skills/aggregate.js";
import { validateBuild } from "../validation/build.js";
import { greedyFillDecorations } from "./decorations.js";
import { scoreSkills } from "./score.js";
import type {
  MarginalGain,
  OptimizeRequest,
  OptimizeResult,
  ScoredBuild,
  SkillTarget,
} from "./types.js";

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

function decoScoreFn(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
) {
  return (decorationId: number): number => {
    const deco = catalog.decorations.get(decorationId);
    if (!deco) return 0;
    return pieceTargetScore(deco.skills, targets, catalog);
  };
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
  const scoreDeco = decoScoreFn(catalog, targets);
  const weapon = catalog.weapons.get(base.weaponId);
  const weaponDecorationIds = weapon
    ? greedyFillDecorations(weapon.slots, catalog, "weapon", scoreDeco)
    : [];

  const armorDecorationIds: Partial<Record<ArmorSlot, number[]>> = {};
  for (const slot of ARMOR_SLOTS) {
    const pieceId = base.armor[slot];
    if (pieceId === undefined) continue;
    const piece = catalog.armor.get(pieceId);
    if (!piece) continue;
    armorDecorationIds[slot] = greedyFillDecorations(
      piece.slots,
      catalog,
      "armor",
      scoreDeco,
    );
  }

  const build: BuildLoadout = {
    weaponId: base.weaponId,
    armor: base.armor,
    weaponDecorationIds,
    armorDecorationIds,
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

function topArmorBySlot(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  beam: number,
): Record<ArmorSlot, number[]> {
  const out = {} as Record<ArmorSlot, number[]>;
  for (const slot of ARMOR_SLOTS) {
    out[slot] = [...catalog.armor.values()]
      .filter((a) => a.kind === slot)
      .map((a) => ({
        id: a.id,
        score:
          pieceTargetScore(a.skills, targets, catalog) +
          a.slots.reduce((n, s) => n + s, 0) * 0.01,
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
  return [...catalog.weapons.values()]
    .filter((w) => w.kind === request.weaponKind)
    .map((w) => ({
      id: w.id,
      score:
        pieceTargetScore(w.skills, request.targets, catalog) +
        w.slots.reduce((n, s) => n + s, 0) * 0.01,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(3, request.beamPerSlot ?? 10))
    .map((w) => w.id);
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
    .slice(0, 8)
    .map((c) => c.id);
  return [undefined, ...fixed];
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

  const transcendence = applyTranscendence(
    catalog,
    request.assumeTranscendence ? (request.transcendenceEntries ?? []) : [],
  );
  const workingCatalog = transcendence.catalog;

  const beam = request.beamPerSlot ?? 10;
  const topN = request.topN ?? 5;
  const armors = cartesianArmor(
    topArmorBySlot(workingCatalog, request.targets, beam),
  );
  const weapons = candidateWeapons(workingCatalog, request);
  const charms = candidateCharms(workingCatalog, request);

  const scored: ScoredBuild[] = [];

  for (const weaponId of weapons) {
    for (const armor of armors) {
      for (const charmId of charms) {
        const partial: {
          weaponId: number;
          armor: Partial<Record<ArmorSlot, number>>;
          charmId?: number;
          pins?: RandomPins;
        } = { weaponId, armor };
        if (charmId !== undefined) partial.charmId = charmId;
        if (request.mode === "pinned" && request.pins) {
          partial.pins = request.pins;
          if (request.pins.charm) delete partial.charmId;
        }

        const build = fillBuildDecorations(
          partial,
          workingCatalog,
          request.targets,
        );
        const row = evaluate(build, workingCatalog, request.targets);
        if (row) {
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
  if (request.gogmaRng) next.gogmaRng = request.gogmaRng;
  if (request.charmRng) next.charmRng = request.charmRng;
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
