# ADR 0006 — Optimizador v1 por skills (daño aplazado)

## Estado

Aceptado (2026-11-26)

## Contexto

Fase 4 pide optimizador Bow con modo ideal, pins y mejora marginal. El score de daño está apagado (ADR 0003). Hace falta un objetivo medible sin inventar MV.

## Decisión

1. Objetivo v1: **maximizar skills ponderadas** (`targets: { skillId, weight }[]`), p.ej. Fire Attack / Critical Eye.
2. Búsqueda: **beam por slot** (top-K piezas) + enumeración + decos **greedy** tras elegir equipo. No es ILP completo.
3. HiGHS (ADR 0005) se retoma cuando exista score de daño o el beam no baste.
4. Modos: `ideal` (sin pins) y `pinned` (restricciones fijas); **mejora marginal** = reoptimizar liberando cada pin y reportar delta de score.

## Consecuencias

- Resultados útiles para “capear skills”, no “mejor DPS”.
- UI debe decir que el ranking es por skills objetivo, no por daño.
