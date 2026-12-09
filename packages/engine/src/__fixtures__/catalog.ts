import type {
  ArmorDef,
  CharmDef,
  DecorationDef,
  EquipmentCatalog,
  SkillDef,
  WeaponDef,
} from "../catalog/types.js";

/** Mutable catalog for tests that inject extra pieces mid-case. */
export type MutableTestCatalog = {
  skills: Map<number, SkillDef>;
  weapons: Map<number, WeaponDef>;
  armor: Map<number, ArmorDef>;
  decorations: Map<number, DecorationDef>;
  charms: Map<number, CharmDef>;
};

/**
 * Hand-built catalog mirroring mhdb field shapes (skills, slots, setPiecesRequired).
 * Not game-balance data — for unit tests only.
 */
export function makeTestCatalog(): MutableTestCatalog & EquipmentCatalog {
  const skills = new Map([
    [
      72,
      {
        id: 72,
        name: "Attack Boost",
        kind: "weapon" as const,
        ranks: [
          { level: 1 },
          { level: 2 },
          { level: 3 },
          { level: 4 },
          { level: 5 },
        ],
      },
    ],
    [
      3,
      {
        id: 3,
        name: "Critical Eye",
        kind: "weapon" as const,
        ranks: [
          { level: 1 },
          { level: 2 },
          { level: 3 },
          { level: 4 },
          { level: 5 },
        ],
      },
    ],
    [
      100,
      {
        id: 100,
        name: "Test Set Bonus",
        kind: "set" as const,
        ranks: [
          { level: 1, setPiecesRequired: 2 },
          { level: 2, setPiecesRequired: 4 },
        ],
      },
    ],
    [
      200,
      {
        id: 200,
        name: "Test Group",
        kind: "group" as const,
        ranks: [{ level: 1, setPiecesRequired: 3 }],
      },
    ],
    [
      101,
      {
        id: 101,
        name: "Target Set Bonus",
        kind: "set" as const,
        ranks: [
          { level: 1, setPiecesRequired: 2 },
          { level: 2, setPiecesRequired: 4 },
        ],
      },
    ],
    [
      201,
      {
        id: 201,
        name: "Target Group",
        kind: "group" as const,
        ranks: [{ level: 1, setPiecesRequired: 3 }],
      },
    ],
    [
      102,
      {
        id: 102,
        name: "Festival Set",
        kind: "set" as const,
        ranks: [{ level: 1, setPiecesRequired: 2 }],
      },
    ],
    [
      40,
      {
        id: 40,
        name: "Earplugs",
        kind: "armor" as const,
        ranks: [{ level: 1 }, { level: 2 }, { level: 3 }],
      },
    ],
    [
      74,
      {
        id: 74,
        name: "Festival Spirit",
        kind: "group" as const,
        ranks: [{ level: 1, setPiecesRequired: 3 }],
      },
    ],
    [
      88,
      {
        id: 88,
        name: "Coalescence",
        kind: "armor" as const,
        ranks: [{ level: 1 }, { level: 2 }, { level: 3 }],
      },
    ],
  ]);

  const weapons = new Map([
    [
      1,
      {
        id: 1,
        name: "Test Bow",
        kind: "bow" as const,
        slots: [3, 2, 1],
        skills: [{ skillId: 3, level: 1 }],
        isArtian: false,
        seriesId: 1,
        rarity: 8,
      },
    ],
    [
      2,
      {
        id: 2,
        name: "Artian Early",
        kind: "bow" as const,
        slots: [2, 2, 2],
        skills: [],
        isArtian: true,
        seriesId: null,
        rarity: 6,
      },
    ],
    [
      3,
      {
        id: 3,
        name: "Gogma Artian Bow",
        kind: "bow" as const,
        slots: [3, 3, 3],
        skills: [],
        isArtian: true,
        isGogma: true,
        gogmaFocus: "element" as const,
        coatings: ["pierce"],
        seriesId: null,
        rarity: 8,
      },
    ],
    [
      4,
      {
        id: 4,
        name: "Base Artian Bow",
        kind: "bow" as const,
        slots: [3, 3, 3],
        skills: [],
        isArtian: true,
        seriesId: null,
        rarity: 8,
      },
    ],
    [
      5,
      {
        id: 5,
        name: "Gogma Artian Bow",
        kind: "bow" as const,
        slots: [3, 3, 3],
        skills: [],
        isArtian: true,
        isGogma: true,
        gogmaFocus: "attack" as const,
        coatings: ["close-range"],
        seriesId: null,
        rarity: 8,
      },
    ],
    [
      6,
      {
        id: 6,
        name: "Gogma Artian Bow",
        kind: "bow" as const,
        slots: [3, 3, 3],
        skills: [],
        isArtian: true,
        isGogma: true,
        gogmaFocus: "affinity" as const,
        coatings: ["power"],
        seriesId: null,
        rarity: 8,
      },
    ],
  ]);

  const armor = new Map([
    [
      10,
      {
        id: 10,
        name: "Helm A",
        kind: "head" as const,
        slots: [1],
        skills: [
          { skillId: 72, level: 1 },
          { skillId: 100, level: 1 },
        ],
        armorSetId: 1,
        rarity: 5,
      },
    ],
    [
      11,
      {
        id: 11,
        name: "Chest A",
        kind: "chest" as const,
        slots: [2],
        skills: [
          { skillId: 72, level: 1 },
          { skillId: 100, level: 1 },
        ],
        armorSetId: 1,
        rarity: 6,
      },
    ],
    [
      12,
      {
        id: 12,
        name: "Arms A",
        kind: "arms" as const,
        slots: [],
        skills: [
          { skillId: 100, level: 1 },
          { skillId: 200, level: 1 },
        ],
        armorSetId: 1,
        rarity: 8,
      },
    ],
    [
      13,
      {
        id: 13,
        name: "Waist A",
        kind: "waist" as const,
        slots: [],
        skills: [
          { skillId: 100, level: 1 },
          { skillId: 200, level: 1 },
        ],
        armorSetId: 1,
        rarity: 8,
      },
    ],
    [
      14,
      {
        id: 14,
        name: "Legs A",
        kind: "legs" as const,
        slots: [1],
        skills: [
          { skillId: 100, level: 1 },
          { skillId: 200, level: 1 },
        ],
        armorSetId: 1,
        rarity: 5,
      },
    ],
    [
      20,
      {
        id: 20,
        name: "Wrong Slot Piece",
        kind: "legs" as const,
        slots: [],
        skills: [],
        armorSetId: null,
      },
    ],
    // Same slots + Coalescence as Gala, but no Festival Spirit baggage.
    [
      32,
      {
        id: 32,
        name: "Flex Blast Chest",
        kind: "chest" as const,
        slots: [2, 2, 1],
        skills: [{ skillId: 88, level: 2 }],
        armorSetId: null,
        rarity: 8,
      },
    ],
    // Gala: same skills/slots as flex, plus Festival Spirit (Carving Master) group.
    [
      30,
      {
        id: 30,
        name: "Gala Suit Jacket α",
        kind: "chest" as const,
        slots: [2, 2, 1],
        skills: [
          { skillId: 88, level: 2 },
          { skillId: 74, level: 1 },
        ],
        armorSetId: null,
        rarity: 8,
      },
    ],
  ]);

  const decorations = new Map([
    [
      50,
      {
        id: 50,
        name: "Attack Jewel [1]",
        slot: 1,
        kind: "weapon" as const,
        skills: [{ skillId: 72, level: 1 }],
      },
    ],
    [
      51,
      {
        id: 51,
        name: "Attack Jewel [2]",
        slot: 2,
        kind: "weapon" as const,
        skills: [{ skillId: 72, level: 1 }],
      },
    ],
    [
      60,
      {
        id: 60,
        name: "Tenderizer Jewel [1]",
        slot: 1,
        kind: "armor" as const,
        skills: [{ skillId: 3, level: 1 }],
      },
    ],
    [
      61,
      {
        id: 61,
        name: "Earplugs Jewel [1]",
        slot: 1,
        kind: "armor" as const,
        skills: [{ skillId: 40, level: 1 }],
      },
    ],
  ]);

  const charms = new Map([
    [
      70,
      {
        id: 70,
        name: "Attack Charm",
        random: false,
        skills: [{ skillId: 72, level: 1 }],
        slots: [],
      },
    ],
    [
      71,
      {
        id: 71,
        name: "Unknown Charm",
        random: true,
        skills: [],
        slots: [],
      },
    ],
  ]);

  return { skills, weapons, armor, decorations, charms };
}
