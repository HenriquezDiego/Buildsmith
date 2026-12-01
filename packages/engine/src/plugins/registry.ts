import { bowPlugin } from "./bow.js";
import { dualBladesPlugin } from "./dual-blades.js";
import { gunlancePlugin } from "./gunlance.js";
import { heavyBowgunPlugin } from "./heavy-bowgun.js";
import { lightBowgunPlugin } from "./light-bowgun.js";
import { longSwordPlugin } from "./long-sword.js";
import { swordShieldPlugin } from "./sword-shield.js";
import type { WeaponPlugin, WeaponRegistry } from "./types.js";
import type { WeaponKind } from "../domain/types.js";

const ALL: readonly WeaponPlugin[] = [
  bowPlugin,
  lightBowgunPlugin,
  heavyBowgunPlugin,
  gunlancePlugin,
  longSwordPlugin,
  dualBladesPlugin,
  swordShieldPlugin,
];

export const defaultWeaponRegistry: WeaponRegistry = {
  plugins: ALL,
  enabled: [
    "bow",
    "light-bowgun",
    "heavy-bowgun",
    "gunlance",
    "long-sword",
    "dual-blades",
    "sword-shield",
  ],
  /** Historical ADR 0007 third weapon; later kinds are listed only in `enabled`. */
  thirdWeaponKind: "heavy-bowgun",
};

export function getPlugin(
  kind: WeaponKind,
  registry: WeaponRegistry = defaultWeaponRegistry,
): WeaponPlugin | undefined {
  return registry.plugins.find((p) => p.kind === kind);
}

export function enabledPlugins(
  registry: WeaponRegistry = defaultWeaponRegistry,
): WeaponPlugin[] {
  return registry.plugins.filter((p) => registry.enabled.includes(p.kind));
}
