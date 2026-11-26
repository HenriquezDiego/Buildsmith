# ADR 0004 — Layout del monorepo

## Estado

Aceptado (Fase 1 / 2026-11-26)

## Contexto

v1 sin backend: datos + motor reutilizable + cliente Vue. TypeScript estricto, pnpm.

## Decisión

```
apps/web          Vue 3 + Vite + Pinia + Vue Router + vue-i18n + UnoCSS
packages/data     Cliente mhdb, Zod, scripts de ingesta/caché local (no publica dumps)
packages/engine   Dominio + validación/optimizador (puro; Web Worker en el cliente)
docs/adr          Decisiones de arquitectura
```

- Tooling: ESLint flat, Vitest por paquete, CI en GitHub Actions.
- `rules.md` del producto **no** forma parte del repo (gitignore).

## Alternativas descartadas

| Opción | Por qué no |
|---|---|
| Backend Hono/Fastify en v1 | Fuera de alcance hasta necesidad concreta |
| Turborepo/Nx | Overhead; pnpm `-r` basta en v1 |
| Tailwind en lugar de UnoCSS | Ambos válidos; UnoCSS encaja con tokens atómicos ligeros |

## Consecuencias

- El engine no importa Vue ni Pinia.
- La web carga el engine en Worker cuando el optimizador exista.
