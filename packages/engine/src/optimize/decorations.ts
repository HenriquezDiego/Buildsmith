import {
  maxSkillLevel,
  type EquipmentCatalog,
} from "../catalog/types.js";
import type {
  ArmorSlot,
  DecorationSlots,
  SkillGrant,
} from "../domain/types.js";
import { ARMOR_SLOTS } from "../domain/types.js";
import { FLOOR_SHORTFALL_FACTOR, marginalSkillScore } from "./score.js";
import type { SkillTarget } from "./types.js";

export type OpenDecoSlot = {
  owner: "weapon" | "charm" | ArmorSlot;
  size: number;
  /** Jewel pool this hole accepts. Charm R8 weapon holes use "weapon". */
  kind: "weapon" | "armor";
};

/**
 * Skills we never use as leftover fillers on DPS-oriented packs.
 * Constitution / Stamina Surge are stamina skills — not universal fillers
 * (HBG barely spends stamina; Bow gets Con via explicit targets, not soft-fill).
 */
const FILLER_DENY =
  /resistance|resist|hunger|entomologist|aquatic|oilsilt|survival|jump master|adaptability|self-improvement|geologist|botanist|special ammo|item prolonger|wide-range|free meal|speed eating|mushroomancer|fortify|iron skin|defense boost|recovery (speed|up)|windproof|outdoorsman|blindsider|bombardier|cliffhanger|intimidator|leap of faith|shock absorber|flinch free|divine blessing|tool specialist|bind|bleeding|sleep|paralysis|poison|stun|muck|blast resistance|critical element|critical status|fire attack|water attack|thunder attack|ice attack|dragon attack|charge master|convert element|quick sheathe|sheathe|evade window|evade extender|earplugs|marathon runner|constitution|stamina surge/i;

/**
 * Soft-fill whitelist for leftover Ideal/DPS holes.
 * Only listed combat skills; unknown / QoL jewels score 0 and leave the slot empty.
 * Comfort (Earplugs, Blessing, Evade…) belongs in reserveComfortSlots, not here.
 * No Constitution / Stamina Surge — those are weapon-specific (Bow targets), not fillers.
 */
const FILLER_WEIGHT: Readonly<Record<string, number>> = {
  "weakness exploit": 1.25,
  agitator: 1.22,
  burst: 1.18,
  "critical boost": 1.12,
  "maximum might": 1.1,
  "latent power": 1.05,
  foray: 1.0,
  flayer: 0.95,
  "adrenaline rush": 0.95,
  coalescence: 0.9,
  counterstrike: 0.9,
  "peak performance": 0.85,
  resentment: 0.85,
  heroics: 0.8,
  antivirus: 0.8,
  "critical eye": 0.75,
  "attack boost": 0.55,
  ambush: 0.5,
  partbreaker: 0.4,
};

const DEFAULT_FILLER_WEIGHT = 0;

/**
 * Comfort / utility / survival jewels for reserved reachable slots.
 * Allowed even when listed in FILLER_DENY for DPS soft-fill.
 */
const COMFORT_WEIGHT: Readonly<Record<string, number>> = {
  earplugs: 1.2,
  "divine blessing": 1.15,
  "evade window": 1.1,
  "evade extender": 1.05,
  "stun resistance": 1.0,
  "flinch free": 0.95,
  "recovery up": 0.9,
  "recovery speed": 0.85,
  "tool specialist": 0.8,
  "wide-range": 0.7,
};

const DEFAULT_COMFORT_WEIGHT = 0;

export type PackDecorationOptions = {
  /** Armor/charm holes held back for comfort jewels (reachable mode). */
  reserveComfortSlots?: number;
  /**
   * After DPS hard+soft fill, pack leftover holes with comfort jewels and
   * mark them as swappable (ideal mode). Does not steal slots from DPS.
   */
  fillLeftoverWithComfort?: boolean;
};

function skillCap(catalog: EquipmentCatalog, skillId: number): number {
  const def = catalog.skills.get(skillId);
  return def ? maxSkillLevel(def) : Number.POSITIVE_INFINITY;
}

/**
 * A jewel is illegal if any of its grants would push a skill past its max rank.
 * Combo jewels (Crit Elem III + Dragon/Crit Elem's extra point) used to slip
 * through because the other skill still scored.
 */
function grantsStayWithinCap(
  grants: readonly SkillGrant[],
  levels: ReadonlyMap<number, number>,
  catalog: EquipmentCatalog,
): boolean {
  for (const g of grants) {
    if (g.level <= 0) continue;
    const cur = levels.get(g.skillId) ?? 0;
    const cap = skillCap(catalog, g.skillId);
    if (cur + g.level > cap) return false;
  }
  return true;
}

function skillName(catalog: EquipmentCatalog, skillId: number): string {
  return catalog.skills.get(skillId)?.name ?? "";
}

