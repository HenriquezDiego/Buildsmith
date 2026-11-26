import type { GameSnapshot } from "../schemas/snapshot.js";

/** Tiny consistent fixture for offline integrity/schema tests. */
export const miniSnapshot: GameSnapshot = {
  manifest: {
    schemaVersion: 1,
    source: "wilds.mhdb.io",
    mhdbVersion: "2026-04-15T01:28:18+00:00",
    locale: "en",
    fetchedAt: "2026-11-26T21:00:00.000Z",
    counts: {
      skills: 2,
      weapons: 1,
      armor: 1,
      decorations: 1,
      charms: 2,
      monsters: 1,
    },
  },
  skills: [
    {
      id: 72,
      name: "Attack Boost",
      kind: "weapon",
      description: "Increases attack.",
      ranks: [
        {
          id: 175,
          level: 1,
          name: null,
          description: "Attack +3",
          setPiecesRequired: null,
          skill: { id: 72 },
        },
      ],
    },
    {
      id: 12,
      name: "Poison Attack",
      kind: "weapon",
      description: "Increases poison.",
      ranks: [
        {
          id: 25,
          level: 1,
          name: null,
          description: "Poison buildup +5%",
          setPiecesRequired: null,
          skill: { id: 12 },
        },
      ],
    },
  ],
  weapons: [
    {
      id: 1,
      name: "Hope Bow I",
      kind: "bow",
      rarity: 1,
      damage: { raw: 90, display: 108 },
      affinity: 0,
      slots: [],
      skills: [],
      specials: [],
      coatings: ["power"],
      series: { id: 19, name: "Expedition Tree" },
    },
  ],
  armor: [
    {
      id: 1,
      name: "Test Helm",
      kind: "head",
      rank: "high",
      rarity: 5,
      defense: { base: 36, max: 76 },
      resistances: {
        fire: 0,
        water: 0,
        ice: 0,
        thunder: 0,
        dragon: 0,
      },
      slots: [1],
      skills: [
        {
          id: 900,
          level: 1,
          name: null,
          description: "Attack +3",
          setPiecesRequired: null,
          skill: { id: 72, name: "Attack Boost", kind: "weapon" },
        },
      ],
      armorSet: { id: 1, name: "Test α" },
    },
  ],
  decorations: [
    {
      id: 1,
      name: "Venom Jewel [1]",
      slot: 1,
      rarity: 3,
      kind: "weapon",
      skills: [
        {
          id: 25,
          level: 1,
          description: "Poison buildup +5%",
          setPiecesRequired: null,
          skill: { id: 12, name: "Poison Attack" },
        },
      ],
    },
  ],
  charms: [
    {
      id: 1,
      ranks: [
        {
          id: 1,
          name: "Attack Charm I",
          level: 1,
          rarity: 4,
          skills: [
            {
              id: 175,
              level: 1,
              name: null,
              description: "Attack +3",
              setPiecesRequired: null,
              skill: { id: 72, name: "Attack Boost" },
            },
          ],
        },
      ],
    },
    {
      id: 61,
      random: true,
      ranks: [
        {
          id: 174,
          name: "Unknown Charm",
          level: 1,
          rarity: 5,
          skills: [],
        },
      ],
    },
  ],
  monsters: [
    {
      id: 1,
      name: "Zoh Shia",
      kind: "large",
      parts: [
        {
          id: 2559,
          kind: "head",
          name: "head",
          health: 400,
          multipliers: {
            slash: 0.6,
            blunt: 0.65,
            pierce: 0.6,
            fire: 0.1,
            water: 0.05,
            thunder: 0.05,
            ice: 0.05,
            dragon: 0.2,
            stun: 1,
          },
        },
      ],
    },
  ],
};
