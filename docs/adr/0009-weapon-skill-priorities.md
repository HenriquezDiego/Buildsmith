# ADR 0009 — Prioridades de skills por arma

## Estado

Aceptado (2026-11-26)

## Contexto

El optimizador v1 maximiza skills ponderadas (ADR 0006). Los pesos vivían repartidos entre plugins (`preferredSkillNames`), perfiles meta y `targetsForElement`, sin una lista clara por arma ni fuentes citadas. El usuario necesita ver y auditar la prioridad con la que se construyen las builds.

## Decisión

1. **Fuente única** en `@buildsmith/data`: `WeaponSkillPriority` por `weaponKind` (Bow, LBG, HBG), con `rank`, `weight`, `role` y `attribution` (URLs community TU4, `NO_VERIFICADO` vs archivos del juego).
2. Modo elemento/monstruo y perfiles meta **consumen** ese baseline (overlay opcional de Element Attack / variantes finas).
3. Plugins de arma **no** aportan pesos de scoring; solo damageType / notas de UI.
4. La UI muestra la lista ordenada al elegir el arma.

## Consecuencias

- Cambiar meta = editar datos citables, no hardcode en el beam.
- Guías community pueden divergir (p. ej. Burst Lv1 vs más puntos en LBG); el perfil documenta el consenso elegido y queda revisable.
- Variantes Pierce/Spread/elemental quedan para perfiles meta futuros, no para el baseline v1.