/** Levels already present before decorations. */
export function baseSkillLevels(
  grants: Iterable<SkillGrant>,
  catalog: EquipmentCatalog,
): Map<number, number> {
  const levels = new Map<number, number>();
  for (const g of grants) {
    const cap = skillCap(catalog, g.skillId);
    const next = Math.min(cap, (levels.get(g.skillId) ?? 0) + g.level);
    levels.set(g.skillId, next);
  }
  return levels;
}

/**
 * Marginal value vs explicit targets. Non-target skills contribute 0.
 */
export function marginalTargetValue(
  grants: readonly SkillGrant[],
  levels: ReadonlyMap<number, number>,
  targets: readonly SkillTarget[],
  catalog: EquipmentCatalog,
): number {
  if (!grantsStayWithinCap(grants, levels, catalog)) return 0;
  let s = 0;
  for (const g of grants) {
    const t = targets.find((x) => x.skillId === g.skillId);
    if (!t) continue;
    const cur = levels.get(g.skillId) ?? 0;
    const cap = skillCap(catalog, g.skillId);
    // Hard stop at usefulLevel — do not gem past soft-cap (e.g. Con 3, Burst 2).
    const stop =
      t.usefulLevel !== undefined ? Math.min(cap, t.usefulLevel) : cap;
    if (cur >= stop) continue;
    const added = Math.min(g.level, stop - cur);
    if (added > 0) {
      s += marginalSkillScore(cur, added, t.weight, t.usefulLevel);
      // Levels that close the gap to a hard floor (e.g. Gunlance Artillery 3)
      // outrank anything else, even a small jewel in a large hole.
      if (t.minLevel !== undefined && cur < t.minLevel) {
        const toFloor = Math.min(added, t.minLevel - cur);
        s += toFloor * t.weight * FLOOR_SHORTFALL_FACTOR;
      }
    }
  }
  return s;
}

/**
 * Soft filler value for leftover slots: under-cap combat skills only.
 * Blocks resist / gathering / QoL jewels (Water Res, Iron Skin, etc.).
 * Respects target usefulLevel so fillers do not push Con/Burst past soft-caps.
 */
export function marginalFillerValue(
  grants: readonly SkillGrant[],
  levels: ReadonlyMap<number, number>,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[] = [],
): number {
  if (!grantsStayWithinCap(grants, levels, catalog)) return 0;
  let s = 0;
  for (const g of grants) {
    const name = skillName(catalog, g.skillId);
    if (!name || FILLER_DENY.test(name)) continue;
    const def = catalog.skills.get(g.skillId);
    if (def?.kind === "set" || def?.kind === "group") continue;
    const cur = levels.get(g.skillId) ?? 0;
    const cap = skillCap(catalog, g.skillId);
    const target = targets.find((t) => t.skillId === g.skillId);
    const stop =
      target?.usefulLevel !== undefined
        ? Math.min(cap, target.usefulLevel)
        : cap;
    if (cur >= stop) continue;
    const added = Math.min(g.level, stop - cur);
    if (added <= 0) continue;
    const weight =
      FILLER_WEIGHT[name.toLowerCase()] ?? DEFAULT_FILLER_WEIGHT;
    s += added * weight;
  }
  return s;
}

/** Comfort/utility jewel value for reserved reachable holes. */
export function marginalComfortValue(
  grants: readonly SkillGrant[],
  levels: ReadonlyMap<number, number>,
  catalog: EquipmentCatalog,
): number {
  if (!grantsStayWithinCap(grants, levels, catalog)) return 0;
  let s = 0;
  for (const g of grants) {
    const name = skillName(catalog, g.skillId);
    if (!name) continue;
    const key = name.toLowerCase();
    const weight = COMFORT_WEIGHT[key] ?? DEFAULT_COMFORT_WEIGHT;
    if (weight <= 0) continue;
    const def = catalog.skills.get(g.skillId);
    if (def?.kind === "set" || def?.kind === "group") continue;
    const cur = levels.get(g.skillId) ?? 0;
    const cap = skillCap(catalog, g.skillId);
    // Soft comfort caps — usually 3 is enough.
    const stop = Math.min(cap, 3);
    if (cur >= stop) continue;
    const added = Math.min(g.level, stop - cur);
    if (added > 0) s += added * weight;
  }
  return s;
}

export function applyGrantsToLevels(
  levels: Map<number, number>,
  grants: readonly SkillGrant[],
  catalog: EquipmentCatalog,
): void {
  for (const g of grants) {
    const cap = skillCap(catalog, g.skillId);
    levels.set(
      g.skillId,
      Math.min(cap, (levels.get(g.skillId) ?? 0) + g.level),
    );
  }
}

/**
 * Legacy per-piece helper: fill slots only with positive scoreDeco values.
 */
