import { bowPlugin } from "./bow.js";
import { gunlancePlugin } from "./gunlance.js";
import { heavyBowgunPlugin } from "./heavy-bowgun.js";
import { lightBowgunPlugin } from "./light-bowgun.js";
import type { WeaponPlugin, WeaponRegistry } from "./types.js";
import type { WeaponKind } from "../domain/types.js";

const ALL: readonly WeaponPlugin[] = [
  bowPlugin,
  lightBowgunPlugin,
  heavyBowgunPlugin,
  gunlancePlugin,
];

export const defaultWeaponRegistry: WeaponRegistry = {
  plugins: ALL,
  enabled: ["bow", "light-bowgun", "heavy-bowgun", "gunlance"],
  /** Historical ADR 0007 third weapon; Gunlance is the fourth first-class kind. */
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
