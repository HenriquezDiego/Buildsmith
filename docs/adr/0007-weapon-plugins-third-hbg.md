# ADR 0007 — Plugins de arma; tercera = Heavy Bowgun

## Estado

Aceptado (2026-11-26); **HBG promovido a arma completa** (2026-11-27) — ya no provisional.

## Contexto

Fase 6: Bow + Light Bowgun vía plugins; la tercera arma quedó configurable. Se eligió Heavy Bowgun.

## Decisión

1. Cada arma es un `WeaponPlugin` (kind, damageType, notes de UI).
2. Habilitados: `bow`, `light-bowgun`, **`heavy-bowgun`** (las tres first-class).
3. Prioridades HBG viven en `@buildsmith/data` (MHGH HBG Guide Meta Builds) + selector de munición especial (Ignition Mode).
4. Scoring de skills: ADR 0009 (`WeaponSkillPriority`), no `preferredSkillNames` del plugin.

## Consecuencias

- UI lista Bow / LBG / HBG sin badge “provisional”.
- HBG usa Focus Gogma (tabla/capacidad) y Special ammo (Wyvernblast / Heart / Piercer / none) por separado.
