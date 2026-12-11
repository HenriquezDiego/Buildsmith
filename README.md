# Buildsmith

**Planificador de builds endgame para Monster Hunter Wilds.**

Elige arma, Focus Gogma y modo de build. Buildsmith arma un set a partir de prioridades community (con etiqueta **NO VERIFICADO**) y datos en vivo de [mhdb](https://wilds.mhdb.io).

[![Node](https://img.shields.io/badge/node-%3E%3D22-3d6b4f?style=flat-square)](https://nodejs.org)
[![pnpm](https://img.shields.io/badge/pnpm-9.15-9a7b3c?style=flat-square)](https://pnpm.io)
[![License](https://img.shields.io/badge/license-private-2a3140?style=flat-square)](#)

Hecho por [Diego Henriquez](https://github.com/HenriquezDiego) · [repo](https://github.com/HenriquezDiego/Buildsmith)

---

## Qué hace

- **Ideal / Alcanzable / Con lo que tengo** — tres modos de búsqueda
- **Gogma Focus** — coating, ammo o shelling según el arma
- **Prioridades por arma** — Bow, LBG, HBG, Gunlance, Long Sword, Dual Blades, Sword & Shield
- **EN / ES** — UI y nombres de skills/equipo desde mhdb (default inglés)

El ranking usa skills ponderadas, no DPS. El score de daño está apagado hasta tener motion values verificados.

---

## Quick start

```bash
pnpm install
pnpm dev
```

Abre [http://localhost:5173](http://localhost:5173).

```bash
pnpm test        # tests
pnpm typecheck   # tipos
pnpm lint        # eslint
pnpm build       # build
```

---

## Monorepo

| Path | Rol |
| --- | --- |
| `apps/web` | Cliente Vue 3 + Pinia + i18n |
| `packages/engine` | Dominio y optimizador |
| `packages/data` | Cliente mhdb, esquemas, perfiles meta |
| `docs/adr` | Decisiones de arquitectura |

---

## Datos mhdb

Los dumps de juego **no** se republican. En runtime se consume la API pública.

```bash
pnpm ingest:mhdb
```

Eso escribe cache local en `.cache/mhdb/` (gitignored). Ver [ADR 0001](docs/adr/0001-data-source-mhdb-api.md).

---

## Notas

- Perfiles RNG / Gogma / transcendencia llevan **NO VERIFICADO** hasta fuente verificable ([ADR 0002](docs/adr/0002-rng-profiles-unverified.md), [ADR 0008](docs/adr/0008-gogma-rng-transcendence.md)).
- Prioridades de skills: [ADR 0009](docs/adr/0009-weapon-skill-priorities.md).
- Damage score diferido: [ADR 0003](docs/adr/0003-damage-score-deferred.md).

---

<p align="center">
  <sub>Wilds · Forbidden Lands · forja tu set</sub>
</p>
