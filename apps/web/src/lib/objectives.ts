import type { GameSnapshot, MetaProfile } from "@buildsmith/data";
import {
  getPlugin,
  type EquipmentCatalog,
  type WeaponKind,
} from "@buildsmith/engine";

export type ElementKey =
  | "fire"
  | "water"
  | "thunder"
  | "ice"
  | "dragon"
  | "raw";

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

export function targetsForElement(
  catalog: EquipmentCatalog,
  element: ElementKey,
  weaponKind: WeaponKind = "bow",
): Array<{ skillId: number; weight: number }> {
  const attack = findSkillIdByName(catalog, "Attack Boost");
  const crit = findSkillIdByName(catalog, "Critical Eye");
  const targets: Array<{ skillId: number; weight: number }> = [];

  if (element !== "raw") {
    const ele = findSkillIdByName(catalog, ELEMENT_SKILL_NAMES[element]);
    if (ele !== undefined) targets.push({ skillId: ele, weight: 3 });
  }
  if (attack !== undefined) targets.push({ skillId: attack, weight: 2 });
  if (crit !== undefined) targets.push({ skillId: crit, weight: 1 });

  const plugin = getPlugin(weaponKind);
  for (const name of plugin?.preferredSkillNames ?? []) {
    const id = findSkillIdByName(catalog, name);
    if (id !== undefined && !targets.some((t) => t.skillId === id)) {
      targets.push({ skillId: id, weight: 1 });
    }
  }
  return targets;
}

export function targetsFromMetaProfile(
  catalog: EquipmentCatalog,
  profile: MetaProfile,
): Array<{ skillId: number; weight: number }> {
  const targets: Array<{ skillId: number; weight: number }> = [];
  for (const t of profile.targets) {
    const id = findSkillIdByName(catalog, t.skillName);
    if (id !== undefined) targets.push({ skillId: id, weight: t.weight });
  }
  return targets;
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
 * "Alcanzable razonable": exclude Artian/Gogma (series null in mhdb) and RNG charms.
 * Rarity threshold itself is NOT applied — marked NO VERIFICADO in UI (ADR 0002).
 */
export function reachableCatalog(
  catalog: EquipmentCatalog,
  snapshot: GameSnapshot,
): EquipmentCatalog {
  const excludedWeaponIds = new Set(
    snapshot.weapons.filter((w) => w.series == null).map((w) => w.id),
  );

  return {
    skills: catalog.skills,
    decorations: catalog.decorations,
    armor: catalog.armor,
    weapons: new Map(
      [...catalog.weapons.entries()].filter(
        ([id]) => !excludedWeaponIds.has(id),
      ),
    ),
    charms: new Map(
      [...catalog.charms.entries()].filter(([, c]) => !c.random),
    ),
  };
}
