# ADR 0010 — Refuerzos Artian / Gogma

## Estado

Aceptado (2026-11-26)

## Contexto

Las armas Artian y Gogma Artian tienen **5 slots de refuerzo** (Attack / Affinity / Element / Sharpness-Ammo) con tiers II–EX. mhdb no expone esos datos. El modo ideal debe asumir un set meta completo y mostrarlo en el loadout.

## Decisión

1. Perfil curado `ARTIAN_REINFORCEMENT_PROFILE` en `@buildsmith/data` con valores y presets por arma (**NO VERIFICADO**, wiki / Mobalytics TU4).
2. `RandomPins.reinforcements` guarda los 5 bonos (ideal o pin futuro).
3. `OptimizeRequest.idealReinforcements` se aplica solo a armas **Gogma** (`isGogma`), no a Artian R8 base (caps de refuerzo más bajos).
4. Detección Gogma: entre armas `series == null` rarity ≥ 8, el mismo nombre aparece varias veces (variantes de Focus); Artian base tiene nombre único.
5. **Gogma Focus** (`attack` / `affinity` / `element`) se infiere de `affinity` mhdb (−10 / +15 / 0) en esas tres filas — coincide con tablas wiki (coatings Bow; rapid/caps LBG/HBG). Ideal filtra por `gogmaFocus` elegido; la UI muestra coating/ammo reales de la fila.
6. En modo ideal, si hay Gogma para el arma, se excluyen las Artian R8 base del beam de armas.
7. Regla wiki: como máximo **2 EX del mismo kind**. El meta Bow pide **3 Attack + 2 Element** en *kinds*, así que el ideal de tiers es **2× Attack EX + Attack III + 2× Element EX** (Mobalytics / Steam How-To Bow / r/MonsterHunterMeta).
8. La UI lista refuerzos **en vertical** bajo el arma (como el juego) con badge NO VERIFICADO. No modifican aún el score de skills (ADR 0006); solo el loadout / futuro daño.

## Consecuencias

- Ideal Bow: 2× Attack EX + Attack III + 2× Element EX (kinds: 3 Attack + 2 Element).
- Variante Affinity (Arkveld) no es el default del ideal v1.
- Pins de refuerzos del usuario pueden añadirse después sin cambiar el modelo.
- Cuando mhdb o un datamine permitido cubra refuerzos, se promociona el perfil.
