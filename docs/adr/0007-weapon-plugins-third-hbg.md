# ADR 0007 — Plugins de arma; HBG third, Gunlance fourth

## Estado

Aceptado (2026-11-26); **HBG first-class** (2026-11-27); **Gunlance first-class** (2026-11-27).

## Contexto

Fase 6: Bow + Light Bowgun vía plugins; la tercera arma quedó configurable (HBG). Priam GL Meta TU4 + mhdb `shell`/`shellLevel` habilitan Gunlance como cuarta arma.

## Decisión

1. Cada arma es un `WeaponPlugin` (kind, damageType, notes de UI).
2. Habilitados: `bow`, `light-bowgun`, `heavy-bowgun`, **`gunlance`**.
3. `thirdWeaponKind` permanece `heavy-bowgun` (histórico ADR); Gunlance entra solo en `enabled`.
4. Prioridades viven en `@buildsmith/data` (`WeaponSkillPriority`, ADR 0009):
   - HBG: MHGH Meta Builds + selector de munición especial.
   - Gunlance: Priam MHWilds Gunlance Meta (Auguring Omen / Odo-Udra-Gog) + Gogma Focus → shelling Normal/Long/Wide (mhdb).
5. Scoring de skills: ADR 0009, no `preferredSkillNames` del plugin.

## Consecuencias

- UI lista Bow / LBG / HBG / Gunlance.
- HBG: Focus = tabla/capacidad ammo; Special ammo aparte.
- Gunlance: Focus = tipo de shelling; sin Customize Bowgun; refuerzos Artian/Gogma reutilizan el path existente.
