import {
  ammoSkillOverlayForGogmaFocus,
  BASELINE_AMMO_SKILL_NAMES,
  HBG_SPECIAL_AMMO_SKILL_NAMES,
  hbgSpecialAmmoOverlay,
  isStatusKey,
  STATUS_DROPPED_SKILL_NAMES,
  statusExtraDroppedSkills,
  type GameSnapshot,
  type HbgSpecialAmmo,
  type MetaProfile,
  type StatusKey,
  statusSkillOverlay,
  weaponExpertPackFor,
  weaponSkillPriorityFor,
} from "@buildsmith/data";
import {
  type EquipmentCatalog,
  type GogmaFocus,
  type WeaponKind,
} from "@buildsmith/engine";

export type ElementKey =
  | "fire"
  | "water"
  | "thunder"
  | "ice"
  | "dragon"
  | "raw";

/**
 * What the weapon is built around: raw, one of the five elements, or one of
 * the four statuses (poison / paralysis / sleep / blast).
 */
export type ObjectiveKey = ElementKey | StatusKey;

export type { StatusKey };

const ELEMENT_SKILL_NAMES: Record<Exclude<ElementKey, "raw">, string> = {
  fire: "Fire Attack",
  water: "Water Attack",
  thunder: "Thunder Attack",
  ice: "Ice Attack",
  dragon: "Dragon Attack",
};

export function findSkillIdByName(
  catalog: EquipmentCatalog,
  name: string,
): number | undefined {
  for (const skill of catalog.skills.values()) {
    if (skill.name === name) return skill.id;
  }
  return undefined;
}

/**
 * Elemental skills (Crit Element, Element Attack, etc.) only when the build
 * actually deals element damage — not Raw, not Gunlance (shelling is raw),
 * not LBG/HBG Attack/Affinity Focus (physical Normal/Pierce/Spread tables),
 * and not LS Attack/Affinity Focus (raw / element-flavored — Crit Element only on Element Focus).
 */
export function wantsElementSkills(
  element: ObjectiveKey,
  weaponKind: WeaponKind = "bow",
  gogmaFocus?: GogmaFocus,
): boolean {
  if (element === "raw" || isStatusKey(element)) return false;
  // GL damage is overwhelmingly shelling (raw); only the Element Attack gem survives (expert pack).
  if (weaponKind === "gunlance") return false;
  if (
    (weaponKind === "light-bowgun" ||
      weaponKind === "heavy-bowgun" ||
      weaponKind === "long-sword") &&
    gogmaFocus !== undefined &&
    gogmaFocus !== "element"
  ) {
    return false;
  }
  return true;
}

/**
 * Status (poison / paralysis / sleep / blast) skills apply to every weapon but
 * Gunlance, whose damage is shelling (raw) — same rule as elements.
 */
export function wantsStatusSkills(
  objective: ObjectiveKey,
  weaponKind: WeaponKind = "bow",
): objective is StatusKey {
  return isStatusKey(objective) && weaponKind !== "gunlance";
}

function isElementKey(
  objective: ObjectiveKey,
): objective is Exclude<ElementKey, "raw"> {
  return objective !== "raw" && !isStatusKey(objective);
}

/**
 * Default element/monster targets = weapon skill priority baseline
 * (ADR 0009) + optional Element Attack overlay.
 */
export type ResolvedSkillTarget = {
  skillId: number;
  weight: number;
  usefulLevel?: number;
  /** Hard floor from the weapon expert pack (e.g. Gunlance Artillery 3). */
  minLevel?: number;
};

/** UI priority row after Focus + HBG special overlays are merged in. */
export type PriorityDisplayRow = {
  rank: number;
  skillName: string;
  weight: number;
  role: string;
  usefulLevel?: number;
  minLevel?: number;
};

