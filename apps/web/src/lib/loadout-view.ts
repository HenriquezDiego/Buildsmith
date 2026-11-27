import {
  TRANSCENDENCE_PROFILE,
  gogmaFocusLabel,
  gogmaFocusMechanicSummary,
  reinforcementLabel,
  reinforcementValue,
  type GameSnapshot,
} from "@buildsmith/data";
import {
  ARMOR_SLOTS,
  maxSkillLevel,
  predictTranscendenceSlots,
  type EquipmentCatalog,
  type GogmaFocus,
  type ScoredBuild,
  type SkillIconKind,
} from "@buildsmith/engine";

export type JewelView = {
  id: number;
  name: string;
  slot: number;
  skillLabel: string;
  /** Reachable-mode comfort/utility jewel — highlighted as swappable. */
  comfort?: boolean;
};

/** Innate skill on a weapon / armor / charm piece (before decorations). */
export type PieceSkillView = {
  skillId: number;
  name: string;
  level: number;
  kind: string;
  iconKind?: SkillIconKind;
};

export type SlotView = {
  key: string;
  labelKey: string;
  name: string;
  slots: number[];
  filled: number[];
  /** Parallel to filled — true when that jewel is a reserved comfort pick. */
  comfortFilled: boolean[];
  /** Skills built into the piece (not from jewels). */
  innateSkills: PieceSkillView[];
  jewels: JewelView[];
};

export type GogmaView = {
  setName: string;
  groupName: string;
  setLevel: number;
  groupLevel: number;
  /** Attack / Affinity / Element Focus from the chosen Gogma weapon row. */
  focus: GogmaFocus | null;
  focusLabel: string | null;
  /** Coating or ammo summary from mhdb for that Focus row. */
  mechanic: string | null;
};

export type SkillBarView = {
  skillId: number;
  name: string;
  level: number;
  max: number;
  kind: string;
  iconKind?: SkillIconKind;
  setPiecesRequired: number | null;
};

export type StatusView = {
  attackDisplay: number | null;
  attackRaw: number | null;
  affinity: number | null;
  elementLabel: string | null;
  elementDisplay: number | null;
  defense: number | null;
  resists: {
    fire: number;
    water: number;
    thunder: number;
    ice: number;
    dragon: number;
  } | null;
  skillScore: number;
};

function decoIdsFor(
  build: ScoredBuild["build"],
  key: "weapon" | (typeof ARMOR_SLOTS)[number],
): number[] {
  if (key === "weapon") return [...build.weaponDecorationIds];
  return [...(build.armorDecorationIds[key] ?? [])];
}

function takeComfortMark(
  decoId: number,
  comfortLeft: number[],
): boolean {
  const idx = comfortLeft.indexOf(decoId);
  if (idx < 0) return false;
  comfortLeft.splice(idx, 1);
  return true;
}

function jewelsFor(
  decoIds: readonly number[],
  catalog: EquipmentCatalog,
  comfortLeft: number[],
): JewelView[] {
  return decoIds.map((id) => {
    const deco = catalog.decorations.get(id);
    const skillBits =
      deco?.skills
        .map((g) => {
          const name = catalog.skills.get(g.skillId)?.name ?? `#${g.skillId}`;
          return `${name} ${g.level}`;
        })
        .join(", ") ?? "";
    const comfort = takeComfortMark(id, comfortLeft);
    return {
      id,
      name: deco?.name ?? `#${id}`,
      slot: deco?.slot ?? 0,
      skillLabel: skillBits,
      ...(comfort ? { comfort: true } : {}),
    };
  });
}

function innateSkillsFor(
  grants: readonly { skillId: number; level: number }[],
  catalog: EquipmentCatalog,
): PieceSkillView[] {
  return grants.map((g) => {
    const def = catalog.skills.get(g.skillId);
    return {
      skillId: g.skillId,
      name: def?.name ?? `#${g.skillId}`,
      level: g.level,
      kind: def?.kind ?? "unknown",
      ...(def?.iconKind ? { iconKind: def.iconKind } : {}),
    };
  });
}

