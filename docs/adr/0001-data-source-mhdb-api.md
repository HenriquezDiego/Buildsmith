# ADR 0001 — Fuente de datos: API mhdb, sin republicar dumps

## Estado

Aceptado (Fase 0 / 2026-11-26)

## Contexto

`LartTyler/mhdb-wilds-data` (GPL-3.0) alimenta la API pública `https://wilds.mhdb.io/{locale}`. Republicar snapshots JSON derivados del merged podría imponer copyleft sobre el dataset publicado.

## Decisión

1. La ingesta de datos de juego (`packages/data`) consume la **API HTTP** de mhdb (y `/version` para anclar la revisión).
2. **No** copiamos ni publicamos dumps de `mhdb-wilds-data` en el repo ni como “API estática” de lectura.
3. Caché local de build/dev está permitida en artefactos **no versionados** (gitignored) o efímeros de CI.
4. Lo que sí versionamos/publicamos son solo artefactos **nuestros**: esquemas Zod, perfiles RNG/meta curados, tablas de efectos de skill, ADRs.

## Consecuencias

- Dependemos de disponibilidad y ritmo de actualización de mhdb.
- La “API estática `/v1/<parche>/...`” del plan original se limita a nuestros JSON curados, no al catálogo completo del juego.
- Si más adelante mhdb ofrece licencia/claridad distinta, se puede reabrir este ADR.
