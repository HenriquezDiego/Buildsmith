import type { EquipmentCatalog } from "../catalog/types.js";
import { maxSkillLevel } from "../catalog/types.js";
import type { ArmorSlot, BuildLoadout, SkillGrant } from "../domain/types.js";
import { ARMOR_SLOTS } from "../domain/types.js";

export type AggregatedSkill = {
  skillId: number;
  /** Effective level after set/group thresholds and max clamp. */
  level: number;
  kind: "armor" | "weapon" | "set" | "group" | "unknown";
};

type PieceCount = Map<number, number>;
type LevelSum = Map<number, number>;

function addGrant(sum: LevelSum, grant: SkillGrant): void {
  sum.set(grant.skillId, (sum.get(grant.skillId) ?? 0) + grant.level);
}

function addPiece(count: PieceCount, skillId: number): void {
  count.set(skillId, (count.get(skillId) ?? 0) + 1);
}

function resolveSetGroupLevel(
  def: { ranks: readonly { level: number; setPiecesRequired?: number | null }[] },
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
 * Aggregates skill levels for a loadout.
 *
 * - Normal skills: sum levels from weapon, armor, decorations, charm/pins; clamp to max rank.
 * - Set/group on armor: count pieces granting that skill; unlock highest rank with
 *   `setPiecesRequired <= count` (mhdb shape, consulted 2026-11-26).
 * - Gogma Artian pins: weapon counts as **+1 piece** toward the rolled set skill and
 *   +1 toward the rolled group skill (community/wiki consensus; not a full auto-unlock).
 *   Sources: monsterhunterwiki.org Gogma Artian; r/MHWilds threads 2025-12.
 */
export function aggregateSkills(
  build: BuildLoadout,
  catalog: EquipmentCatalog,
): AggregatedSkill[] {
  const levelSums: LevelSum = new Map();
  const setPieceCounts: PieceCount = new Map();

  const weapon = catalog.weapons.get(build.weaponId);
  if (weapon) {
    for (const g of weapon.skills) addGrant(levelSums, g);
  }

  for (const decoId of build.weaponDecorationIds) {
    const deco = catalog.decorations.get(decoId);
    if (deco) for (const g of deco.skills) addGrant(levelSums, g);
  }

  for (const slot of ARMOR_SLOTS) {
    const pieceId = build.armor[slot];
    if (pieceId === undefined) continue;
    const piece = catalog.armor.get(pieceId);
    if (!piece) continue;

    for (const g of piece.skills) {
      const def = catalog.skills.get(g.skillId);
      if (def?.kind === "set" || def?.kind === "group") {
        addPiece(setPieceCounts, g.skillId);
      } else {
        addGrant(levelSums, g);
      }
    }

    const decoIds = build.armorDecorationIds[slot as ArmorSlot] ?? [];
    for (const decoId of decoIds) {
      const deco = catalog.decorations.get(decoId);
      if (deco) for (const g of deco.skills) addGrant(levelSums, g);
    }
  }

  if (build.pins?.charm) {
    for (const g of build.pins.charm.skills) addGrant(levelSums, g);
  } else if (build.charmId !== undefined) {
    const charm = catalog.charms.get(build.charmId);
    if (charm && !charm.random) {
      for (const g of charm.skills) addGrant(levelSums, g);
    }
  }

  for (const decoId of build.charmDecorationIds ?? []) {
    const deco = catalog.decorations.get(decoId);
    if (deco) for (const g of deco.skills) addGrant(levelSums, g);
  }

  // Gogma Artian: weapon +1 per pinned half (omit unused set/group in "none").
  if (build.pins?.gogma) {
    if (build.pins.gogma.setSkillId !== undefined) {
      addPiece(setPieceCounts, build.pins.gogma.setSkillId);
    }
    if (build.pins.gogma.groupSkillId !== undefined) {
      addPiece(setPieceCounts, build.pins.gogma.groupSkillId);
    }
  }

  const out: AggregatedSkill[] = [];

  for (const [skillId, rawLevel] of levelSums) {
    const def = catalog.skills.get(skillId);
    const capped = def ? Math.min(rawLevel, maxSkillLevel(def)) : rawLevel;
    out.push({
      skillId,
      level: capped,
      kind: def?.kind ?? "unknown",
    });
  }

  for (const [skillId, pieces] of setPieceCounts) {
    const def = catalog.skills.get(skillId);
    if (!def) {
      continue;
    }
    const active = resolveSetGroupLevel(def, pieces);
    if (active > 0) {
      out.push({ skillId, level: active, kind: def.kind });
    }
  }

  return out.sort((a, b) => a.skillId - b.skillId);
}
