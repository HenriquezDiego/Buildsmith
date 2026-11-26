import type { EquipmentCatalog } from "../catalog/types.js";
import type { DecorationSlots } from "../domain/types.js";

/**
 * Greedy fill: largest remaining slot first, best-scoring deco that fits.
 * Interim packing heuristic (ADR 0006) — not globally optimal.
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

  // Ideal mode assumes unlimited copies of each decoration (product rule).
  for (let i = 0; i < remaining.length; i++) {
    const size = remaining[i];
    if (size === undefined) continue;
    const pick = pool.find((d) => d.slot <= size);
    if (!pick) continue;
    chosen.push(pick.id);
  }

  return chosen;
}
