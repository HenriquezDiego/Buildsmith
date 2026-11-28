import { describe, expect, it } from "vitest";
import { defaultWeaponRegistry, enabledPlugins, getPlugin } from "./registry.js";

describe("weapon registry", () => {
  it("enables bow, LBG, and HBG as first-class weapons", () => {
    const kinds = enabledPlugins().map((p) => p.kind);
    expect(kinds).toEqual(["bow", "light-bowgun", "heavy-bowgun"]);
    expect(defaultWeaponRegistry.thirdWeaponKind).toBe("heavy-bowgun");
  });

  it("resolves pierce damage type for ranged plugins", () => {
    expect(getPlugin("bow")?.damageType).toBe("pierce");
    expect(getPlugin("light-bowgun")?.damageType).toBe("pierce");
  });
});
