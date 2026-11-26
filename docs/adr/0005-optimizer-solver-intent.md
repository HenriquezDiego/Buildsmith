# ADR 0005 — Intent: ILP con HiGHS (WASM) — confirmación en Fase 4

## Estado

Propuesto (intent Fase 1; decisión final en Fase 4 Bow)

## Contexto

El optimizador es programación con restricciones (piezas, ranuras, umbrales set/group, pins), no fuerza bruta. Debe correr en el navegador (Web Worker).

## Intent

Evaluar **HiGHS** compilado a WASM como solver ILP por defecto: maduro, usado en ciencia/ingeniería, licencia permissiva (MIT), viable en Worker.

## Alternativas a comparar en Fase 4

| Solver | Pros | Contras |
|---|---|---|
| HiGHS WASM | Robusto, ILP real | Tamaño del binario WASM; binding JS a cuidar |
| glpk.js | Pequeño, conocido en web | Menos rendimiento / mantenimiento |
| Heurística propia | Control total | Riesgo de suboptimalidad; más código |

## Decisión provisional

Documentar el intent ahora; **elegir e integrar** al implementar el optimizador Bow (Fase 4), con benchmark mínimo y ADR de aceptación/rechazo.

## Consecuencias

Ninguna en el esqueleto actual; evita bloquear el monorepo.
