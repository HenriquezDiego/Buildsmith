/**
 * Expected-damage scoring stays off until verified motion values exist (ADR 0003).
 * Do not flip this in UI without a cited MV source.
 */
export const DAMAGE_SCORE_ENABLED = false as const;
