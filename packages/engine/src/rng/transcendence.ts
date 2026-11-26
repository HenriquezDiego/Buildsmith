import type { EquipmentCatalog } from "../catalog/types.js";
import type { ArmorDef } from "../catalog/types.js";
import type { DecorationSlots } from "../domain/types.js";

export type TranscendenceEntry = {
  armorId?: number;
  rarity?: number;
  slotsAfter?: readonly number[];
  defenseBonus?: number;
};

/**
 * Community slot-upgrade rule for Armor Transcendence (NO VERIFICADO).
 * Game8 / Fextralife: R5 upgrades 3 positions, R6 upgrades 2; cap level 3;
 * R7/R8 slots unchanged. Empty positions can gain a level-1 slot.
 */
export type TranscendenceSlotRule = {
  rarity5Positions: number;
  rarity6Positions: number;
  maxSlotLevel: number;
};

export const DEFAULT_TRANSCENDENCE_SLOT_RULE: TranscendenceSlotRule = {
  rarity5Positions: 3,
  rarity6Positions: 2,
  maxSlotLevel: 3,
};

/**
 * Predict decoration slots after transcendence.
 * Positions are left-aligned to 3 sockets; +1 per upgraded position, capped.
 */
export function predictTranscendenceSlots(
  slots: DecorationSlots,
  rarity: number | undefined,
  rule: TranscendenceSlotRule = DEFAULT_TRANSCENDENCE_SLOT_RULE,
): number[] {
  const upgradeCount =
    rarity === 5
      ? rule.rarity5Positions
      : rarity === 6
        ? rule.rarity6Positions
        : 0;
  if (upgradeCount <= 0) {
    return [...slots];
  }

  const positions = [0, 0, 0];
  for (let i = 0; i < Math.min(slots.length, 3); i++) {
    positions[i] = slots[i] ?? 0;
  }
  for (let i = 0; i < upgradeCount; i++) {
    const cur = positions[i] ?? 0;
    if (cur < rule.maxSlotLevel) {
      positions[i] = cur + 1;
    }
  }
  return positions.filter((s) => s > 0);
}

/**
 * Returns a catalog copy with transcendence slots applied.
 * - Explicit `entries` win per armorId / rarity.
 * - Optional `rule` fills remaining rarity 5/6 pieces (community formula).
 * If both are empty/absent, returns the same catalog and `applied: false`.
 */
export function applyTranscendence(
  catalog: EquipmentCatalog,
  entries: readonly TranscendenceEntry[] = [],
  rule?: TranscendenceSlotRule,
): { catalog: EquipmentCatalog; applied: boolean; matched: number } {
  if (entries.length === 0 && !rule) {
    return { catalog, applied: false, matched: 0 };
  }

  const byId = new Map(
    entries.filter((e) => e.armorId !== undefined).map((e) => [e.armorId!, e]),
  );
  const byRarity = entries.filter(
    (e) => e.armorId === undefined && e.rarity !== undefined,
  );

  let matched = 0;
  const armor = new Map<number, ArmorDef>();
  for (const [id, piece] of catalog.armor) {
    const row =
      byId.get(id) ?? byRarity.find((e) => e.rarity === piece.rarity);

    let slotsAfter: readonly number[] | undefined = row?.slotsAfter;
    if (!slotsAfter && rule) {
      const predicted = predictTranscendenceSlots(
        piece.slots,
        piece.rarity,
        rule,
      );
      const changed =
        predicted.length !== piece.slots.length ||
        predicted.some((s, i) => s !== piece.slots[i]);
      if (changed) slotsAfter = predicted;
    }

    if (slotsAfter) {
      matched += 1;
      armor.set(id, {
        ...piece,
        transcendenceSlots: slotsAfter,
        slots: slotsAfter,
      });
    } else {
      armor.set(id, piece);
    }
  }

  return {
    catalog: {
      skills: catalog.skills,
      weapons: catalog.weapons,
      decorations: catalog.decorations,
      charms: catalog.charms,
      armor,
    },
    applied: matched > 0,
    matched,
  };
}
