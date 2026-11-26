import { DAMAGE_SCORE_ENABLED } from "../domain/flags.js";

export type ExpectedDamageResult =
  | {
      available: false;
      reason: string;
      /** ADR 0003 */
      code: "DAMAGE_SCORE_DISABLED";
    }
  | {
      available: true;
      /** Placeholder until MV-backed formula lands. */
      value: number;
    };

/**
 * Expected damage per hit — intentionally unavailable until verified motion values exist.
 * Do not invent a normalized-hit proxy (product decision 2026-11-26).
 */
export function scoreExpectedDamage(_input: unknown): ExpectedDamageResult {
  if (!DAMAGE_SCORE_ENABLED) {
    return {
      available: false,
      code: "DAMAGE_SCORE_DISABLED",
      reason:
        "Expected-damage scoring is disabled until verified motion values are available (ADR 0003).",
    };
  }

  return {
    available: false,
    code: "DAMAGE_SCORE_DISABLED",
    reason: "DAMAGE_SCORE_ENABLED is true but no formula is implemented yet.",
  };
}
