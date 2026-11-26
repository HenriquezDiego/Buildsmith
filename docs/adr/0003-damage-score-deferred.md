# ADR 0003 — Score de daño aplazado hasta MV verificados

## Estado

Aceptado (Fase 0 / 2026-11-26)

## Contexto

El objetivo del producto incluye maximizar daño esperado. mhdb tiene hitzones por parte, pero `GET /motion-values` está vacío. Calculadoras como MathHunter tienen MV y combos, pero **sin API pública ni permiso de reutilización**; scrapear viola la política del proyecto. Un “golpe genérico” (MV=1) sería un supuesto inventado presentado como daño.

## Decisión

1. **No** calculamos ni mostramos DPS / daño esperado por golpe hasta tener motion values (u otra fuente verificada: mhdb, o tablas con permiso explícito del autor).
2. MathHunter (u otros calcs) se usan solo como **referencia humana** de verificación, no como dependencia de runtime.
3. El motor v1 avanza con dominio, validación de builds, restricciones, pins y (cuando exista objetivo medible sin MV) optimización estructural; el score de daño queda **feature-flagged / no expuesto en UI**.
4. Cuando existan MV verificados, se documentará la fórmula de “daño esperado por golpe” (no simulación de rotaciones) y se mostrará el parche/fuente en UI.

## Consecuencias

- Fases 3–5 no entregan “la mejor build por DPS” aún; sí el esqueleto y flujos de pins/validación.
- Evitamos números falsamente precisos.
