import type { EquipmentCatalog } from "../catalog/types.js";
import type { ArmorDef } from "../catalog/types.js";

export type TranscendenceEntry = {
  armorId?: number;
  rarity?: number;
  slotsAfter?: readonly number[];
  defenseBonus?: number;
};

/**
 * Returns a catalog copy with transcendence slots applied when entries match.
 * If `entries` is empty, returns the same catalog and `applied: false`.
 */
export function applyTranscendence(
  catalog: EquipmentCatalog,
  entries: readonly TranscendenceEntry[],
): { catalog: EquipmentCatalog; applied: boolean; matched: number } {
  if (entries.length === 0) {
    return { catalog, applied: false, matched: 0 };
  }

  const byId = new Map(
    entries.filter((e) => e.armorId !== undefined).map((e) => [e.armorId!, e]),
  );
  const byRarity = entries.filter((e) => e.armorId === undefined && e.rarity !== undefined);

  let matched = 0;
  const armor = new Map<number, ArmorDef>();
  for (const [id, piece] of catalog.armor) {
    const row =
      byId.get(id) ??
      byRarity.find((e) => e.rarity === piece.rarity);
    if (row?.slotsAfter) {
      matched += 1;
      armor.set(id, { ...piece, transcendenceSlots: row.slotsAfter, slots: row.slotsAfter });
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
