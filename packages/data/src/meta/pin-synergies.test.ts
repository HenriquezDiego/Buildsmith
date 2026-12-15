import { describe, expect, it } from "vitest";
import { augmentTargetsWithPins } from "./pin-synergies.js";

describe("augmentTargetsWithPins", () => {
  const skills: Record<number, string> = {
    1: "Attack Boost",
    72: "Weakness Exploit",
    106: "Gore Magala's Tyranny",
    131: "Lord's Soul",
    200: "Antivirus",
    201: "Coalescence",
  };
  const byName = Object.fromEntries(
    Object.entries(skills).map(([id, name]) => [name, Number(id)]),
  );

  it("keeps meta weight for pinned charm skills already in targets", () => {
    const out = augmentTargetsWithPins(
      (n) => byName[n],
      (id) => skills[id],
      [{ skillId: 72, weight: 2.55, usefulLevel: 3 }],
      { charm: { skills: [{ skillId: 72, level: 4 }] } },
    );
    // Do not inflate to 4.5 — remaining need is scored via charm baseline.
    expect(out.find((t) => t.skillId === 72)?.weight).toBe(2.55);
  });

  it("does not turn pinned charm skills missing from the profile into targets", () => {
    const out = augmentTargetsWithPins(
      (n) => byName[n],
      (id) => skills[id],
      [{ skillId: 72, weight: 2 }],
      { charm: { skills: [{ skillId: 1, level: 3 }] } },
    );
    // Skill 1 is on the talisman but not prioritised: nothing should chase it.
    expect(out.find((t) => t.skillId === 1)).toBeUndefined();
    expect(out.find((t) => t.skillId === 72)?.weight).toBe(2);
  });

  it("adds Antivirus/Coalescence synergies without mono-set skill targets", () => {
    const out = augmentTargetsWithPins(
      (n) => byName[n],
      (id) => skills[id],
      [{ skillId: 72, weight: 2 }],
      {
        gogma: { setSkillId: 106, groupSkillId: 131 },
      },
    );
    // Set/group IDs are not armor targets (mixed sets via threshold scoring).
    expect(out.find((t) => t.skillId === 106)).toBeUndefined();
    expect(out.find((t) => t.skillId === 131)).toBeUndefined();
    expect(out.find((t) => t.skillId === 200)?.weight).toBe(3.2);
    expect(out.find((t) => t.skillId === 201)?.weight).toBe(2.4);
  });

  it("skips synergies for an omitted Gogma half", () => {
    const out = augmentTargetsWithPins(
      (n) => byName[n],
      (id) => skills[id],
      [{ skillId: 72, weight: 2 }],
      { gogma: { setSkillId: 106 } },
    );
    expect(out.find((t) => t.skillId === 200)?.weight).toBe(3.2);
    // Lord's Soul (group) was not pinned — no Agitator/Heroics bump from it.
    expect(out.find((t) => t.skillId === 131)).toBeUndefined();
  });
});
