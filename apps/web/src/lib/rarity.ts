/**
 * MH Wilds equipment rarity colors (Rare 1–8).
 * Source: Monster Hunter Wiki "Help:Item Colors" → MHWilds
 * (https://monsterhunterwiki.org/wiki/Help:Item_Colors).
 */
const RARITY_COLORS: Readonly<Record<number, string>> = {
  1: "#969696",
  2: "#DEDEDE",
  3: "#A4C43B",
  4: "#47A33F",
  5: "#5CAEBB",
  6: "#575FD9",
  7: "#9272E3",
  8: "#C76D46",
};

/** Hex color for a rarity, or undefined when unknown / out of 1–8. */
export function rarityColor(rarity: number | undefined): string | undefined {
  if (rarity === undefined) return undefined;
  return RARITY_COLORS[rarity];
}