export function greedyFillDecorations(
  slots: DecorationSlots,
  catalog: EquipmentCatalog,
  kind: "weapon" | "armor",
  scoreDeco: (decorationId: number) => number,
): number[] {
  const remaining = [...slots].sort((a, b) => b - a);
  const pool = [...catalog.decorations.values()]
    .filter((d) => d.kind === kind)
    .map((d) => ({ id: d.id, slot: d.slot, score: scoreDeco(d.id) }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score || a.slot - b.slot);

  const chosen: number[] = [];
  for (const size of remaining) {
    const pick = pool.find((d) => d.slot <= size);
    if (!pick) continue;
    chosen.push(pick.id);
  }
  return chosen;
}

export type PackedDecorations = {
  weaponDecorationIds: number[];
  armorDecorationIds: Partial<Record<ArmorSlot, number[]>>;
  charmDecorationIds: number[];
  /** Ids placed during the comfort reserve pass. */
  comfortDecorationIds: number[];
};

function pushDeco(
  out: PackedDecorations,
  owner: OpenDecoSlot["owner"],
  decoId: number,
): void {
  if (owner === "weapon") {
    out.weaponDecorationIds.push(decoId);
    return;
  }
  if (owner === "charm") {
    out.charmDecorationIds.push(decoId);
    return;
  }
  const list = out.armorDecorationIds[owner] ?? [];
  list.push(decoId);
  out.armorDecorationIds[owner] = list;
}

type DecoPoolItem = {
  id: number;
  slot: number;
  kind: "weapon" | "armor";
  skills: readonly SkillGrant[];
};

/**
 * Prefer an exact-size jewel whenever one scores > 0.
 * Only under-fill (① into ②/③) when no exact-fit candidate exists — otherwise
 * charm/armor ② holes get wasted on ① fillers while a real ② jewel sits unused.
 */
function pickBestDeco(
  hole: OpenDecoSlot,
  pool: readonly DecoPoolItem[],
  levels: ReadonlyMap<number, number>,
  scoreFn: (
    grants: readonly SkillGrant[],
    levels: ReadonlyMap<number, number>,
  ) => number,
  /** Jewels that close the gap to a hard floor beat exact-size fits. */
  closesFloor?: (
    grants: readonly SkillGrant[],
    levels: ReadonlyMap<number, number>,
  ) => boolean,
): { id: number; score: number; slot: number } | null {
  let bestExact: { id: number; score: number; slot: number } | null = null;
  let bestUnder: { id: number; score: number; slot: number } | null = null;
  let bestFloor: { id: number; score: number; slot: number } | null = null;

  for (const deco of pool) {
    if (deco.kind !== hole.kind) continue;
    if (deco.slot > hole.size) continue;
    const value = scoreFn(deco.skills, levels);
    if (value <= 0) continue;
    const row = { id: deco.id, score: value, slot: deco.slot };
    if (closesFloor?.(deco.skills, levels)) {
      // Close as much of the gap as fits (cap-safe), then waste fewer slots.
      if (
        !bestFloor ||
        value > bestFloor.score ||
        (value === bestFloor.score && row.slot < bestFloor.slot)
      ) {
        bestFloor = row;
      }
    }
    if (deco.slot === hole.size) {
      if (!bestExact || value > bestExact.score) bestExact = row;
    } else if (!bestUnder || value > bestUnder.score) {
      bestUnder = row;
    }
  }
  return bestFloor ?? bestExact ?? bestUnder;
}

/** True when the jewel adds levels to a target still below its `minLevel`. */
function closesFloorGap(
  grants: readonly SkillGrant[],
  levels: ReadonlyMap<number, number>,
  targets: readonly SkillTarget[],
): boolean {
  for (const g of grants) {
    const t = targets.find((x) => x.skillId === g.skillId);
    if (!t || t.minLevel === undefined) continue;
    if (g.level > 0 && (levels.get(g.skillId) ?? 0) < t.minLevel) return true;
  }
  return false;
}

/**
 * Pick the smallest armor/charm holes to reserve for comfort (reachable mode).
 * Weapon slots stay on the DPS path.
 */
function takeComfortReserve(
  holes: readonly OpenDecoSlot[],
  count: number,
): { reserved: OpenDecoSlot[]; rest: OpenDecoSlot[] } {
  if (count <= 0) return { reserved: [], rest: [...holes] };
  const armorish = holes
    .filter((h) => h.kind === "armor")
    .sort(
      (a, b) =>
        a.size - b.size || String(a.owner).localeCompare(String(b.owner)),
    );
  const reserved = armorish.slice(0, count);
  const reservedSet = new Set(reserved);
  const rest = holes.filter((h) => !reservedSet.has(h));
  return { reserved, rest };
}

/**
 * Global decoration pack across weapon + armor.
 * 1) Hard pass: jewels that raise explicit targets under soft-cap.
 * 2) Soft pass: leftover combat fillers (never resists / QoL).
 * 3) Comfort pass on reserved holes (reachable) and/or DPS leftovers (ideal).
 *
 * Armor holes often cannot take weapon-only jewels (Fire Attack, etc.), so the
 * soft pass is what actually completes armor gem slots.
 */
export function packDecorationsForBuild(
  openSlots: readonly OpenDecoSlot[],
  levels: Map<number, number>,
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  options: PackDecorationOptions = {},
): PackedDecorations {
  const out: PackedDecorations = {
    weaponDecorationIds: [],
    armorDecorationIds: {},
    charmDecorationIds: [],
    comfortDecorationIds: [],
  };
  for (const slot of ARMOR_SLOTS) {
    out.armorDecorationIds[slot] = [];
  }

  const pool = [...catalog.decorations.values()];
  const reserveN = Math.max(0, options.reserveComfortSlots ?? 0);
  const { reserved: comfortHoles, rest: dpsHoles } = takeComfortReserve(
    openSlots,
    reserveN,
  );

  // Smallest holes first so ① jewels land in ① holes instead of wasting ②/③.
  // Mix owners of equal size so armor is not starved after weapon slots.
  const ordered = [...dpsHoles].sort((a, b) => {
    if (a.size !== b.size) return a.size - b.size;
    if (a.owner === "weapon" && b.owner !== "weapon") return 1;
    if (b.owner === "weapon" && a.owner !== "weapon") return -1;
    return 0;
  });

  const pending: OpenDecoSlot[] = [];
  const stillOpen = [...ordered];

  for (const hole of ordered) {
    const pick = pickBestDeco(
      hole,
      pool,
      levels,
      (grants, lv) => marginalTargetValue(grants, lv, targets, catalog),
      (grants, lv) => closesFloorGap(grants, lv, targets),
    );
    stillOpen.shift();
    if (!pick) {
      pending.push(hole);
      continue;
    }
    // Defer under-filling a large hole when a *smaller* remaining hole can take
    // this jewel (e.g. don't put Sane ① into a ② while a ① hole is free).
    if (
      pick.slot < hole.size &&
      stillOpen.some(
        (h) =>
          h.kind === hole.kind &&
          h.size >= pick.slot &&
          h.size < hole.size,
      )
    ) {
      pending.push(hole);
      continue;
    }
    const deco = catalog.decorations.get(pick.id);
    if (!deco) {
      pending.push(hole);
      continue;
    }
    applyGrantsToLevels(levels, deco.skills, catalog);
    pushDeco(out, hole.owner, pick.id);
  }

  // Soft pass: same small→large order on holes the hard pass deferred/skipped.
  const softOrdered = [...pending].sort((a, b) => a.size - b.size);
  const leftoverAfterSoft: OpenDecoSlot[] = [];
  const softOpen = [...softOrdered];
  for (const hole of softOrdered) {
    const pick = pickBestDeco(
      hole,
      pool,
      levels,
      (grants, lv) => marginalFillerValue(grants, lv, catalog, targets),
    );
    softOpen.shift();
    if (!pick) {
      leftoverAfterSoft.push(hole);
      continue;
    }
    if (
      pick.slot < hole.size &&
      softOpen.some(
        (h) =>
          h.kind === hole.kind &&
          h.size >= pick.slot &&
          h.size < hole.size,
      )
    ) {
      leftoverAfterSoft.push(hole);
      continue;
    }
    const deco = catalog.decorations.get(pick.id);
    if (!deco) {
      leftoverAfterSoft.push(hole);
      continue;
    }
    applyGrantsToLevels(levels, deco.skills, catalog);
    pushDeco(out, hole.owner, pick.id);
  }

  // Comfort/utility — marked swappable in the loadout UI.
  const comfortPassHoles = [
    ...comfortHoles,
    ...(options.fillLeftoverWithComfort ? leftoverAfterSoft : []),
  ].sort((a, b) => a.size - b.size);
  const comfortOpen = [...comfortPassHoles];
  for (const hole of comfortPassHoles) {
    const pick = pickBestDeco(
      hole,
      pool,
      levels,
      (grants, lv) => marginalComfortValue(grants, lv, catalog),
    );
    comfortOpen.shift();
    if (!pick) continue;
    if (
      pick.slot < hole.size &&
      comfortOpen.some(
        (h) =>
          h.kind === hole.kind &&
          h.size >= pick.slot &&
          h.size < hole.size,
      )
    ) {
      continue;
    }
    const deco = catalog.decorations.get(pick.id);
    if (!deco) continue;
    applyGrantsToLevels(levels, deco.skills, catalog);
    pushDeco(out, hole.owner, pick.id);
    out.comfortDecorationIds.push(pick.id);
  }

  return out;
}
