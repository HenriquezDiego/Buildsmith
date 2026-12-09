import type { GogmaFocus } from "@buildsmith/engine";
import {
  bowgunCustomizationPoolFor,
  type BowgunCustomizationPool,
  type BowgunModId,
  type BowgunSpecialId,
} from "./bowgun-customization-pools.js";
import type { HbgSpecialAmmo } from "./hbg-special-ammo.js";

/**
 * Picks Customize Bowgun recommendations from the *weapon's* Mods 1 / Mods 2 /
 * Special Ammo pools. No pool → no picks (never invent mods the gun lacks).
 */

export type RangedElementKey =
  | "fire"
  | "water"
  | "thunder"
  | "ice"
  | "dragon"
  | "raw";

export type RangedCustomizationPick = {
  /** i18n `bow.custom.slot.${slot}` with `{n}` = slotIndex */
  slot: "equippedMod" | "equippedSpecialAmmo";
  slotIndex: 1 | 2;
  /** i18n `bow.custom.value.${value}` */
  value: string;
};

export type RangedCustomizationWeapon = {
  name: string;
  kind: "light-bowgun" | "heavy-bowgun" | "bow" | string;
  /** mhdb LBG specialAmmo when pool is missing — not used if pool exists */
  specialAmmo?: string | null;
};

type AmmoBias = "normal" | "pierce" | "spread" | "element";

function ammoBias(focus: GogmaFocus, element: RangedElementKey): AmmoBias {
  if (element !== "raw") return "element";
  if (focus === "affinity") return "pierce";
  if (focus === "attack") return "spread";
  return "pierce";
}

/** Power / level-up mods for a bias (DPS of that ammo type). */
function powerPrefs(bias: AmmoBias): BowgunModId[] {
  if (bias === "element") {
    return ["elementalAmmoPowder", "elementalBoost"];
  }
  if (bias === "normal") return ["normalAmmoPowder"];
  if (bias === "pierce") return ["pierceAmmoPowder"];
  return ["spreadAmmoPowder"];
}

/**
 * Magazine / capacity mods for a bias.
 * Gogma LBG (Adhesive): Special Ammo Magazine → Adhesive×2 for near-permanent RF
 * (MHGH LBG Guide §4.3 / TU4 tips) — preferred over Rapid Fire Magazine.
 */
function capacityPrefs(
  bias: AmmoBias,
  preferSpecialMagazine: boolean,
): BowgunModId[] {
  const specialFirst: BowgunModId[] = preferSpecialMagazine
    ? ["specialAmmoMagazine"]
    : [];
  if (bias === "element") {
    return [
      ...specialFirst,
      "elementalBoost",
      "rapidFireMagazine",
      "specialAmmoMagazine",
    ];
  }
  if (bias === "normal") {
    return [...specialFirst, "normalMagazine", "rapidFireMagazine"];
  }
  if (bias === "pierce") {
    return [...specialFirst, "pierceMagazine", "rapidFireMagazine"];
  }
  return [...specialFirst, "spreadMagazine", "rapidFireMagazine"];
}

function firstInPool(
  pool: readonly BowgunModId[],
  prefs: readonly BowgunModId[],
  used: ReadonlySet<BowgunModId>,
): BowgunModId | undefined {
  for (const id of prefs) {
    if (pool.includes(id) && !used.has(id)) return id;
  }
  return undefined;
}

function modeUpgradePrefs(
  pool: BowgunCustomizationPool,
  hbgSpecial: HbgSpecialAmmo | undefined,
): BowgunModId[] {
  if (pool.kind !== "heavy-bowgun") return [];
  if (hbgSpecial === "none") {
    return ["standardModeUpgrade", "ignitionModeUpgrade", "ignitionMod"];
  }
  // Special-ammo play prefers Ignition Mode Upgrade when the gun offers it
  return ["ignitionModeUpgrade", "standardModeUpgrade", "ignitionMod"];
}

