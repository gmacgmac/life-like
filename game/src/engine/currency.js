// Pounds and euros (D134): your purse holds pounds and your E-purse holds euros. Abroad,
// things cost euros. Swapping is free at the airport money shop, or quick in the phone app for
// a small fee. Pure, so each rule is pinned by a test.

import { ABROAD } from './travel.js';

export const EURO_RATE = 1.2;      // €1.20 for each £1, close to the real rate
export const SWAP_FEE = 0.5;       // pounds, taken by the phone app on each swap
export const euro = (n) => `€${n.toFixed(2)}`;
export const usesEuros = (place) => ABROAD.includes(place);

const round2 = (n) => Math.round(n * 100) / 100;

// The swaps offered: pounds into euros, and euros back into pounds.
export const SWAPS = [true, false].flatMap((toEuros) =>
  [5, 10, 20].map((pounds) => ({ toEuros, pounds, euros: round2(pounds * EURO_RATE) })));

// One swap; null if you have not got enough, the fee included. The fee is in pounds.
export function swapMoney({ purse, euros }, { toEuros, pounds, euros: e }, fee = 0) {
  if (toEuros) {
    if (purse < pounds + fee) return null;
    return { purse: round2(purse - pounds - fee), euros: round2(euros + e) };
  }
  if (euros < e || purse + pounds < fee) return null;
  return { purse: round2(purse + pounds - fee), euros: round2(euros - e) };
}

// E-Loyds (D135): the Loyds card for euros. Abroad you pay from the E-purse; when it runs short
// E-Loyds pays, until you owe more than €24 (the same as Loyds' £20). Null if neither can.
export const E_CARD_LIMIT = 24;
export function payEuros({ euros, ecard }, price) {
  if ((euros ?? 0) >= price) return { euros: round2(euros - price), ecard: ecard ?? { owed: 0 }, onCard: false };
  if ((ecard?.owed ?? 0) <= E_CARD_LIMIT) return { euros: euros ?? 0, ecard: { owed: round2((ecard?.owed ?? 0) + price) }, onCard: true };
  return null;
}
