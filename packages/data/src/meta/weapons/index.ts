import { BOW } from "./bow.js";
import { LIGHT_BOWGUN } from "./light-bowgun.js";
import { HEAVY_BOWGUN } from "./heavy-bowgun.js";
import { GUNLANCE } from "./gunlance.js";
import { LONG_SWORD } from "./long-sword.js";
import { DUAL_BLADES } from "./dual-blades.js";
import { SWORD_SHIELD } from "./sword-shield.js";
import type { WeaponMeta } from "./types.js";

/**
 * Weapons already moved to one file each (`meta/weapons/<weapon>.ts`).
 * A weapon lives either here or in the legacy lists of
 * `weapon-priorities.ts` / `weapon-expert-packs.ts`, never in both — the
 * legacy modules throw on a duplicate.
 *
 * Migration order follows the expertization queue; add the import + entry
 * and delete the weapon's legacy blocks in the same commit.
 */
export const WEAPON_METAS: readonly WeaponMeta[] = [BOW, LIGHT_BOWGUN, HEAVY_BOWGUN, GUNLANCE, LONG_SWORD, DUAL_BLADES, SWORD_SHIELD];

export function weaponMetaFor(
  weaponKind: WeaponMeta["weaponKind"],
): WeaponMeta | undefined {
  return WEAPON_METAS.find((m) => m.weaponKind === weaponKind);
}

export type { WeaponMeta } from "./types.js";
export { defineWeaponMeta } from "./types.js";
