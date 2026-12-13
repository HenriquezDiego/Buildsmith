# Buildsmith

Endgame armor planner for [Monster Hunter Wilds](https://www.monsterhunter.com/). Pick a weapon, a Gogma Focus, and a build mode. Buildsmith assembles a set from community skill priorities and live equipment data from [mhdb](https://wilds.mhdb.io).

[![Node](https://img.shields.io/badge/node-%3E%3D22-3d6b4f?style=flat-square)](https://nodejs.org)
[![pnpm](https://img.shields.io/badge/pnpm-9.15-9a7b3c?style=flat-square)](https://pnpm.io)

Built by [Diego Henriquez](https://github.com/HenriquezDiego)

## Quick start

Requires Node 22+ and pnpm 9.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). The app loads the public mhdb API on startup.

| Command | What it does |
| --- | --- |
| `pnpm test` | Run package tests |
| `pnpm typecheck` | Typecheck every package |
| `pnpm lint` | ESLint |
| `pnpm build` | Production build |
| `pnpm ingest:mhdb` | Cache an mhdb snapshot under `.cache/mhdb/` (gitignored) |

## What you can plan

Seven weapons: **Bow**, **Light Bowgun**, **Heavy Bowgun**, **Gunlance**, **Long Sword**, **Dual Blades**, and **Sword & Shield**.

Three build modes:

| Mode | Search |
| --- | --- |
| **Theoretical ideal** | DPS-first set. Assumes an RNG talisman. Leftover slots get comfort jewels you can swap. |
| **Reasonably reachable** | Top weapon and a craftable talisman. Holds slots for Earplugs, Divine Blessing, Evade Window, and similar comfort. |
| **What I have** | Uses only the talisman and Gogma set/group skills you pin. |

Gogma Focus changes the weapon package: coatings on Bow, ammo on the bowguns, shelling type on Gunlance. Heavy Bowgun also takes a special ammo (Wyvernblast, Wyverncounter, Wyvernheart, Wyvernpiercer). The UI is in English and Spanish. Equipment and skill names come from mhdb.

## How a set is ranked

The optimizer scores **weighted skills**, using priorities taken from community guides (MHGH, Mobalytics, Game8, and weapon discords) for the current title update. Each skill has a weight and, where guides cap it, a soft level (Burst 1 on Bow, Artillery 3 on Gunlance, and so on).

Those priorities are labeled **UNVERIFIED** in the app. They are community consensus, checked against the guides, and they are not datamined from the game files. Gogma rolls, talisman rarity, and armor transcendence use the same label. Expected-damage scoring stays off until motion values are verified.

## Repository

| Path | Role |
| --- | --- |
| `apps/web` | Vue 3 client (Vite, Pinia, vue-i18n, UnoCSS) |
| `packages/engine` | Loadout rules and the skill-beam optimizer |
| `packages/data` | mhdb client, schemas, and weapon skill priorities |
| `docs/adr` | Architecture decisions |

Game dumps are not committed. Runtime reads the public mhdb API. See [ADR 0001](docs/adr/0001-data-source-mhdb-api.md).

Further reading:

- [ADR 0006](docs/adr/0006-skill-objective-optimizer.md) — skill objective, not a damage solver
- [ADR 0009](docs/adr/0009-weapon-skill-priorities.md) — per-weapon priority tables
- [ADR 0002](docs/adr/0002-rng-profiles-unverified.md) and [ADR 0008](docs/adr/0008-gogma-rng-transcendence.md) — unverified RNG and Gogma rules
- [ADR 0003](docs/adr/0003-damage-score-deferred.md) — why damage scoring is off
