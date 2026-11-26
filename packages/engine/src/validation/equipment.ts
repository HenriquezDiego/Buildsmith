import type { DecorationSlots } from "../domain/types.js";

export type DecorationPlacement = {
  /** Required slot level of the decoration (1–3 typically). */
  requiredSlot: number;
};

/**
 * Checks that each decoration fits a distinct slot of sufficient size.
 * Pure validation — no optimizer.
 */
export function assertValidEquipmentSlots(
  slots: DecorationSlots,
  decorations: readonly DecorationPlacement[],
): { ok: true } | { ok: false; reason: string } {
  if (decorations.length > slots.length) {
    return { ok: false, reason: "more decorations than slots" };
  }

  const remaining = [...slots].sort((a, b) => b - a);
  const needed = [...decorations]
    .map((d) => d.requiredSlot)
    .sort((a, b) => b - a);

  for (const req of needed) {
    const idx = remaining.findIndex((s) => s >= req);
    if (idx === -1) {
      return { ok: false, reason: `no slot >= ${req}` };
    }
    remaining.splice(idx, 1);
  }

  return { ok: true };
}