export function buildEquipmentRows(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
  options?: { assumeTranscendence?: boolean },
): SlotView[] {
  const b = scored.build;
  const weapon = catalog.weapons.get(b.weaponId);
  const rule = TRANSCENDENCE_PROFILE.slotUpgradeRule;
  const assume = options?.assumeTranscendence === true && rule !== undefined;

  // Consumed as we walk rows so each comfort placement marks once.
  const comfortLeft = [...(b.comfortDecorationIds ?? [])];

  const weaponFilled = decoIdsFor(b, "weapon");
  const weaponJewels = jewelsFor(weaponFilled, catalog, comfortLeft);
  const rows: SlotView[] = [
    {
      key: "weapon",
      labelKey: "loadout.primary",
      name: weapon?.name ?? `#${b.weaponId}`,
      slots: [...(weapon?.slots ?? [])],
      filled: weaponFilled,
      comfortFilled: weaponJewels.map((j) => j.comfort === true),
      innateSkills: innateSkillsFor(weapon?.skills ?? [], catalog),
      jewels: weaponJewels,
    },
  ];

  for (const slot of ARMOR_SLOTS) {
    const id = b.armor[slot];
    const piece = id !== undefined ? catalog.armor.get(id) : undefined;
    const baseSlots = [...(piece?.slots ?? [])];
    const slots =
      assume && piece
        ? predictTranscendenceSlots(baseSlots, piece.rarity, rule)
        : baseSlots;
    const filled = id !== undefined ? decoIdsFor(b, slot) : [];
    const jewels = jewelsFor(filled, catalog, comfortLeft);
    rows.push({
      key: slot,
      labelKey: `loadout.${slot}`,
      name: piece?.name ?? "—",
      slots,
      filled,
      comfortFilled: jewels.map((j) => j.comfort === true),
      innateSkills: innateSkillsFor(piece?.skills ?? [], catalog),
      jewels,
    });
  }

  const charmGrants = (() => {
    if (b.pins?.charm) return b.pins.charm.skills;
    if (b.charmId !== undefined) {
      return catalog.charms.get(b.charmId)?.skills ?? [];
    }
    return [];
  })();

  const charmName = (() => {
    if (b.pins?.charm) {
      // Ideal synthetic vs user pin — both use pins.charm.
      return "RNG Charm";
    }
    if (b.charmId !== undefined) {
      return catalog.charms.get(b.charmId)?.name ?? `#${b.charmId}`;
    }
    return "—";
  })();

  const charmSlots = (() => {
    if (b.pins?.charm) return [...b.pins.charm.slots];
    if (b.charmId !== undefined) {
      return [...(catalog.charms.get(b.charmId)?.slots ?? [])];
    }
    return [];
  })();

  const charmFilled = [...(b.charmDecorationIds ?? [])];
  const charmJewels = jewelsFor(charmFilled, catalog, comfortLeft);

  rows.push({
    key: "charm",
    labelKey: "loadout.talisman",
    name: charmName,
    slots: charmSlots,
    filled: charmFilled,
    comfortFilled: charmJewels.map((j) => j.comfort === true),
    innateSkills: innateSkillsFor(charmGrants, catalog),
    jewels: charmJewels,
  });

  return rows;
}

/** Flat jewel list for the whole loadout (weapon + armor). */
export function buildJewelList(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
  options?: { assumeTranscendence?: boolean },
): JewelView[] {
  return buildEquipmentRows(scored, catalog, options).flatMap((r) => r.jewels);
}

export function buildGogmaView(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
): GogmaView | null {
  const g = scored.build.pins?.gogma;
  const weapon = catalog.weapons.get(scored.build.weaponId);
  const focus = weapon?.gogmaFocus ?? null;
  if (!g && !focus) return null;
  return {
    setName: g
      ? (catalog.skills.get(g.setSkillId)?.name ?? `#${g.setSkillId}`)
      : "—",
    groupName: g
      ? (catalog.skills.get(g.groupSkillId)?.name ?? `#${g.groupSkillId}`)
      : "—",
    setLevel: g
      ? (scored.skills.find((s) => s.skillId === g.setSkillId)?.level ?? 0)
      : 0,
    groupLevel: g
      ? (scored.skills.find((s) => s.skillId === g.groupSkillId)?.level ?? 0)
      : 0,
    focus,
    focusLabel: focus ? gogmaFocusLabel(focus) : null,
    mechanic: weapon ? gogmaFocusMechanicSummary(weapon) : null,
  };
}

