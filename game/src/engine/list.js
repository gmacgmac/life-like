// The shopping list, the till, and the receipt. Pure functions over plain data.
//
// Design decisions enforced here:
//   D2 the list matches exactly — same variant, size and pack, or it is not the item
//   D3 nothing tells the player right from wrong until the receipt is built
//   D5 a wrong item is not a penalty; it is kept and becomes tradeable stock

import { shelfPrice } from './catalogue.js';

// Deterministic RNG so a shop can be rebuilt identically from a seed, and so the tests do
// not depend on Math.random.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = (arr, random) => arr[Math.floor(random() * arr.length)];

// A list the player can actually afford, with no family used twice — two bath bombs on one
// list would be cruel rather than hard, and the decoys already supply the difficulty.
export function generateList(shop, allStock, budget, random) {
  // A supermarket list is a food list, even though the shop sells more than food.
  const catalogue = shop.listFrom ? allStock.filter((p) => shop.listFrom.includes(p.aisle)) : allStock;
  const byFamily = new Map();
  for (const p of catalogue) {
    if (!byFamily.has(p.familyId)) byFamily.set(p.familyId, []);
    byFamily.get(p.familyId).push(p);
  }

  const chosen = [];
  let spend = 0;
  const price = (p) => shelfPrice(p, shop);
  const add = (p) => { chosen.push(p); spend = Math.round((spend + price(p)) * 100) / 100; };

  // Pass one paces the spend: each pick must fit the budget still to come divided by the
  // items still to find, so an early splurge cannot leave the last items unaffordable.
  const pool = [...byFamily.keys()];
  while (chosen.length < shop.listSize && pool.length) {
    const familyId = pool.splice(Math.floor(random() * pool.length), 1)[0];
    const share = (budget - spend) / (shop.listSize - chosen.length);
    const fits = byFamily.get(familyId).filter((p) => price(p) <= share);
    if (fits.length) add(pick(fits, random));
  }

  // Pass two fills any gap from whatever is still affordable at all, cheapest first, so a
  // list is always completable. A list the player cannot finish would not be hard, it
  // would be broken.
  if (chosen.length < shop.listSize) {
    const used = new Set(chosen.map((p) => p.familyId));
    const rest = catalogue
      .filter((p) => !used.has(p.familyId))
      .sort((a, b) => price(a) - price(b));
    for (const p of rest) {
      if (chosen.length >= shop.listSize) break;
      if (used.has(p.familyId) || spend + price(p) > budget) continue;
      used.add(p.familyId);
      add(p);
    }
  }

  return chosen;
}

// The till. Items are scanned in the order they went into the trolley; anything that would
// push the player past their money is left at the till rather than silently overdrawing.
export function buildReceipt({ list, bag, budget, shop }) {
  const scanned = [];
  const leftAtTill = [];
  const refused = [];
  const takenOf = new Map();
  const limit = shop.maxPerCustomer ?? Infinity;
  let spent = 0;

  for (const product of bag) {
    // Two per customer. Clearing a shelf of something other people need is not allowed,
    // which is also what stops a player cornering the market outright.
    const already = takenOf.get(product.id) ?? 0;
    if (already >= limit) { refused.push(product); continue; }
    takenOf.set(product.id, already + 1);

    // You pay what the shelf said when you picked it up, not what it costs by the time you
    // reach the till. Scarcity must not reprice the trolley behind the player's back.
    const price = product.paid ?? shelfPrice(product, shop);
    if (spent + price > budget) { leftAtTill.push(product); continue; }
    spent = Math.round((spent + price) * 100) / 100;
    scanned.push({ product, price });
  }

  // Two passes. Exact identities are claimed first, so a correct item is never spent on the
  // wrong line. Only then does each empty line adopt a same-family lookalike, which is what
  // lets the receipt say "you got Lavender - the list said Vanilla" instead of showing a
  // blank. An adopted lookalike is still wrong, and is still kept.
  // Claims are tracked by position, never by object identity: the shelf hands out the same
  // product object for every slot holding that product, so two of a thing are the same
  // reference twice and a Set of products would silently merge them.
  const claimed = new Set();
  const claim = (match) => {
    const i = scanned.findIndex((s, n) => !claimed.has(n) && match(s.product));
    if (i === -1) return -1;
    claimed.add(i);
    return i;
  };

  const lines = list.map((wanted) => {
    const at = claim((p) => p.id === wanted.id);
    return { wanted, at, got: at === -1 ? null : scanned[at].product, correct: at !== -1 };
  });
  for (const line of lines) {
    if (line.correct) continue;
    line.at = claim((p) => p.familyId === line.wanted.familyId);
    line.got = line.at === -1 ? null : scanned[line.at].product;
  }

  const exact = new Set(lines.filter((l) => l.correct).map((l) => l.at));
  scanned.forEach((s, i) => { s.correct = exact.has(i); });
  const surplus = scanned.filter((s) => !s.correct).map((s) => s.product);
  const listSpend = round2(scanned.filter((s) => s.correct).reduce((n, s) => n + s.price, 0));
  const stockSpend = round2(scanned.filter((s) => !s.correct).reduce((n, s) => n + s.price, 0));

  const correctCount = lines.filter((l) => l.correct).length;
  return {
    lines, scanned, surplus, leftAtTill, refused,
    listSpend, stockSpend,
    spent, budget,
    change: Math.round((budget - spent) * 100) / 100,
    correctCount,
    total: list.length,
    perfect: correctCount === list.length && surplus.length === 0
      && leftAtTill.length === 0 && refused.length === 0,
  };
}

const round2 = (n) => Math.round(n * 100) / 100;
