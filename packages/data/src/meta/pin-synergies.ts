/**
 * Complementary skills for pinned Gogma set/group rolls (and similar).
 * Community consensus — NO VERIFICADO vs game files.
 *
 * Sources: Game8 Gore Magala's Tyranny (Antivirus synergy), Wycadémie /
 * Phantom Brawlers skill notes for Gogmapocalypse / Lord's Soul.
 */
export type PinSynergyEntry = {
  skillName: string;
  weight: number;
};

/** Keyed by exact mhdb skill name (set or group). */
export const GOGMA_PIN_SYNERGIES: Readonly<
  Record<string, readonly PinSynergyEntry[]>
> = {
  "Gore Magala's Tyranny": [
    { skillName: "Antivirus", weight: 3.2 },
    { skillName: "Coalescence", weight: 2.4 },
  ],
  Gogmapocalypse: [
    { skillName: "Critical Element", weight: 2.6 },
    { skillName: "Burst", weight: 2.0 },
  ],
  "Lord's Soul": [
    { skillName: "Agitator", weight: 2.4 },
    { skillName: "Heroics", weight: 1.8 },
  ],
  "Lord's Fury": [
    { skillName: "Resentment", weight: 2.2 },
    { skillName: "Agitator", weight: 2.0 },
  ],
  "Soul of the Dark Knight": [
    { skillName: "Critical Element", weight: 2.4 },
    { skillName: "Resentment", weight: 2.0 },
  ],
};

export type PinSkillGrant = { skillId: number; level: number };

export type PinTargetAugment = {
  charm?: { skills: readonly PinSkillGrant[] };
  gogma?: { setSkillId?: number; groupSkillId?: number };
};

/**
 * Merge Gogma synergies into optimizer targets. Pinned charm skills keep the
 * weight the priority list gives them; they never add targets of their own.
 *
 * Does **not** weight the set/group skill IDs themselves as armor-piece
 * targets — that made every slot go mono-Gore. Set/group activation is
 * handled by threshold-aware armor mixing in the optimizer (weapon = +1).
 */
export type PinSkillTarget = {
  skillId: number;
  weight: number;
  usefulLevel?: number;
  minLevel?: number;
};

export function augmentTargetsWithPins(
  findSkillId: (name: string) => number | undefined,
  skillNameById: (id: number) => string | undefined,
  targets: ReadonlyArray<PinSkillTarget>,
  pins: PinTargetAugment | undefined,
  options?: { includeElementSynergies?: boolean },
): PinSkillTarget[] {
  if (!pins?.charm && !pins?.gogma) return targets.map((t) => ({ ...t }));

  const includeElement = options?.includeElementSynergies !== false;
  const out: PinSkillTarget[] = targets.map((t) => ({ ...t }));
  const bump = (skillId: number, weight: number) => {
    const existing = out.find((t) => t.skillId === skillId);
    if (existing) {
      existing.weight = Math.max(existing.weight, weight);
      return;
    }
    out.push({ skillId, weight });
  };

  // Pinned charm skills already count toward the build as secured levels
  // (baseline-aware armor scoring). Ones the priority list does not mention
  // (Defense Boost, Free Meal…) are NOT targets: the optimizer must not spend
  // jewels or armor chasing more of a skill the user never prioritised.

  // Complementary skills for the rolled Gogma pair (Antivirus for Gore, etc.).
  if (pins.gogma) {
    for (const id of [pins.gogma.setSkillId, pins.gogma.groupSkillId]) {
      if (id === undefined) continue;
      const name = skillNameById(id);
      if (!name) continue;
      const synergies = GOGMA_PIN_SYNERGIES[name] ?? [];
      for (const s of synergies) {
        if (
          !includeElement &&
          (s.skillName === "Critical Element" ||
            s.skillName === "Critical Status")
        ) {
          continue;
        }
        const sid = findSkillId(s.skillName);
        if (sid !== undefined) bump(sid, s.weight);
      }
    }
  }

  return out;
}
