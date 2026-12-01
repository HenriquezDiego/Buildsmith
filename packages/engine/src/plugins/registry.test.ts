import { describe, expect, it } from "vitest";
import { defaultWeaponRegistry, enabledPlugins, getPlugin } from "./registry.js";

describe("weapon registry", () => {
  it("enables bow, LBG, HBG, Gunlance, LS, DB, and SnS as first-class weapons", () => {
    const kinds = enabledPlugins().map((p) => p.kind);
    expect(kinds).toEqual([
      "bow",
      "light-bowgun",
      "heavy-bowgun",
      "gunlance",
      "long-sword",
      "dual-blades",
      "sword-shield",
    ]);
    expect(defaultWeaponRegistry.thirdWeaponKind).toBe("heavy-bowgun");
    expect(getPlugin("sword-shield")?.label).toBe("Sword & Shield");
  });

  it("resolves damage types for enabled plugins", () => {
    expect(getPlugin("bow")?.damageType).toBe("pierce");
    expect(getPlugin("light-bowgun")?.damageType).toBe("pierce");
    expect(getPlugin("gunlance")?.damageType).toBe("slash");
    expect(getPlugin("long-sword")?.damageType).toBe("slash");
    expect(getPlugin("dual-blades")?.damageType).toBe("slash");
    expect(getPlugin("sword-shield")?.damageType).toBe("slash");
  });
});
