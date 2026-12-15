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
import { localizedName, type LocaleDisplay } from "./locale-names";

/** Skill grant on a piece or jewel (for icons + level). */
export type PieceSkillView = {
  skillId: number;
  /** Localized display name. */
  name: string;
  /** English mhdb name — wiki icon lookup. */
  nameEn: string;
  level: number;
  kind: string;
  iconKind?: SkillIconKind;
};

export type JewelView = {
  id: number;
  name: string;
  slot: number;
  /** Structured grants for UI icons (same shape as piece innate skills). */
  skills: PieceSkillView[];
  /** Flat label kept for tests / compact fallbacks. */
  skillLabel: string;
  /** Reachable-mode comfort/utility jewel — highlighted as swappable. */
  comfort?: boolean;
};

export type SlotView = {
  key: string;
  labelKey: string;
  name: string;
  /** mhdb rarity (weapon/armor); absent for charms. */
  rarity?: number;
  /** True when "assume transcendence" upgraded this piece's slots (game shows a "+"). */
  transcended?: boolean;
  /** Hole sizes, largest → smallest (game order). */
  slots: number[];
  /** Parallel to slots — deco id in that hole, or undefined if empty. */
  filled: (number | undefined)[];
  /** Parallel to slots — true when that hole holds a reserved comfort pick. */
  comfortFilled: boolean[];
  /** Skills built into the piece (not from jewels). */
  innateSkills: PieceSkillView[];
  /** Jewels in the same large→small hole order as `slots` / `filled`. */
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
  nameEn: string;
  level: number;
  max: number;
  kind: string;
  iconKind?: SkillIconKind;
  setPiecesRequired: number | null;
};

