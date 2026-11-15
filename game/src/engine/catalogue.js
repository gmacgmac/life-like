// Expands product families into individual products and prices them. Pure: no canvas, no
// randomness, no state — so it is all directly testable.

import { FAMILIES } from '../../data/products.js';

export const MULTIPACK_DISCOUNT = 0.85;  // a 3-pack costs 3 x 0.85 of a single

// One product on a shelf. `id` is the identity the till compares, so an exact match means
// the same variant, the same size and the same pack — design decision D2.
export function expandFamily(family) {
  const out = [];
  for (const variant of family.variants) {
    for (const size of family.sizes) {
      for (const pack of family.packs) {
        out.push({
          id: `${family.id}|${variant.name}|${size.label}|${pack}`,
          familyId: family.id,
          aisle: family.aisle,
          noun: family.noun,
          variant: variant.name,
          colour: variant.colour,
          shape: family.shape,
          size: size.label,
          pack,
          price: priceOf(family.basePrice, size.mult, pack),
        });
      }
    }
  }
  return out;
}

export function priceOf(basePrice, sizeMult, pack) {
  const packMult = pack > 1 ? pack * MULTIPACK_DISCOUNT : 1;
  return Math.round(basePrice * sizeMult * packMult * 100) / 100;
}

// What the shopping list says and what the shelf label says — one function, so the list can
// never describe a product differently from the shelf.
export function productName(p) {
  const head = p.variant ? `${p.variant} ${p.noun}` : capitalise(p.noun);
  const parts = [head];
  if (p.size) parts.push(p.size);
  if (p.pack > 1) parts.push(`${p.pack}-pack`);
  return parts.join(', ');
}

const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const shelfPrice = (p, shop) => Math.round(p.price * shop.priceMultiplier * 100) / 100;

export const money = (n) => `£${n.toFixed(2)}`;

// Every product this shop could stock, in the order its aisles are listed.
export function catalogueFor(shop) {
  const out = [];
  for (const aisle of shop.aisles) {
    for (const family of FAMILIES) {
      if (family.aisle !== aisle) continue;
      if (family.season && family.season !== shop.season) continue;
      out.push(...expandFamily(family));
    }
  }
  return out;
}

// Products that are easy to mistake for `target`: same family, different identity. These are
// what make a shelf hard, so a shop with no siblings in stock is trivially easy.
export const siblingsOf = (target, catalogue) =>
  catalogue.filter((p) => p.familyId === target.familyId && p.id !== target.id);
