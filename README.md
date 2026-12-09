# Buildsmith

Generador de builds para Monster Hunter Wilds (Vue 3 + motor TypeScript). Monorepo pnpm.

**Author:** [Diego Henriquez](https://github.com/HenriquezDiego) · [HenriquezDiego/Buildsmith](https://github.com/HenriquezDiego/Buildsmith)

## Packages

| Path | Role |
|---|---|
| `apps/web` | Cliente Vue 3 |
| `packages/data` | Cliente API mhdb + esquemas Zod |
| `packages/engine` | Dominio / validación / optimizador (puro) |
| `docs/adr` | Decisiones de arquitectura |

## Quick start

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm --filter @buildsmith/web dev
```

## Ingest (local cache only)

```bash
pnpm ingest:mhdb
```

Writes validated JSON under `.cache/mhdb/<mhdbVersion>/` (gitignored). Do not commit or publish these files (ADR 0001).

## Notes

- Datos de juego vía API mhdb (sin republicar dumps). Ver `docs/adr/0001-data-source-mhdb-api.md`.
- Score de daño desactivado hasta MV verificados (`DAMAGE_SCORE_ENABLED`). Ver ADR 0003.
