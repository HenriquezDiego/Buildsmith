/**
 * Appraised / RNG talisman pin limits (MH Wilds TU4 community docs — NO VERIFICADO).
 * Sources: Game8 / Mobalytics / MHHQ Dtlnor groups.
 * - Up to 3 innate skills; first skill is always a weapon skill.
 * - Levels track cheapest jewel size (③→1, ②→2, ①→3 / armor ①→4).
 * - These UI caps are absolute ceilings; ideal mode uses deco-based rules in engine.
 * - Up to 3 decoration slots; R5–R7 armor-only; R8 starts with a 1-slot weapon hole.
 */
import {
  CHARM_MAX_INNATE_SKILLS,
  CHARM_OTHER_LEVEL_CAP,
  CHARM_SKILL1_LEVEL_CAP,
} from "@buildsmith/engine";

export const CHARM_PIN_MAX_SKILLS = CHARM_MAX_INNATE_SKILLS;
export const CHARM_PIN_MAX_SLOTS = 3;
/** Soft max for the first (weapon) skill roll. */
export const CHARM_PIN_SKILL1_MAX_LEVEL = CHARM_SKILL1_LEVEL_CAP;
/** Soft max for 2nd/3rd skills (armor rolls like Constitution). */
export const CHARM_PIN_OTHER_MAX_LEVEL = CHARM_OTHER_LEVEL_CAP;

export type CharmSkillPin = {
  skillId: number | null;
  level: number;
};

export type CharmSlotKind = "weapon" | "armor";

export type CharmSlotPin = {
  /** 0 = unused. */
  size: number;
  kind: CharmSlotKind;
};

export function emptyCharmSkillPins(): CharmSkillPin[] {
  return Array.from({ length: CHARM_PIN_MAX_SKILLS }, () => ({
    skillId: null,
    level: 1,
  }));
}

export function emptyCharmSlots(): CharmSlotPin[] {
  return Array.from({ length: CHARM_PIN_MAX_SLOTS }, () => ({
    size: 0,
    kind: "armor" as const,
  }));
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

export function clampCharmSlotKind(kind: unknown): CharmSlotKind {
  return kind === "weapon" ? "weapon" : "armor";
}

export function normalizeCharmSlotPin(raw: unknown): CharmSlotPin {
  if (typeof raw === "number") {
    return { size: clampCharmSlotSize(raw), kind: "armor" };
  }
  if (raw && typeof raw === "object") {
    const row = raw as { size?: unknown; kind?: unknown };
    return {
      size: clampCharmSlotSize(Number(row.size ?? 0)),
      kind: clampCharmSlotKind(row.kind),
    };
  }
  return { size: 0, kind: "armor" };
}
