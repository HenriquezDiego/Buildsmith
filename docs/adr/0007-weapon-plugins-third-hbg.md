# ADR 0007 — Plugins de arma; HBG third, luego Gunlance y Long Sword

## Estado

Aceptado (2026-11-26); **HBG first-class** (2026-11-27); **Gunlance** (2026-11-27); **Long Sword** (2026-12-01).

## Contexto

Fase 6: Bow + Light Bowgun vía plugins; la tercera arma quedó configurable (HBG). Luego se añadieron Gunlance (Priam) y Long Sword (Wilds LS Guide / timmy & Mikalya).

## Decisión

1. Cada arma es un `WeaponPlugin` (kind, damageType, notes de UI).
2. Habilitados: `bow`, `light-bowgun`, `heavy-bowgun`, `gunlance`, **`long-sword`**.
3. `thirdWeaponKind` permanece `heavy-bowgun` (histórico ADR); armas posteriores solo entran en `enabled`.
4. Prioridades viven en `@buildsmith/data` (`WeaponSkillPriority`, ADR 0009):
   - HBG: MHGH Meta Builds + selector de munición especial.
   - Gunlance: Priam GL Meta + Focus → shelling Normal/Long/Wide (mhdb).
   - Long Sword: Wilds Longsword Guide §2.1 + Focus Attack/Affinity/Element (Headsman's Hamus).
5. Scoring de skills: ADR 0009, no `preferredSkillNames` del plugin.
6. Hints de Gogma Focus en UI: **solo el arma activa** (no texto combinado).

## Consecuencias

- UI lista Bow / LBG / HBG / Gunlance / Long Sword.
- HBG: Focus = tabla/capacidad ammo; Special ammo aparte.
- Gunlance: Focus = shelling; sin builds elementales; sin Customize Bowgun.
- Long Sword: Focus = fila de stats; elemento sí (raw flavored / full ele); Crit Boost + Master's Touch + Quick Sheathe.
