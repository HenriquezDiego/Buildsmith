# ADR 0007 — Plugins de arma; HBG third, luego Gunlance, LS, DB y SnS

## Estado

Aceptado (2026-11-26); **HBG** (2026-11-27); **Gunlance** (2026-11-27); **Long Sword** / **Dual Blades** / **Sword & Shield** (2026-12-01).

## Contexto

Fase 6: Bow + Light Bowgun vía plugins; la tercera arma quedó configurable (HBG). Luego se añadieron Gunlance (Priam), Long Sword, Dual Blades y Sword & Shield (guías Wilds TU4).

## Decisión

1. Cada arma es un `WeaponPlugin` (kind, damageType, notes de UI).
2. Habilitados: `bow`, `light-bowgun`, `heavy-bowgun`, `gunlance`, `long-sword`, `dual-blades`, **`sword-shield`**.
3. `thirdWeaponKind` permanece `heavy-bowgun` (histórico ADR); armas posteriores solo entran en `enabled`.
4. Prioridades viven en `@buildsmith/data` (`WeaponSkillPriority`, ADR 0009):
   - HBG: MHGH Meta Builds + selector de munición especial.
   - Gunlance: Priam GL Meta + Focus → shelling Normal/Long/Wide (mhdb).
   - Long Sword: Wilds LS Guide §2.1 + Focus Attack (Headsman's Hamus).
   - Dual Blades: Wilds DB Guide FAQ + Focus Element (Eternal Cusp).
   - Sword & Shield: Wilds SnS Guide §2.1 + Focus Element (Kyrie Verd).
5. Scoring de skills: ADR 0009, no `preferredSkillNames` del plugin.
6. Hints de Gogma Focus en UI: **solo el arma activa** (no texto combinado).

## Consecuencias

- UI lista Bow / LBG / HBG / Gunlance / Long Sword / Dual Blades / Sword & Shield.
- HBG: Focus = tabla/capacidad ammo; Special ammo aparte.
- Gunlance: Focus = shelling; sin builds elementales; sin Customize Bowgun.
- Long Sword: Focus = fila de stats; Crit Boost + Master's Touch + Quick Sheathe.
- Dual Blades: Element Focus meta; Burst max; Crit Boost + Master's Touch + Power Prolonger.
- Sword & Shield: Element Focus preferido; Crit Boost + Master's Touch + Offensive Guard; Burst soft-cap 1.