/** Stamp the weapon pack's hard floors onto resolved targets (by skill id). */
function applyFloorsToTargets(
  catalog: EquipmentCatalog,
  weaponKind: WeaponKind,
  targets: ResolvedSkillTarget[],
): ResolvedSkillTarget[] {
  const floors = weaponExpertPackFor(weaponKind)?.minLevels;
  if (!floors) return targets;
  for (const [name, min] of Object.entries(floors)) {
    const id = findSkillIdByName(catalog, name);
    const t = targets.find((x) => x.skillId === id);
    if (!t) continue;
    t.minLevel = min;
    if (t.usefulLevel !== undefined && t.usefulLevel < min) t.usefulLevel = min;
  }
  return targets;
}

/**
 * Baseline priorities + Gogma Focus ammo overlay + HBG ignition overlay,
 * re-ranked by effective weight so Wyvernblast shows Artillery on top.
 */
export function effectivePriorityRows(
  weaponKind: WeaponKind,
  element: ObjectiveKey,
  gogmaFocus: GogmaFocus,
  hbgSpecialAmmo?: HbgSpecialAmmo,
): PriorityDisplayRow[] {
  const profile = weaponSkillPriorityFor(weaponKind);
  if (!profile) return [];

  const includeElement = wantsElementSkills(element, weaponKind, gogmaFocus);
  const stripSpecial =
    weaponKind === "heavy-bowgun" &&
    (hbgSpecialAmmo === undefined || hbgSpecialAmmo === "none");

  const map = new Map<string, PriorityDisplayRow>();
  for (const t of profile.priorities) {
    if (!includeElement && t.role === "element") continue;
    if (gogmaFocus && BASELINE_AMMO_SKILL_NAMES.has(t.skillName)) continue;
    if (stripSpecial && HBG_SPECIAL_AMMO_SKILL_NAMES.has(t.skillName)) {
      continue;
    }
    const row: PriorityDisplayRow = {
      rank: t.rank,
      skillName: t.skillName,
      weight: t.weight,
      role: t.role,
    };
    if (t.usefulLevel !== undefined) row.usefulLevel = t.usefulLevel;
    map.set(t.skillName, row);
  }

  const bump = (
    skillName: string,
    weight: number,
    role: string,
    opts?: { replace?: boolean; usefulLevel?: number },
  ) => {
    const existing = map.get(skillName);
    if (existing) {
      if (opts?.replace || weight >= existing.weight) {
        existing.weight = weight;
        if (opts?.usefulLevel !== undefined) {
          existing.usefulLevel = opts.usefulLevel;
        }
        if (role === "weapon") existing.role = "weapon";
      } else if (
        opts?.usefulLevel !== undefined &&
        existing.usefulLevel === undefined
      ) {
        existing.usefulLevel = opts.usefulLevel;
      }
      return;
    }
    const row: PriorityDisplayRow = {
      rank: 99,
      skillName,
      weight,
      role,
    };
    if (opts?.usefulLevel !== undefined) row.usefulLevel = opts.usefulLevel;
    map.set(skillName, row);
  };

  for (const t of ammoSkillOverlayForGogmaFocus(weaponKind, gogmaFocus)) {
    bump(t.skillName, t.weight, "weapon", {
      replace: true,
      ...(t.usefulLevel !== undefined ? { usefulLevel: t.usefulLevel } : {}),
    });
  }
  if (!includeElement) {
    for (const t of weaponExpertPackFor(weaponKind)?.rawOverlay ?? []) {
      bump(t.skillName, t.weight, map.get(t.skillName)?.role ?? "core", {
        replace: true,
        ...(t.usefulLevel !== undefined ? { usefulLevel: t.usefulLevel } : {}),
      });
    }
  }
  if (wantsStatusSkills(element, weaponKind)) {
    for (const t of statusSkillOverlay(element, weaponKind)) {
      bump(t.skillName, t.weight, "core", {
        replace: true,
        usefulLevel: t.usefulLevel,
      });
    }
    // Status replaces the element on the weapon: no Critical Element / Attack.
    for (const name of [
      ...STATUS_DROPPED_SKILL_NAMES,
      ...statusExtraDroppedSkills(weaponKind),
    ]) {
      map.delete(name);
    }
  }
  if (
    weaponKind === "heavy-bowgun" &&
    hbgSpecialAmmo &&
    hbgSpecialAmmo !== "none"
  ) {
    for (const t of hbgSpecialAmmoOverlay(hbgSpecialAmmo)) {
      bump(t.skillName, t.weight, "weapon", {
        replace: true,
        ...(t.usefulLevel !== undefined ? { usefulLevel: t.usefulLevel } : {}),
      });
    }
  }

  for (const [name, min] of Object.entries(
    weaponExpertPackFor(weaponKind)?.minLevels ?? {},
  )) {
    const row = map.get(name);
    if (!row) continue;
    row.minLevel = min;
    if (row.usefulLevel !== undefined && row.usefulLevel < min) {
      row.usefulLevel = min;
    }
  }

  return [...map.values()]
    .sort(
      (a, b) => b.weight - a.weight || a.skillName.localeCompare(b.skillName),
    )
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

export function targetsForElement(
  catalog: EquipmentCatalog,
  element: ObjectiveKey,
  weaponKind: WeaponKind = "bow",
  gogmaFocus?: GogmaFocus,
  hbgSpecialAmmo?: HbgSpecialAmmo,
): ResolvedSkillTarget[] {
  const targets: ResolvedSkillTarget[] = [];
  const includeElement = wantsElementSkills(element, weaponKind, gogmaFocus);
  const stripSpecial =
    weaponKind === "heavy-bowgun" && hbgSpecialAmmo === "none";
  const push = (
    name: string,
    weight: number,
    opts?: { replace?: boolean; usefulLevel?: number },
  ) => {
    const id = findSkillIdByName(catalog, name);
    if (id === undefined) return;
    const existing = targets.find((t) => t.skillId === id);
    if (existing) {
      if (opts?.replace || weight > existing.weight) existing.weight = weight;
      if (opts?.usefulLevel !== undefined) {
        existing.usefulLevel = opts.usefulLevel;
      }
      return;
    }
    const row: ResolvedSkillTarget = { skillId: id, weight };
    if (opts?.usefulLevel !== undefined) row.usefulLevel = opts.usefulLevel;
    targets.push(row);
  };

  const eleAttack = weaponExpertPackFor(weaponKind)?.elementAttack;
  if (
    isElementKey(element) &&
    (includeElement || eleAttack?.withoutElementSkills === true)
  ) {
    push(ELEMENT_SKILL_NAMES[element], eleAttack?.weight ?? 3, {
      usefulLevel: eleAttack?.usefulLevel ?? 3,
    });
  }

  const profile = weaponSkillPriorityFor(weaponKind);
  if (profile) {
    for (const t of [...profile.priorities].sort((a, b) => a.rank - b.rank)) {
      if (!includeElement && t.role === "element") continue;
      // Baseline ammo stand-ins yield to Focus overlay when present.
      if (gogmaFocus && BASELINE_AMMO_SKILL_NAMES.has(t.skillName)) {
        continue;
      }
      // Pure Spread / Pure Elemental: no Artillery / SAB / Focus package.
      if (stripSpecial && HBG_SPECIAL_AMMO_SKILL_NAMES.has(t.skillName)) {
        continue;
      }
      push(t.skillName, t.weight, {
        ...(t.usefulLevel !== undefined
          ? { usefulLevel: t.usefulLevel }
          : {}),
      });
    }
  }

  if (gogmaFocus) {
    for (const t of ammoSkillOverlayForGogmaFocus(weaponKind, gogmaFocus)) {
      push(t.skillName, t.weight, {
        replace: true,
        ...(t.usefulLevel !== undefined ? { usefulLevel: t.usefulLevel } : {}),
      });
    }
  }

  if (!includeElement) {
    for (const t of weaponExpertPackFor(weaponKind)?.rawOverlay ?? []) {
      push(t.skillName, t.weight, {
        replace: true,
        ...(t.usefulLevel !== undefined ? { usefulLevel: t.usefulLevel } : {}),
      });
    }
  }

  if (wantsStatusSkills(element, weaponKind)) {
    for (const t of statusSkillOverlay(element, weaponKind)) {
      push(t.skillName, t.weight, {
        replace: true,
        usefulLevel: t.usefulLevel,
      });
    }
    // Status replaces the element on the weapon: no Critical Element / Attack.
    const dropped = new Set(
      [...STATUS_DROPPED_SKILL_NAMES, ...statusExtraDroppedSkills(weaponKind)]
        .map((name) => findSkillIdByName(catalog, name))
        .filter((id): id is number => id !== undefined),
    );
    for (let i = targets.length - 1; i >= 0; i--) {
      if (dropped.has(targets[i]!.skillId)) targets.splice(i, 1);
    }
  }

  if (weaponKind === "heavy-bowgun" && hbgSpecialAmmo && hbgSpecialAmmo !== "none") {
    for (const t of hbgSpecialAmmoOverlay(hbgSpecialAmmo)) {
      push(t.skillName, t.weight, {
        replace: true,
        ...(t.usefulLevel !== undefined ? { usefulLevel: t.usefulLevel } : {}),
      });
    }
  }
  return applyFloorsToTargets(catalog, weaponKind, targets);
}

export function targetsFromMetaProfile(
  catalog: EquipmentCatalog,
  profile: MetaProfile,
): ResolvedSkillTarget[] {
  const targets: ResolvedSkillTarget[] = [];
  for (const t of profile.targets) {
    const id = findSkillIdByName(catalog, t.skillName);
    if (id === undefined) continue;
    const row: ResolvedSkillTarget = { skillId: id, weight: t.weight };
    if (t.usefulLevel !== undefined) row.usefulLevel = t.usefulLevel;
    targets.push(row);
  }
  return applyFloorsToTargets(catalog, profile.weaponKind, targets);
}

/** Prefer the monster's highest elemental weakness star rating. */
export function elementFromMonster(
  snapshot: GameSnapshot,
  monsterId: number,
): ElementKey {
  const monster = snapshot.monsters.find((m) => m.id === monsterId);
  if (!monster?.weaknesses) return "raw";

  let best: ElementKey = "raw";
  let bestLevel = -1;
  for (const w of monster.weaknesses) {
    const row = w as { kind?: string; element?: string; level?: number };
    if (row.kind !== "element" || !row.element) continue;
    const level = row.level ?? 0;
    if (level > bestLevel && row.element in ELEMENT_SKILL_NAMES) {
      bestLevel = level;
      best = row.element as Exclude<ElementKey, "raw">;
    }
  }
  return best;
}

export type PartWeight = { partKind: string; weight: number };

/** Default part weights from pierce (or plugin damageType) hitzones, normalized. */
export function defaultPartWeights(
  snapshot: GameSnapshot,
  monsterId: number,
  damageType: "slash" | "blunt" | "pierce" = "pierce",
): PartWeight[] {
  const monster = snapshot.monsters.find((m) => m.id === monsterId);
  if (!monster) return [];
  const rows = monster.parts.map((p) => ({
    partKind: p.kind,
    weight: Math.max(0, p.multipliers[damageType] ?? 0),
  }));
  const sum = rows.reduce((n, r) => n + r.weight, 0);
  if (sum <= 0) {
    const even = 1 / Math.max(rows.length, 1);
    return rows.map((r) => ({ partKind: r.partKind, weight: even }));
  }
  return rows.map((r) => ({
    partKind: r.partKind,
    weight: Number((r.weight / sum).toFixed(4)),
  }));
}

/**
 * "Alcanzable razonable": same gear pool as ideal (incl. Gogma tops), but only
 * craftable talismans — no RNG multi-skill charm assumption.
 */
export function reachableCatalog(
  catalog: EquipmentCatalog,
  _snapshot: GameSnapshot,
): EquipmentCatalog {
  return {
    skills: catalog.skills,
    decorations: catalog.decorations,
    armor: catalog.armor,
    weapons: catalog.weapons,
    charms: new Map(
      [...catalog.charms.entries()].filter(([, c]) => !c.random),
    ),
  };
}
