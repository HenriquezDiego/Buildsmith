import { describe, expect, it } from "vitest";
import { defaultWeaponRegistry, enabledPlugins, getPlugin } from "./registry.js";

describe("weapon registry", () => {
  it("enables bow, LBG, HBG, Gunlance, and Long Sword as first-class weapons", () => {
    const kinds = enabledPlugins().map((p) => p.kind);
    expect(kinds).toEqual([
      "bow",
      "light-bowgun",
      "heavy-bowgun",
      "gunlance",
      "long-sword",
    ]);
    expect(defaultWeaponRegistry.thirdWeaponKind).toBe("heavy-bowgun");
    expect(getPlugin("long-sword")?.label).toBe("Long Sword");
  });

  it("resolves damage types for enabled plugins", () => {
    expect(getPlugin("bow")?.damageType).toBe("pierce");
    expect(getPlugin("light-bowgun")?.damageType).toBe("pierce");
    expect(getPlugin("gunlance")?.damageType).toBe("slash");
    expect(getPlugin("long-sword")?.damageType).toBe("slash");
  });
});