export type LoadoutLocaleOptions = {
  assumeTranscendence?: boolean;
  locale?: LocaleDisplay;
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

function jewelViewFor(
  decoId: number,
  catalog: EquipmentCatalog,
  comfortLeft: number[],
  locale?: LocaleDisplay,
): JewelView {
  const deco = catalog.decorations.get(decoId);
  const skills = innateSkillsFor(deco?.skills ?? [], catalog, locale);
  const skillLabel = skills.map((s) => `${s.name} ${s.level}`).join(", ");
  const comfort = takeComfortMark(decoId, comfortLeft);
  const english = deco?.name ?? `#${decoId}`;
  return {
    id: decoId,
    name: localizedName(locale, "decorations", decoId, english),
    slot: deco?.slot ?? 0,
    skills,
    skillLabel,
    ...(comfort ? { comfort: true } : {}),
  };
}

/**
 * Place jewels onto holes (largest jewel → smallest fitting hole), then
 * present holes large → small like the in-game equipment panel.
 */
export function orderPieceDecorations(
  slots: readonly number[],
  decoIds: readonly number[],
  catalog: EquipmentCatalog,
  comfortLeft: number[],
  locale?: LocaleDisplay,
): {
  slots: number[];
  filled: (number | undefined)[];
  comfortFilled: boolean[];
  jewels: JewelView[];
} {
  const holes: { size: number; decoId?: number }[] = slots.map((size) => ({
    size,
  }));

  const pending = decoIds.map((id) => ({
    id,
    need: catalog.decorations.get(id)?.slot ?? 0,
  }));
  pending.sort((a, b) => b.need - a.need || a.id - b.id);

  const placed = new Set<number>();
  for (const deco of pending) {
    let bestIdx = -1;
    let bestSize = Infinity;
    for (let i = 0; i < holes.length; i++) {
      const h = holes[i]!;
      if (h.decoId !== undefined) continue;
      if (h.size < deco.need) continue;
      if (h.size < bestSize) {
        bestSize = h.size;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) continue;
    holes[bestIdx]!.decoId = deco.id;
    placed.add(deco.id);
  }

  holes.sort((a, b) => b.size - a.size);

  const outSlots = holes.map((h) => h.size);
  const filled = holes.map((h) => h.decoId);
  const jewels: JewelView[] = [];
  const comfortFilled: boolean[] = [];

  for (const h of holes) {
    if (h.decoId === undefined) {
      comfortFilled.push(false);
      continue;
    }
    const jewel = jewelViewFor(h.decoId, catalog, comfortLeft, locale);
    jewels.push(jewel);
    comfortFilled.push(jewel.comfort === true);
  }

  // Valid builds shouldn't leave orphans; keep them visible if they appear.
  for (const id of decoIds) {
    if (placed.has(id)) continue;
    jewels.push(jewelViewFor(id, catalog, comfortLeft, locale));
  }

  return { slots: outSlots, filled, comfortFilled, jewels };
}

function innateSkillsFor(
  grants: readonly { skillId: number; level: number }[],
  catalog: EquipmentCatalog,
  locale?: LocaleDisplay,
): PieceSkillView[] {
  return grants.map((g) => {
    const def = catalog.skills.get(g.skillId);
    const nameEn = def?.name ?? `#${g.skillId}`;
    return {
      skillId: g.skillId,
      nameEn,
      name: localizedName(locale, "skills", g.skillId, nameEn),
      level: g.level,
      kind: def?.kind ?? "unknown",
      ...(def?.iconKind ? { iconKind: def.iconKind } : {}),
    };
  });
}

export function buildEquipmentRows(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
  options?: LoadoutLocaleOptions,
): SlotView[] {
  const b = scored.build;
  const locale = options?.locale;
  const weapon = catalog.weapons.get(b.weaponId);
  const rule = TRANSCENDENCE_PROFILE.slotUpgradeRule;
  const assume = options?.assumeTranscendence === true && rule !== undefined;

  // Consumed as we walk rows so each comfort placement marks once.
  const comfortLeft = [...(b.comfortDecorationIds ?? [])];

  const weaponDecos = orderPieceDecorations(
    weapon?.slots ?? [],
    decoIdsFor(b, "weapon"),
    catalog,
    comfortLeft,
    locale,
  );
  const weaponEnglish = weapon?.name ?? `#${b.weaponId}`;
  const rows: SlotView[] = [
    {
      key: "weapon",
      labelKey: "loadout.primary",
      name: localizedName(locale, "weapons", b.weaponId, weaponEnglish),
      ...(weapon?.rarity !== undefined ? { rarity: weapon.rarity } : {}),
      slots: weaponDecos.slots,
      filled: weaponDecos.filled,
      comfortFilled: weaponDecos.comfortFilled,
      innateSkills: innateSkillsFor(weapon?.skills ?? [], catalog, locale),
      jewels: weaponDecos.jewels,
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
    const transcended =
      assume &&
      piece !== undefined &&
      slots.join(",") !== baseSlots.join(",");
    const filledIds = id !== undefined ? decoIdsFor(b, slot) : [];
    const ordered = orderPieceDecorations(
      slots,
      filledIds,
      catalog,
      comfortLeft,
      locale,
    );
    const pieceEnglish = piece?.name ?? "—";
    rows.push({
      key: slot,
      labelKey: `loadout.${slot}`,
      name:
        id !== undefined
          ? localizedName(locale, "armor", id, pieceEnglish)
          : pieceEnglish,
      ...(piece?.rarity !== undefined ? { rarity: piece.rarity } : {}),
      ...(transcended ? { transcended: true } : {}),
      slots: ordered.slots,
      filled: ordered.filled,
      comfortFilled: ordered.comfortFilled,
      innateSkills: innateSkillsFor(piece?.skills ?? [], catalog, locale),
      jewels: ordered.jewels,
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
      return locale?.locale === "es" ? "Talismán RNG" : "RNG Charm";
    }
    if (b.charmId !== undefined) {
      const english = catalog.charms.get(b.charmId)?.name ?? `#${b.charmId}`;
      return localizedName(locale, "charms", b.charmId, english);
    }
    return "—";
  })();

  const charmSlots = (() => {
    if (b.pins?.charm) {
      // UI slot icons use sizes only; packing already respected weapon/armor kind.
      return b.pins.charm.slots.map((s) => s.size);
    }
    if (b.charmId !== undefined) {
      return [...(catalog.charms.get(b.charmId)?.slots ?? [])];
    }
    return [];
  })();

  const charmDecos = orderPieceDecorations(
    charmSlots,
    b.charmDecorationIds ?? [],
    catalog,
    comfortLeft,
    locale,
  );

  rows.push({
    key: "charm",
    labelKey: "loadout.talisman",
    name: charmName,
    slots: charmDecos.slots,
    filled: charmDecos.filled,
    comfortFilled: charmDecos.comfortFilled,
    innateSkills: innateSkillsFor(charmGrants, catalog, locale),
    jewels: charmDecos.jewels,
  });

  return rows;
}

/** Flat jewel list for the whole loadout (weapon + armor). */
export function buildJewelList(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
  options?: LoadoutLocaleOptions,
): JewelView[] {
  return buildEquipmentRows(scored, catalog, options).flatMap((r) => r.jewels);
}

export function buildGogmaView(
  scored: ScoredBuild,
  catalog: EquipmentCatalog,
  locale?: LocaleDisplay,
): GogmaView | null {
  const g = scored.build.pins?.gogma;
  const weapon = catalog.weapons.get(scored.build.weaponId);
  const focus = weapon?.gogmaFocus ?? null;
  if (!g && !focus) return null;
  const setEnglish =
    g?.setSkillId !== undefined
      ? (catalog.skills.get(g.setSkillId)?.name ?? `#${g.setSkillId}`)
      : "—";
  const groupEnglish =
    g?.groupSkillId !== undefined
      ? (catalog.skills.get(g.groupSkillId)?.name ?? `#${g.groupSkillId}`)
      : "—";
  return {
    setName:
      g?.setSkillId !== undefined
        ? localizedName(locale, "skills", g.setSkillId, setEnglish)
        : "—",
    groupName:
      g?.groupSkillId !== undefined
        ? localizedName(locale, "skills", g.groupSkillId, groupEnglish)
        : "—",
    setLevel:
      g?.setSkillId !== undefined
        ? (scored.skills.find((s) => s.skillId === g.setSkillId)?.level ?? 0)
        : 0,
    groupLevel:
      g?.groupSkillId !== undefined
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
  locale?: LocaleDisplay,
): { regular: SkillBarView[]; setGroup: SkillBarView[] } {
  const regular: SkillBarView[] = [];
  const setGroup: SkillBarView[] = [];

  for (const row of scored.skills) {
    if (row.level <= 0) continue;
    const def = catalog.skills.get(row.skillId);
    const max = def ? maxSkillLevel(def) : row.level;
    const activeRank = def?.ranks.find((r) => r.level === row.level);
    const nameEn = def?.name ?? `#${row.skillId}`;
    const view: SkillBarView = {
      skillId: row.skillId,
      nameEn,
      name: localizedName(locale, "skills", row.skillId, nameEn),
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
