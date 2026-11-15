import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { catalogueFor, shelfPrice } from '../src/engine/catalogue.js';
import { rng, generateList, buildReceipt } from '../src/engine/list.js';
import {
  buildWorld, slotUnderHand, slotAtPoint, levelY, livePrice, scarcityOf,
  demandFor, priceState,
  LAYOUT, SIDES, SCARCITY_PREMIUM,
} from '../src/engine/world.js';

const shop = getShop();
const catalogue = catalogueFor(shop);
const build = (seed = 11) => {
  const list = generateList(shop, catalogue, 18, rng(seed));
  return { list, world: buildWorld(shop, catalogue, list, rng(seed)) };
};

test('every aisle is stocked on both sides', () => {
  const { world } = build();
  for (const bay of world.bays) {
    for (let side = 0; side < SIDES; side++) {
      const here = world.slots.filter((s) => s.bay === bay.index && s.side === side);
      assert.equal(here.length, shop.slotsPerBay * shop.shelfLevels);
      assert.ok(here.every((s) => s.product), `${bay.aisle} side ${side} has empty slots`);
    }
  }
});

test('the hand only finds stock on the side you are facing', () => {
  const { world } = build();
  const bay = world.bays[0];
  const x = bay.x + shop.slotWidth / 2;
  const front = slotUnderHand(world, x, 1, 0);
  const behind = slotUnderHand(world, x, 1, 1);
  assert.equal(front.side, 0);
  assert.equal(behind.side, 1);
  assert.notEqual(front, behind, 'the two sides must be different shelves');
});

test('clicking a point finds the slot on the side you are facing', () => {
  const { world } = build();
  const bay = world.bays[1];
  const x = bay.x + shop.slotWidth * 2;
  const y = levelY(shop, 2) - 4;
  assert.equal(slotAtPoint(world, x, y, 0).side, 0);
  assert.equal(slotAtPoint(world, x, y, 1).side, 1);
  assert.equal(slotAtPoint(world, x, LAYOUT.shelfTop - 40, 0), null, 'above the shelving is nothing');
});

test('every item on the list is somewhere in the shop', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const { list, world } = build(seed);
    for (const wanted of list) {
      const found = world.slots.some((s) => s.product.id === wanted.id && s.count > 0);
      assert.ok(found, `seed ${seed}: nothing stocks ${wanted.id}`);
    }
  }
});

test('shoppers are spread across both sides over many shops', () => {
  const sides = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    for (const s of build(seed).world.shoppers) sides.add(s.side);
  }
  assert.deepEqual([...sides].sort(), [0, 1], 'shoppers should not all be on one side');
});

test('a product gets dearer as the shelves empty, and costs most when it is the last one', () => {
  const { world } = build(5);
  const target = world.slots.find((s) => s.count > 0).product;
  const opening = livePrice(world, target);
  assert.equal(scarcityOf(world, target.id), 0, 'a full shelf is not scarce');

  // Empty every slot but one.
  const holding = world.slots.filter((s) => s.product.id === target.id && s.count > 0);
  holding.slice(1).forEach((s) => { s.count = 0; });
  holding[0].count = 1;
  const lastOne = livePrice(world, target);
  assert.ok(lastOne > opening, `last one (${lastOne}) should cost more than ${opening}`);

  holding[0].count = 0;
  assert.equal(scarcityOf(world, target.id), 1, 'sold out is fully scarce');
  assert.equal(livePrice(world, target),
    Math.round(opening * (1 + SCARCITY_PREMIUM) * 100) / 100);
});

test('you pay what the label said when you picked it up, not what it costs later', () => {
  const { list, world } = build(6);
  const wanted = list[0];
  const slot = world.slots.find((s) => s.product.id === wanted.id && s.count > 0);
  const paid = livePrice(world, slot.product);
  const taken = { ...slot.product, paid };

  // The rest of the stock disappears, driving the price up after the fact.
  world.slots.forEach((s) => { if (s.product.id === wanted.id) s.count = 0; });
  assert.ok(livePrice(world, wanted) > paid, 'the shelf price should have risen');

  const receipt = buildReceipt({ list: [wanted], bag: [taken], budget: 99, shop });
  assert.equal(receipt.spent, paid);
});

test('every shopper carries their own list, and some of it is the player’s', () => {
  let contested = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const { list, world } = build(seed);
    for (const s of world.shoppers) {
      assert.ok(s.wants.length > 0, 'a shopper with no list is just scenery');
      const ids = s.wants.map((w) => w.id);
      assert.equal(new Set(ids).size, ids.length, 'a shopper wants the same thing twice');
      if (s.wants.some((w) => list.some((p) => p.id === w.id))) contested += 1;
    }
  }
  assert.ok(contested > 0, 'nobody is ever after the same thing as the player');
});

test('demand counts the shoppers who still want a thing, and drops when they get it', () => {
  const { world } = build(4);
  const shopper = world.shoppers[0];
  const want = shopper.wants[0];
  const before = demandFor(world, want.id);
  assert.ok(before >= 1);
  shopper.wants = shopper.wants.filter((w) => w.id !== want.id);
  assert.equal(demandFor(world, want.id), before - 1);
});

test('a special is cheaper than usual and shows red; scarcity shows blue', () => {
  const { world } = build(9);
  const special = [...world.specials][0];
  const product = world.slots.find((s) => s.product.id === special).product;
  assert.ok(livePrice(world, product) < shelfPrice(product, shop), 'a special must be cheaper');
  assert.equal(priceState(world, product), 'special');

  const plain = world.slots.find((s) => !world.specials.has(s.product.id)).product;
  assert.equal(priceState(world, plain), 'normal');
  world.slots.forEach((s) => { if (s.product.id === plain.id) s.count = 0; });
  assert.equal(priceState(world, plain), 'risen');
});

test('the till refuses more than the shop allows of any one thing', () => {
  const { world } = build(2);
  const product = world.slots.find((s) => s.count > 0).product;
  const bag = [product, product, product, product];
  const receipt = buildReceipt({ list: [], bag, budget: 999, shop });
  assert.equal(receipt.scanned.length, shop.maxPerCustomer);
  assert.equal(receipt.refused.length, bag.length - shop.maxPerCustomer);
  assert.equal(receipt.perfect, false);
});

test('the receipt separates what the list cost from what the trading stock cost', () => {
  const { list, world } = build(7);
  const wanted = list[0];
  const extra = world.slots.find((s) => !list.some((p) => p.id === s.product.id)).product;
  const receipt = buildReceipt({ list: [wanted], bag: [wanted, extra], budget: 999, shop });
  assert.equal(receipt.listSpend, shelfPrice(wanted, shop));
  assert.equal(receipt.stockSpend, shelfPrice(extra, shop));
  assert.equal(Math.round((receipt.listSpend + receipt.stockSpend) * 100) / 100, receipt.spent);
});

test('with under a pound there is still something to buy in the corner shop', () => {
  const corner = getShop('corner-shop');
  const cheapest = Math.min(...catalogueFor(corner).map((p) => shelfPrice(p, corner)));
  assert.ok(cheapest < 1, `the cheapest thing in the corner shop costs ${cheapest}`);
});

test('the corner shop is cheaper than Superdrug for the same thing', () => {
  const corner = getShop('corner-shop');
  const superdrug = getShop('superdrug-easy');
  for (const p of catalogueFor(corner)) {
    assert.ok(shelfPrice(p, corner) < shelfPrice(p, superdrug), `${p.id} is not cheaper`);
  }
});
