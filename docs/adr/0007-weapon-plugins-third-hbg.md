# ADR 0007 — Plugins de arma; tercera = Heavy Bowgun (provisional)

## Estado

Aceptado provisional (2026-11-26)

## Contexto

Fase 6: Bow + Light Bowgun vía plugins; la tercera arma queda “configurable y pendiente de confirmación”.

## Decisión

1. Cada arma es un `WeaponPlugin` (kind, damageType para pesos, skills preferidas).
2. Habilitados en v1: `bow`, `light-bowgun`, **`heavy-bowgun`** como tercera.
3. HBG es **provisional** hasta confirmación explícita; cambiar el default es editar el registry.

## Consecuencias

- UI lista las tres; se puede desactivar HBG en config sin tocar el motor.