export type ReinforcementView = {
  label: string;
  detail: string | null;
};

/** Ideal/pinned Gogma reinforcement bonuses under the weapon (vertical list in UI). */
export function buildReinforcementViews(
  scored: ScoredBuild,
): ReinforcementView[] {
  const list = scored.build.pins?.reinforcements ?? [];
  return list.map((b) => {
    const value = reinforcementValue(b);
    let detail: string | null = null;
    if (value) {
      if (value.unit === "affinity-percent") detail = `+${value.value}%`;
      else if (value.unit === "ammo") detail = `+${value.value} ammo`;
      else if (value.unit === "sharpness") detail = `+${value.value} sharpness`;
      else detail = `+${value.value}`;
    }
    return { label: reinforcementLabel(b), detail };
  });
}

export function buildSkillBars(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
): { regular: SkillBarView[]; setGroup: SkillBarView[] } {
  const regular: SkillBarView[] = [];
  const setGroup: SkillBarView[] = [];

  for (const row of scored.skills) {
    if (row.level <= 0) continue;
    const def = catalog.skills.get(row.skillId);
    const max = def ? maxSkillLevel(def) : row.level;
    const activeRank = def?.ranks.find((r) => r.level === row.level);
    const view: SkillBarView = {
      skillId: row.skillId,
      name: def?.name ?? `#${row.skillId}`,
      level: row.level,
      max,
      kind: row.kind,
      ...(def?.iconKind ? { iconKind: def.iconKind } : {}),
      setPiecesRequired: activeRank?.setPiecesRequired ?? null,
    };
    if (row.kind === "set" || row.kind === "group") setGroup.push(view);
    else regular.push(view);
  }

  const byLevelThenName = (a: SkillBarView, b: SkillBarView) =>
    b.level - a.level || a.name.localeCompare(b.name);

  regular.sort(byLevelThenName);
  setGroup.sort(byLevelThenName);

  return { regular, setGroup };
}

export function buildStatusView(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
  snapshot: GameSnapshot | null,
): StatusView {
  const weaponSnap = snapshot?.weapons.find(
    (w) => w.id === scored.build.weaponId,
  );
  const special = weaponSnap?.specials?.[0] as
    | {
        kind?: string;
        element?: string;
        status?: string;
        damage?: { display?: number; raw?: number };
      }
    | undefined;

  let defense: number | null = 0;
  const resists = { fire: 0, water: 0, thunder: 0, ice: 0, dragon: 0 };
  let hasArmor = false;

  for (const slot of ARMOR_SLOTS) {
    const id = scored.build.armor[slot];
    if (id === undefined) continue;
    const piece = snapshot?.armor.find((a) => a.id === id);
    if (!piece) continue;
    hasArmor = true;
    defense += piece.defense?.max ?? piece.defense?.base ?? 0;
    resists.fire += piece.resistances.fire;
    resists.water += piece.resistances.water;
    resists.thunder += piece.resistances.thunder;
    resists.ice += piece.resistances.ice;
    resists.dragon += piece.resistances.dragon;
  }

  let elementLabel: string | null = null;
  if (special?.kind === "element" && special.element) {
    elementLabel = special.element;
  } else if (special?.kind === "status" && special.status) {
    elementLabel = special.status;
  }

  return {
    attackDisplay: weaponSnap?.damage.display ?? null,
    attackRaw: weaponSnap?.damage.raw ?? null,
    affinity: weaponSnap?.affinity ?? null,
    elementLabel,
    elementDisplay: special?.damage?.display ?? null,
    defense: hasArmor ? defense : null,
    resists: hasArmor ? resists : null,
    skillScore: scored.score,
  };
}
