import { BOW } from "./bow.js";
import { LIGHT_BOWGUN } from "./light-bowgun.js";
import { HEAVY_BOWGUN } from "./heavy-bowgun.js";
import { GUNLANCE } from "./gunlance.js";
import { LONG_SWORD } from "./long-sword.js";
import { DUAL_BLADES } from "./dual-blades.js";
import { SWORD_SHIELD } from "./sword-shield.js";
import type { WeaponMeta } from "./types.js";

/**
 * Every weapon, one file each (`meta/weapons/<weapon>.ts`). The order is the
 * expertization queue and must match `WEAPON_EXPERT_ORDER`.
 *
 * To add a weapon: create its file with `defineWeaponMeta`, add it to
 * `WEAPON_EXPERT_ORDER` and to this list.
 */
export const WEAPON_METAS: readonly WeaponMeta[] = [
  BOW,
  LIGHT_BOWGUN,
  HEAVY_BOWGUN,
  GUNLANCE,
  LONG_SWORD,
  DUAL_BLADES,
  SWORD_SHIELD,
];

export function weaponMetaFor(
  weaponKind: WeaponMeta["weaponKind"],
): WeaponMeta | undefined {
  return WEAPON_METAS.find((m) => m.weaponKind === weaponKind);
}

export type { WeaponMeta } from "./types.js";
export { defineWeaponMeta } from "./types.js";
