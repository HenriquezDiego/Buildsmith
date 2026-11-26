# ADR 0010 — Refuerzos Artian / Gogma

## Estado

Aceptado (2026-11-26)

## Contexto

Las armas Artian y Gogma Artian tienen **5 slots de refuerzo** (Attack / Affinity / Element / Sharpness-Ammo) con tiers II–EX. mhdb no expone esos datos. El modo ideal debe asumir un set meta completo y mostrarlo en el loadout.

## Decisión

1. Perfil curado `ARTIAN_REINFORCEMENT_PROFILE` en `@buildsmith/data` con valores y presets por arma (**NO VERIFICADO**, wiki / Mobalytics TU4).
2. `RandomPins.reinforcements` guarda los 5 bonos (ideal o pin futuro).
3. `OptimizeRequest.idealReinforcements` se aplica cuando el arma elegida es Artian (`series == null` / `isArtian`) y no hay pin de refuerzos.
4. Regla wiki: como máximo **2 EX del mismo kind**. El meta Bow pide **3 Attack + 2 Element** en *kinds*, así que el ideal de tiers es **2× Attack EX + Attack III + 2× Element EX** (Mobalytics / Steam How-To Bow / r/MonsterHunterMeta).
5. La UI lista refuerzos bajo el arma con badge NO VERIFICADO. No modifican aún el score de skills (ADR 0006); solo el loadout / futuro daño.

## Consecuencias

- Ideal Bow: 2× Attack EX + Attack III + 2× Element EX (kinds: 3 Attack + 2 Element).
- Variante Affinity (Arkveld) no es el default del ideal v1.
- Pins de refuerzos del usuario pueden añadirse después sin cambiar el modelo.
- Cuando mhdb o un datamine permitido cubra refuerzos, se promociona el perfil.
