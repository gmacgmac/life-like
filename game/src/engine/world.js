// Builds a shop you can walk through: bays of shelving, a slot grid, stock in the slots and
// shoppers in the way. Geometry lives here so the art never invents a position of its own.

import { siblingsOf, shelfPrice } from './catalogue.js';
import { pick } from './list.js';

export const LAYOUT = {
  floorY: 452,        // the line the player stands on
  shelfTop: 200,      // top of a bay: just above head height, so every shelf is reachable
  shelfBottom: 420,   // bottom board, clear of the floor
  bayGap: 96,         // walking room between bays
  entryPad: 580,      // the front of the shop: door, decorations and the tills
  clothesPad: 330,    // and in a shop that sells them, the clothes corner past the tills (D158)
  tillX: 440,         // tills by the door, as in a real shop, so paying is on the way out
  tillPad: 140,       // a little room after the last bay
  slotPad: 6,
};

export const levelHeight = (shop) =>
  (LAYOUT.shelfBottom - LAYOUT.shelfTop) / shop.shelfLevels;

// Level 0 is the top shelf, so "up" in the controls is "up" on the shelving.
export const levelY = (shop, level) =>
  LAYOUT.shelfTop + levelHeight(shop) * (level + 1);

export const SIDES = 2;   // every aisle has shelving on both sides; you turn to face one

// As a product runs out, what is left gets dearer. The last one on the shelf costs this
// much more than the first, which is what makes a crowd racing you for it expensive as well
// as annoying.
export const SCARCITY_PREMIUM = 0.6;

// Some lines are on special. Staff keep refilling them, so they stay cheap and available:
// a reliable, thin margin, against the fat margin on something scarce that runs out.
export const SPECIAL_DISCOUNT = 0.7;
export const SHOPPER_LIST_SIZE = 3;

const entryOf = (shop) => LAYOUT.entryPad + (shop.clothes ? LAYOUT.clothesPad : 0);
export function buildWorld(shop, catalogue, list, random) {
  const bayWidth = shop.slotsPerBay * shop.slotWidth;
  const bays = shop.aisles.map((aisle, i) => ({
    aisle,
    index: i,
    x: entryOf(shop) + i * (bayWidth + LAYOUT.bayGap),
    width: bayWidth,
  }));

  const slots = [];
  for (const bay of bays) {
    for (let side = 0; side < SIDES; side++) {
      for (let level = 0; level < shop.shelfLevels; level++) {
        for (let col = 0; col < shop.slotsPerBay; col++) {
          slots.push({
            bay: bay.index,
            aisle: bay.aisle,
            side,
            level,
            col,
            x: bay.x + col * shop.slotWidth + shop.slotWidth / 2,
            y: levelY(shop, level),
            product: null,
            count: 0,
          });
        }
      }
    }
  }

  stockShelves({ shop, slots, catalogue, list, random });

  const width = entryOf(shop) + bays.length * (bayWidth + LAYOUT.bayGap) + LAYOUT.tillPad;
  const tillX = LAYOUT.tillX;

  const world = { shop, bays, slots, width, tillX, clothesX: shop.clothes ? LAYOUT.entryPad + LAYOUT.clothesPad / 2 : null, shoppers: placeShoppers(shop, bays, random) };
  world.stockAtOpening = countStock(slots);
  world.specials = pickSpecials(shop, slots, random);
  world.staff = placeStaff(shop, bays, random);
  giveShoppersLists(world, list, random);
  return world;
}

// Every wanted item is placed first, in its own aisle, so a list is always completable.
// Then lookalikes, because a shelf of unrelated products would be no challenge at all.
function stockShelves({ shop, slots, catalogue, list, random }) {
  const free = (aisle) => slots.filter((s) => !s.product && (!aisle || s.aisle === aisle));
  const take = (pool) => pool.splice(Math.floor(random() * pool.length), 1)[0];

  for (const wanted of list) {
    const pool = free(wanted.aisle);
    const slot = take(pool.length ? pool : free());
    slot.product = wanted;
    slot.count = 1 + Math.floor(random() * 2);
  }

  // Filling by plain random pick turned a shelf into forty of the same box whenever an
  // aisle had few products: a small decoy pool got drawn over and over. Pick the
  // least-used candidate from a handful of tries instead, so stock spreads out.
  const used = new Map();
  const usage = (p) => used.get(p.id) ?? 0;
  const leastUsed = (pool) => {
    let best = null;
    for (let i = 0; i < 6; i++) {
      const candidate = pick(pool, random);
      if (!candidate) continue;
      if (!best || usage(candidate) < usage(best)) best = candidate;
      if (usage(best) === 0) break;
    }
    return best;
  };

  const decoys = list.flatMap((w) => siblingsOf(w, catalogue));
  for (const slot of slots) {
    if (slot.product) continue;
    const sameAisle = catalogue.filter((p) => p.aisle === slot.aisle);
    const aisleDecoys = decoys.filter((d) => d.aisle === slot.aisle);
    const wantDecoy = random() < shop.decoyChance && aisleDecoys.length > 0;
    const pool = wantDecoy ? aisleDecoys : sameAisle;
    const chosen = leastUsed(pool.length ? pool : sameAisle)
      ?? leastUsed(catalogue)
      ?? catalogue[0];
    slot.product = chosen;
    slot.count = 1 + Math.floor(random() * 3);
    used.set(chosen.id, usage(chosen) + 1);
  }
}

