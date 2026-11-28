import { describe, expect, it } from "vitest";
import { defaultWeaponRegistry, enabledPlugins, getPlugin } from "./registry.js";

describe("weapon registry", () => {
  it("enables bow, LBG, HBG, and Gunlance as first-class weapons", () => {
    const kinds = enabledPlugins().map((p) => p.kind);
    expect(kinds).toEqual([
      "bow",
      "light-bowgun",
      "heavy-bowgun",
      "gunlance",
    ]);
    expect(defaultWeaponRegistry.thirdWeaponKind).toBe("heavy-bowgun");
    expect(getPlugin("gunlance")?.label).toBe("Gunlance");
  });

  it("resolves damage types for enabled plugins", () => {
    expect(getPlugin("bow")?.damageType).toBe("pierce");
    expect(getPlugin("light-bowgun")?.damageType).toBe("pierce");
    expect(getPlugin("gunlance")?.damageType).toBe("slash");
  });
});
