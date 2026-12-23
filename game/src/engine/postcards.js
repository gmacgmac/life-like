// Collecting season postcards (D150). They live with the rest of your things in `g.decor`, so they
// are hung up, moved and saved the same way. Pure, so each rule is pinned by a test.

import { POSTCARDS, postcardOf } from '../../data/postcards.js';
import { statusOf } from './decor.js';

const setOf = (country) => POSTCARDS.filter((c) => c.country === country);
// The stand only ever has the card for the season it is now.
export const cardOnSale = (country, season) => setOf(country).find((c) => c.season === season);

// A card goes straight in the box at home: it fits in your pocket, so it needs no van.
export function collectCard(decor, id) {
  if (!postcardOf(id)) return { ok: false, why: 'none' };
  if (statusOf(decor, id) !== 'none') return { ok: false, why: 'yours' };
  return { ok: true, decor: { ...decor, owned: [...decor.owned, { id, out: false, x: 0, y: 0 }] } };
}

export const collection = (decor, country) => setOf(country).map((card) => ({ item: card, status: statusOf(decor, card.id) }));
export const countCards = (decor, country) => collection(decor, country).filter((c) => c.status !== 'none').length;
// Every card from every country wins the golden plane ticket (D152): all flights are free from
// then on. It is worked out from the cards themselves, so there is nothing more to save or lose.
export const cardTotal = (decor) => ({ have: POSTCARDS.filter((c) => statusOf(decor, c.id) !== 'none').length, all: POSTCARDS.length });
export const hasGoldenTicket = (decor) => { const { have, all } = cardTotal(decor); return have === all; };
// All of a country's cards turn gold once you have every one, on the wall or in the box.
export const isGold = (decor, id) => {
  const country = postcardOf(id)?.country;
  return !!country && collection(decor, country).every((c) => c.status !== 'none');
};
