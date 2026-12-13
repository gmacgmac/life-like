// Shopping lists you write yourself at the caravan desk (D114). You carry up to two, List A
// and List B; each is for one shop and holds up to eight things. Pure, so it is all testable.

import { productName } from './catalogue.js';

export const MAX_ITEMS = 8;
export const LIST_NAMES = ['List A', 'List B'];
export const emptyHands = () => [null, null];

// A shop's catalogue lists a product once per aisle it appears in (Waitrose has bread three
// times over), so the desk shows each thing once.
export const uniqueProducts = (catalogue) => [...new Map(catalogue.map((p) => [p.id, p])).values()];

// The aisle buttons: everything, then each aisle the shop actually stocks, in shop order.
export const aislesOf = (catalogue) => ['all', ...new Set(catalogue.map((p) => p.aisle))];

// What the desk shows: one aisle (or all), narrowed by every word typed.
export function pickable(catalogue, aisle = 'all', search = '') {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return uniqueProducts(catalogue).filter((p) => (aisle === 'all' || p.aisle === aisle)
    && words.every((w) => productName(p).toLowerCase().includes(w)));
}

// Writing on a list that is for another shop starts it afresh; the same shop carries on.
export const startWriting = (current, shopId) =>
  current?.shopId === shopId ? current : { shopId, ids: [] };

// Ticking a thing on or off. A full list stays as it is.
export function toggleItem(list, id) {
  if (list.ids.includes(id)) return { ...list, ids: list.ids.filter((x) => x !== id) };
  if (list.ids.length >= MAX_ITEMS) return list;
  return { ...list, ids: [...list.ids, id] };
}

// The list a shop trip runs on: the things this shop sells, and how many it does not.
export function listForShop(own, catalogue) {
  const sold = new Map(catalogue.map((p) => [p.id, p]));
  const list = own.ids.map((id) => sold.get(id)).filter(Boolean);
  return { list, notSold: own.ids.length - list.length };
}
