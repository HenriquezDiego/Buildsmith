import type {
  ArmorDef,
  CharmDef,
  DecorationDef,
  EquipmentCatalog,
  SkillDef,
  SkillIconKind,
  WeaponDef,
} from "./types.js";
import type {
  ArmorSlot,
  GogmaFocus,
  SkillKind,
  WeaponKind,
} from "../domain/types.js";

const SKILL_ICON_KINDS = new Set<string>([
  "affinity",
  "attack",
  "defense",
  "element",
  "gathering",
  "group",
  "handicraft",
  "health",
  "item",
  "offense",
  "ranged",
  "set",
  "stamina",
  "utility",
]);

function asSkillIconKind(kind: string | undefined): SkillIconKind | undefined {
  if (!kind || !SKILL_ICON_KINDS.has(kind)) return undefined;
  return kind as SkillIconKind;
}

/** Duck-typed mhdb snapshot fields the mapper needs (avoids hard dep on Zod). */
export type MhdbSnapshotLike = {
  skills: ReadonlyArray<{
    id: number;
    name: string;
    kind: string;
    icon?: { kind?: string } | null;
    ranks: ReadonlyArray<{
      level: number;
      setPiecesRequired?: number | null | undefined;
    }>;
  }>;
  weapons: ReadonlyArray<{
    id: number;
    name: string;
    kind: string;
    slots: readonly number[];
    skills: ReadonlyArray<{ level: number; skill: { id: number } }>;
    series?: { id: number } | null;
    rarity?: number;
    affinity?: number;
    coatings?: readonly string[];
    ammo?: ReadonlyArray<{
      kind: string;
      level: number;
      capacity: number;
      rapid?: boolean;
    }>;
    shell?: string | null;
    shellLevel?: number | null;
  }>;
  armor: ReadonlyArray<{
    id: number;
    name: string;
    kind: string;
    rarity?: number;
    slots: readonly number[];
    skills: ReadonlyArray<{ level: number; skill: { id: number } }>;
    armorSet?: { id: number } | null;
  }>;
  decorations: ReadonlyArray<{
    id: number;
    name: string;
    slot: number;
    kind: "weapon" | "armor";
    skills: ReadonlyArray<{ level: number; skill: { id: number } }>;
  }>;
  charms: ReadonlyArray<{
    id: number;
    random?: boolean;
    ranks: ReadonlyArray<{
      name: string;
      level: number;
      skills: ReadonlyArray<{ level: number; skill: { id: number } }>;
      // slots not always present on charm ranks in API
    }>;
  }>;
};

function asSkillKind(kind: string): SkillKind {
  if (kind === "armor" || kind === "weapon" || kind === "set" || kind === "group") {
    return kind;
  }
  throw new Error(`unknown skill kind: ${kind}`);
}

function asWeaponKind(kind: string): WeaponKind {
  return kind as WeaponKind;
}

function asArmorSlot(kind: string): ArmorSlot {
  return kind as ArmorSlot;
}

/**
 * Gogma Focus from mhdb affinity on the three rows of each Gogma name.
 * Verified against all 14 Gogma weapon groups in mhdb + wiki Focus tables:
 * Attack −10, Affinity +15, Element 0.
 */
export function gogmaFocusFromAffinity(
  affinity: number | undefined,
  isGogma: boolean,
): GogmaFocus | undefined {
  if (!isGogma || affinity === undefined) return undefined;
  if (affinity === -10) return "attack";
  if (affinity === 15) return "affinity";
  if (affinity === 0) return "element";
  return undefined;
}

/**
 * Maps an mhdb-shaped snapshot into the engine catalog.
 * Source: wilds.mhdb.io field shapes (consulted 2026-11-26).
 */
export function catalogFromSnapshot(snapshot: MhdbSnapshotLike): EquipmentCatalog {
  const skills = new Map<number, SkillDef>();
  for (const s of snapshot.skills) {
    const iconKind = asSkillIconKind(s.icon?.kind);
    skills.set(s.id, {
      id: s.id,
      name: s.name,
      kind: asSkillKind(s.kind),
      ranks: s.ranks.map((r) => ({
        level: r.level,
        setPiecesRequired: r.setPiecesRequired ?? null,
      })),
      ...(iconKind ? { iconKind } : {}),
    });
  }

  // Gogma finals share one name across 3 element-focus rows; base Artian R8 names are unique.
  const artianFinalNameCounts = new Map<string, number>();
  for (const w of snapshot.weapons) {
    if (w.series != null) continue;
    if ((w.rarity ?? 0) < 8) continue;
    artianFinalNameCounts.set(
      w.name,
      (artianFinalNameCounts.get(w.name) ?? 0) + 1,
    );
  }

  const weapons = new Map<number, WeaponDef>();
  for (const w of snapshot.weapons) {
    const seriesId = w.series?.id ?? null;
    const isArtian = w.series == null;
    const isGogma =
      isArtian &&
      (w.rarity ?? 0) >= 8 &&
      (artianFinalNameCounts.get(w.name) ?? 0) > 1;
    const gogmaFocus = gogmaFocusFromAffinity(w.affinity, isGogma);
    const weapon: WeaponDef = {
      id: w.id,
      name: w.name,
      kind: asWeaponKind(w.kind),
      slots: w.slots,
      skills: w.skills.map((g) => ({
        skillId: g.skill.id,
        level: g.level,
      })),
      isArtian,
      ...(isGogma ? { isGogma: true } : {}),
      ...(gogmaFocus ? { gogmaFocus } : {}),
      ...(w.coatings?.length ? { coatings: [...w.coatings] } : {}),
      ...(w.ammo?.length
        ? {
            ammo: w.ammo.map((a) => ({
              kind: a.kind,
              level: a.level,
              capacity: a.capacity,
              ...(a.rapid !== undefined ? { rapid: a.rapid } : {}),
            })),
          }
        : {}),
      ...(w.shell ? { shell: w.shell } : {}),
      ...(w.shellLevel != null ? { shellLevel: w.shellLevel } : {}),
      seriesId,
    };
    if (w.rarity !== undefined) weapon.rarity = w.rarity;
    weapons.set(w.id, weapon);
  }

  const armor = new Map<number, ArmorDef>();
  for (const a of snapshot.armor) {
    const def: ArmorDef = {
      id: a.id,
      name: a.name,
      kind: asArmorSlot(a.kind),
      slots: a.slots,
      skills: a.skills.map((g) => ({
        skillId: g.skill.id,
        level: g.level,
      })),
      armorSetId: a.armorSet?.id ?? null,
      transcendenceSlots: null,
    };
    if (a.rarity !== undefined) def.rarity = a.rarity;
    armor.set(a.id, def);
  }

  const decorations = new Map<number, DecorationDef>();
  for (const d of snapshot.decorations) {
    decorations.set(d.id, {
      id: d.id,
      name: d.name,
      slot: d.slot,
      kind: d.kind,
      skills: d.skills.map((g) => ({
        skillId: g.skill.id,
        level: g.level,
      })),
    });
  }

  const charms = new Map<number, CharmDef>();
  for (const c of snapshot.charms) {
    const best =
      [...c.ranks].sort((a, b) => b.level - a.level)[0] ?? c.ranks[0];
    charms.set(c.id, {
      id: c.id,
      name: best?.name ?? `Charm ${c.id}`,
      random: c.random === true,
      skills:
        best?.skills.map((g) => ({
          skillId: g.skill.id,
          level: g.level,
        })) ?? [],
      slots: [],
    });
  }

  return { skills, weapons, armor, decorations, charms };
}