function placeShoppers(shop, bays, random) {
  const out = [];
  for (let i = 0; i < shop.shopperCount; i++) {
    const bay = bays[Math.floor(random() * bays.length)];
    out.push({
      side: Math.floor(random() * SIDES),
      x: bay.x + random() * bay.width,
      target: bay.x + random() * bay.width,
      speed: 18 + random() * 26,
      facing: random() < 0.5 ? -1 : 1,
      look: Math.floor(random() * 1e6),   // a seed for their own look, not one of the ten
      annoy: 0,        // how fed up they are with being pushed
      shoving: 0,      // counts down while they are shoving back
      nudged: 0,
      reach: null,     // the slot they are reaching for, and how long they have been at it
      nextGrab: 4 + random() * 8,
    });
  }
  return out;
}

// The slot the player's hand is over: the nearest column in whichever bay they are standing
// at, on the level they have chosen. Walking therefore scans the shelf, with no aim button.
export function slotUnderHand(world, playerX, level, side = 0) {
  const { shop } = world;
  for (const bay of world.bays) {
    if (playerX < bay.x || playerX > bay.x + bay.width) continue;
    const col = Math.min(shop.slotsPerBay - 1, Math.max(0, Math.floor((playerX - bay.x) / shop.slotWidth)));
    return world.slots.find((s) =>
      s.bay === bay.index && s.side === side && s.level === level && s.col === col) ?? null;
  }
  return null;
}

// The slot under a point in world space, for clicking straight at a product. Clicking is
// how you reach without walking the hand along the shelf.
export function slotAtPoint(world, x, y, side = 0) {
  const { shop } = world;
  if (y < LAYOUT.shelfTop || y > LAYOUT.shelfBottom + 24) return null;
  const level = Math.min(shop.shelfLevels - 1,
    Math.max(0, Math.floor((y - LAYOUT.shelfTop) / levelHeight(shop))));
  for (const bay of world.bays) {
    if (x < bay.x || x > bay.x + bay.width) continue;
    const col = Math.min(shop.slotsPerBay - 1, Math.floor((x - bay.x) / shop.slotWidth));
    return world.slots.find((s) =>
      s.bay === bay.index && s.side === side && s.level === level && s.col === col) ?? null;
  }
  return null;
}

// How much of a product was on the shelves when the shop opened, so scarcity can be measured
// against it rather than against a guess.
function countStock(slots) {
  const counts = new Map();
  for (const slot of slots) {
    if (!slot.product) continue;
    counts.set(slot.product.id, (counts.get(slot.product.id) ?? 0) + slot.count);
  }
  return counts;
}

export const stockLeft = (world, productId) =>
  world.slots.reduce((n, s) => n + (s.product?.id === productId ? s.count : 0), 0);

// 0 when the shelves are as full as they were, 1 when the product has run out.
export function scarcityOf(world, productId) {
  const opened = world.stockAtOpening?.get(productId) ?? 0;
  if (opened <= 0) return 0;
  const left = stockLeft(world, productId);
  return Math.min(1, Math.max(0, 1 - left / opened));
}

// What the shelf is asking for it right now.
export function livePrice(world, product) {
  const base = shelfPrice(product, world.shop);
  const premium = 1 + scarcityOf(world, product.id) * SCARCITY_PREMIUM;
  const offer = world.specials?.has(product.id) ? SPECIAL_DISCOUNT : 1;
  return Math.round(base * premium * offer * 100) / 100;
}

// Lines on special, chosen from what is actually stocked so a special is never a product
// the shop does not sell.
function pickSpecials(shop, slots, random) {
  const stocked = [...new Set(slots.map((s) => s.product?.id).filter(Boolean))];
  const specials = new Set();
  const wanted = Math.min(shop.specialCount ?? 6, stocked.length);
  while (specials.size < wanted && stocked.length) {
    specials.add(stocked.splice(Math.floor(random() * stocked.length), 1)[0]);
  }
  return specials;
}

// Every shopper gets their own list. This is where demand comes from: the crowd is the
// market, not decoration. Some of the player's list is deliberately on other people's, so
// there is a genuine race for it.
function giveShoppersLists(world, playerList, random) {
  const stocked = [...new Set(world.slots.map((s) => s.product).filter(Boolean))];
  for (const shopper of world.shoppers) {
    const wants = [];
    // One contested item, so the crowd and the player are after the same things.
    if (playerList.length && random() < 0.7) {
      wants.push(playerList[Math.floor(random() * playerList.length)]);
    }
    while (wants.length < SHOPPER_LIST_SIZE && stocked.length) {
      const pick = stocked[Math.floor(random() * stocked.length)];
      if (!wants.some((w) => w.id === pick.id)) wants.push(pick);
    }
    shopper.wants = wants;
    shopper.got = [];
    shopper.gaveUpOn = new Set();
  }
}

// How many shoppers still want this. The player cannot see the lists, only what people
// take, so this drives behaviour and street prices rather than being shown as a number.
export const demandFor = (world, productId) =>
  world.shoppers.filter((s) => s.wants?.some((w) => w.id === productId)).length;

export const isSpecial = (world, productId) => world.specials?.has(productId) ?? false;

// Red when it is cheaper than usual, blue when scarcity has pushed it above.
export function priceState(world, product) {
  const base = shelfPrice(product, world.shop);
  const now = livePrice(world, product);
  if (now < base - 0.004) return 'special';
  if (now > base + 0.004) return 'risen';
  return 'normal';
}

// Shelf-fillers. They work one side each and only ever touch the specials.
function placeStaff(shop, bays, random) {
  const out = [];
  for (let i = 0; i < (shop.staffCount ?? 1); i++) {
    const bay = bays[Math.floor(random() * bays.length)];
    out.push({
      side: i % SIDES,
      x: bay.x + random() * bay.width,
      speed: 32,
      facing: 1,
      phase: 0, walk: 0, breath: 0,
      reach: null, pause: 0,
    });
  }
  return out;
}
