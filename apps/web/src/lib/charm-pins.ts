/**
 * Appraised / RNG talisman pin limits (MH Wilds TU4 community docs — NO VERIFICADO).
 * Sources: Game8 Appraised Talismans, Mobalytics Appraised Talismans guide.
 * - Up to 3 innate skills; first skill is always a weapon skill.
 * - First skill levels observed ≤3 for most weapon skills.
 * - Later skills can be armor (e.g. Constitution up to 4) or extra weapon skills.
 * - Up to 3 decoration slots (sizes 1–3 depending on rarity; R8 is typically 1+1+1).
 */

export const CHARM_PIN_MAX_SKILLS = 3;
export const CHARM_PIN_MAX_SLOTS = 3;
/** Soft max for the first (weapon) skill roll. */
export const CHARM_PIN_SKILL1_MAX_LEVEL = 3;
/** Soft max for 2nd/3rd skills (armor rolls like Constitution). */
export const CHARM_PIN_OTHER_MAX_LEVEL = 4;

export type CharmSkillPin = {
  skillId: number | null;
  level: number;
};

export function emptyCharmSkillPins(): CharmSkillPin[] {
  return Array.from({ length: CHARM_PIN_MAX_SKILLS }, () => ({
    skillId: null,
    level: 1,
  }));
}

export function emptyCharmSlots(): number[] {
  return Array.from({ length: CHARM_PIN_MAX_SLOTS }, () => 0);
}

export function charmSkillMaxLevel(slotIndex: number): number {
  return slotIndex === 0
    ? CHARM_PIN_SKILL1_MAX_LEVEL
    : CHARM_PIN_OTHER_MAX_LEVEL;
}

export function clampCharmSkillLevel(
  slotIndex: number,
  level: number,
): number {
  const max = charmSkillMaxLevel(slotIndex);
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(max, Math.floor(level)));
}

export function clampCharmSlotSize(size: number): number {
  if (!Number.isFinite(size)) return 0;
  const n = Math.floor(size);
  if (n <= 0) return 0;
  return Math.min(3, n);
}
