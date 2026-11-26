# ADR 0002 — Perfiles RNG comunitarios marcados NO VERIFICADO

## Estado

Aceptado (Fase 0 / 2026-11-26)

## Contexto

mhdb expone stubs de talismanes aleatorios (`random: true`, skills vacíos) y variantes Gogma Artian por focus, pero **no** pools ni probabilidades de skills RNG. La comunidad publica tablas (calculadoras de charms, discusiones Gogma).

## Decisión

1. En v1 cargamos **perfiles de datos curados** (`MetaProfile`-like / `RngProfile`) con URL, fecha de consulta y parche cuando se conozca.
2. Toda cifra de rareza/probabilidad/pool de origen comunitario se etiqueta **`NO VERIFICADO`** en código, snapshots curados y UI.
3. Los **pins** del usuario son la fuente de verdad para “con lo que tengo”; el ranking de dificultad usa los perfiles con aviso visible.
4. No inventamos odds propias. Si aparece datamine verificable en mhdb u otra fuente con permiso, se promociona el perfil y se quita la etiqueta.

## Consecuencias

- El tier “alcanzable razonable” es útil pero explícitamente no científico hasta verificación.
- Hay que mantener citas y fechas al actualizar perfiles.