function pickMods(
  pool: BowgunCustomizationPool,
  bias: AmmoBias,
  hbgSpecial: HbgSpecialAmmo | undefined,
): [BowgunModId, BowgunModId] | null {
  const power = powerPrefs(bias);
  const preferSpecialMagazine =
    pool.kind === "light-bowgun" && pool.specialAmmo.includes("adhesive");
  const capacity = capacityPrefs(bias, preferSpecialMagazine);
  const mode = modeUpgradePrefs(pool, hbgSpecial);

  const slot1HasPower = power.some((p) => pool.modSlot1.includes(p));
  const slot2HasPower = power.some((p) => pool.modSlot2.includes(p));

  // Prefer: power in the slot that offers powder/boost; capacity (or mode) in the other.
  let powerSlot: 1 | 2;
  let otherSlot: 1 | 2;
  if (slot1HasPower && !slot2HasPower) {
    powerSlot = 1;
    otherSlot = 2;
  } else if (slot2HasPower && !slot1HasPower) {
    powerSlot = 2;
    otherSlot = 1;
  } else {
    // Both or neither — slot1 = power-ish, slot2 = capacity/mode (Game8 Artian pattern)
    powerSlot = 1;
    otherSlot = 2;
  }

  const powerPool = powerSlot === 1 ? pool.modSlot1 : pool.modSlot2;
  const otherPool = otherSlot === 1 ? pool.modSlot1 : pool.modSlot2;

  const used = new Set<BowgunModId>();
  const powerPick =
    firstInPool(powerPool, power, used) ??
    firstInPool(powerPool, capacity, used) ??
    powerPool[0];
  if (!powerPick) return null;
  used.add(powerPick);

  // Other slot: mode upgrade (HBG special) → matching magazine → RF → any leftover
  const otherPick =
    firstInPool(otherPool, mode, used) ??
    firstInPool(otherPool, capacity, used) ??
    firstInPool(otherPool, ["rapidFireMod", "specialAmmoMod", "ignitionMod"], used) ??
    otherPool.find((m) => !used.has(m));
  if (!otherPick) return null;

  return powerSlot === 1
    ? [powerPick, otherPick]
    : [otherPick, powerPick];
}

function pickSpecials(
  pool: BowgunCustomizationPool,
  hbgSpecial: HbgSpecialAmmo | undefined,
): BowgunSpecialId[] {
  const available = [...pool.specialAmmo];
  if (available.length === 0) return [];

  if (pool.kind === "light-bowgun") {
    return [available[0]!];
  }

  // HBG: fill both Equipped Special Ammo slots from this gun's options only.
  const preferred: BowgunSpecialId[] = [];
  if (hbgSpecial && hbgSpecial !== "none") {
    const match = available.find((s) => s === hbgSpecial);
    if (match) preferred.push(match);
  }
  for (const s of available) {
    if (!preferred.includes(s)) preferred.push(s);
  }
  // Exactly min(2, available) distinct picks
  return preferred.slice(0, Math.min(2, available.length));
}

export function rangedCustomizationPicks(
  weapon: RangedCustomizationWeapon | undefined | null,
  focus: GogmaFocus,
  options?: {
    hbgSpecialAmmo?: HbgSpecialAmmo;
    element?: RangedElementKey;
  },
): RangedCustomizationPick[] {
  if (!weapon || weapon.kind === "bow") return [];

  const pool = bowgunCustomizationPoolFor(weapon.name);
  if (!pool) return [];

  const element = options?.element ?? "raw";
  const bias = ammoBias(focus, element);
  const mods = pickMods(pool, bias, options?.hbgSpecialAmmo);
  if (!mods) return [];

  const specials = pickSpecials(pool, options?.hbgSpecialAmmo);
  const picks: RangedCustomizationPick[] = [
    { slot: "equippedMod", slotIndex: 1, value: mods[0] },
    { slot: "equippedMod", slotIndex: 2, value: mods[1] },
  ];
  specials.forEach((value, i) => {
    picks.push({
      slot: "equippedSpecialAmmo",
      slotIndex: (i + 1) as 1 | 2,
      value,
    });
  });
  return picks;
}
