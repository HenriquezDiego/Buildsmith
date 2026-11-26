# ADR 0008 — Gogma, RNG y trascendencia (Fase 7)

## Estado

Aceptado (2026-11-26)

## Contexto

mhdb no expone pools/probabilidades de charms RNG ni de skills Gogma, ni trascendencia de armadura. La comunidad y la wiki sí publican cifras no datamineadas en API.

## Decisión

1. **RNG / Gogma pools y odds** viven como perfiles curados con `NO_VERIFICADO` + URL/fecha.
2. El engine estima **dificultad** de builds ideales (p.ej. 1/(#set×#group) para un par Gogma exacto) sin presentarla como dato de archivos del juego.
3. **Trascendencia**: esquema + flag `assumeTranscendence` en optimización; sin tabla verificada, el flag **no inventa slots** — solo anuncia que falta dato.
4. Armas Artian/Gogma se detectan por `series == null` en mhdb (ya usado en “alcanzable”).
5. **Pieza Gogma**: el arma cuenta como **+1 pieza** hacia el set skill y **+1** hacia el group skill rolled (consenso wiki/comunidad). No desbloquea el bonus sola; el beam de armadura prioriza piezas que completen esos umbrales.
6. **Preferencias meta** de set/group (p.ej. Gore Magala's Tyranny, Gogmapocalypse, Lord's Soul) viven en el perfil RNG curado (`skillPreferences`, NO VERIFICADO / Game8). Dominan el ranking ideal frente al desempate por id/activabilidad sola.

## Consecuencias

- UI muestra badges NO VERIFICADO en dificultad RNG.
- Ideal Artian prueba pares set×group activables y arma armadura en consecuencia.
- Cuando mhdb o un datamine con permiso aporte cifras, se promociona el perfil.
