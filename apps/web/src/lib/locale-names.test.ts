import { describe, expect, it } from "vitest";
import {
  localizedName,
  nameMapsFromJson,
  nameMapsFromRows,
  nameMapsToJson,
} from "./locale-names";

describe("locale-names", () => {
  const maps = nameMapsFromRows({
    skills: [{ id: 3, name: "Ojo crítico" }],
    weapons: [{ id: 10, name: "Ángel calamitoso" }],
    armor: [],
    decorations: [{ id: 5, name: "Joya de experto" }],
    charms: [],
  });

  it("returns English when locale is en", () => {
    expect(
      localizedName({ locale: "en", namesEs: maps }, "skills", 3, "Critical Eye"),
    ).toBe("Critical Eye");
  });

  it("returns Spanish when locale is es", () => {
    expect(
      localizedName({ locale: "es", namesEs: maps }, "skills", 3, "Critical Eye"),
    ).toBe("Ojo crítico");
    expect(
      localizedName(
        { locale: "es", namesEs: maps },
        "weapons",
        10,
        "Calamitous Angel",
      ),
    ).toBe("Ángel calamitoso");
  });

  it("falls back to English when id missing", () => {
    expect(
      localizedName({ locale: "es", namesEs: maps }, "skills", 99, "Burst"),
    ).toBe("Burst");
  });

  it("round-trips maps through JSON", () => {
    const again = nameMapsFromJson(nameMapsToJson(maps));
    expect(again.skills.get(3)).toBe("Ojo crítico");
    expect(again.decorations.get(5)).toBe("Joya de experto");
  });
});
