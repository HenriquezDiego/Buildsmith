import type { WeaponSkillPriority } from "../schema.js";
import { WeaponSkillPrioritySchema } from "../schema.js";
import type { WeaponExpertPack } from "../weapon-expert-packs.js";

/**
 * Everything the app knows about one weapon's skill priorities, in one file
 * (`meta/weapons/<weapon>.ts`): the community baseline list plus the expert
 * pack (hard floors, soft-caps, overlays, Gogma preferences, sources).
 *
 * Rules that depend on the objective (element, Gogma Focus, status, HBG
 * special ammo) stay in code and only read these numbers.
 */
export type WeaponMeta = {
  weaponKind: WeaponSkillPriority["weaponKind"];
  /** Baseline skill list, ordered by `rank` (1 = highest priority). */
  priority: WeaponSkillPriority;
  /** Floors, soft-caps, overlays, Gogma preferences, sources. */
  pack: WeaponExpertPack;
};

/** Validate at load time so a bad file fails the first import, not the UI. */
export function defineWeaponMeta(meta: WeaponMeta): WeaponMeta {
  return {
    ...meta,
    priority: WeaponSkillPrioritySchema.parse(meta.priority),
  };
}
