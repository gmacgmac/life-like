import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { CHARACTERS } from '../data/characters.js';
import { catalogueFor, shelfPrice, siblingsOf } from '../src/engine/catalogue.js';
import { rng, generateList, buildReceipt } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';

const shop = getShop();
const catalogue = catalogueFor(shop);
const listFor = (budget, seed = 7) => generateList(shop, catalogue, budget, rng(seed));

test('the same seed always builds the same list', () => {
  assert.deepEqual(listFor(25, 42).map((p) => p.id), listFor(25, 42).map((p) => p.id));
});

test('a generated list is the shop’s list size and never repeats a family', () => {
  const list = listFor(25);
  assert.equal(list.length, shop.listSize);
  const families = list.map((p) => p.familyId);
  assert.equal(new Set(families).size, families.length);
});

test('a generated list is affordable on the budget it was given', () => {
  const budget = 20;
  const total = listFor(budget).reduce((n, p) => n + shelfPrice(p, shop), 0);
  assert.ok(total <= budget, `list cost ${total} on a budget of ${budget}`);
});

test('an exact match is correct and a lookalike from the same family is not', () => {
  const wanted = catalogue.find((p) => p.familyId === 'bathbomb');
  const lookalike = siblingsOf(wanted, catalogue)[0];
  const receipt = buildReceipt({ list: [wanted], bag: [lookalike], budget: 50, shop });
  assert.equal(receipt.correctCount, 0);
  assert.equal(receipt.lines[0].got.id, lookalike.id, 'the receipt shows what was actually grabbed');
  assert.equal(receipt.lines[0].correct, false);
});

test('a wrong item is kept as surplus rather than lost', () => {
  const wanted = catalogue.find((p) => p.familyId === 'bathbomb');
  const lookalike = siblingsOf(wanted, catalogue)[0];
  const receipt = buildReceipt({ list: [wanted], bag: [wanted, lookalike], budget: 50, shop });
  assert.equal(receipt.correctCount, 1);
  assert.deepEqual(receipt.surplus.map((p) => p.id), [lookalike.id]);
});

test('two of the same item fill one line and leave the other as surplus', () => {
  const wanted = catalogue.find((p) => p.familyId === 'bathbomb');
  const receipt = buildReceipt({ list: [wanted], bag: [wanted, wanted], budget: 50, shop });
  assert.equal(receipt.correctCount, 1);
  assert.equal(receipt.surplus.length, 1);
});

test('an item that would overdraw the budget is left at the till, not charged', () => {
  const cheap = catalogue.find((p) => shelfPrice(p, shop) < 2);
  const dear = catalogue.find((p) => p.familyId === 'footspa');
  const budget = shelfPrice(cheap, shop) + 1;
  const receipt = buildReceipt({ list: [cheap], bag: [cheap, dear], budget, shop });
  assert.deepEqual(receipt.leftAtTill.map((p) => p.id), [dear.id]);
  assert.equal(receipt.spent, shelfPrice(cheap, shop));
  assert.ok(receipt.spent <= budget);
});

test('a perfect shop is every line correct with nothing extra and nothing left behind', () => {
  const list = listFor(25);
  const receipt = buildReceipt({ list, bag: [...list], budget: 25, shop });
  assert.equal(receipt.perfect, true);
  assert.equal(receipt.correctCount, list.length);
  assert.equal(receipt.change, Math.round((25 - receipt.spent) * 100) / 100);
});

test('a missed item leaves its line empty rather than dropping it from the receipt', () => {
  const list = listFor(25);
  const receipt = buildReceipt({ list, bag: list.slice(1), budget: 25, shop });
  assert.equal(receipt.lines.length, list.length);
  assert.equal(receipt.lines[0].got, null);
  assert.equal(receipt.perfect, false);
});

test('a lookalike adopted onto a line is still kept as tradeable surplus', () => {
  const wanted = catalogue.find((p) => p.familyId === 'bathbomb');
  const lookalike = siblingsOf(wanted, catalogue)[0];
  const receipt = buildReceipt({ list: [wanted], bag: [lookalike], budget: 50, shop });
  assert.deepEqual(receipt.surplus.map((p) => p.id), [lookalike.id]);
});

test('a correct item is never spent on another line when a lookalike is also in the bag', () => {
  const a = catalogue.find((p) => p.familyId === 'bathbomb');
  const b = catalogue.filter((p) => p.familyId === 'bathbomb').at(-1);
  const lookalike = siblingsOf(a, catalogue).find((p) => p.id !== b.id);
  const receipt = buildReceipt({ list: [a, b], bag: [lookalike, a, b], budget: 90, shop });
  assert.equal(receipt.correctCount, 2);
  assert.deepEqual(receipt.surplus.map((p) => p.id), [lookalike.id]);
});

test('a list reaches the shop’s list size on the smallest starting budget', () => {
  const poorest = Math.min(...CHARACTERS.map((c) => c.startMoney));
  for (let seed = 1; seed <= 40; seed++) {
    const list = generateList(shop, catalogue, poorest, rng(seed));
    assert.equal(list.length, shop.listSize, `seed ${seed} produced ${list.length} items`);
    const total = list.reduce((n, p) => n + shelfPrice(p, shop), 0);
    assert.ok(total <= poorest, `seed ${seed} cost ${total}`);
  }
});

test('no single product is allowed to take over a shelf', () => {
  // A small decoy pool used to fill an entire aisle with one repeated box.
  const list = listFor(18, 3);
  const world = buildWorld(shop, catalogue, list, rng(3));
  for (const bay of world.bays) {
    for (const side of [0, 1]) {
      const here = world.slots.filter((s) => s.bay === bay.index && s.side === side);
      const counts = new Map();
      for (const s of here) counts.set(s.product.id, (counts.get(s.product.id) ?? 0) + 1);
      const worst = Math.max(...counts.values());
      assert.ok(worst <= here.length / 3,
        `${bay.aisle} side ${side}: one product fills ${worst} of ${here.length} slots`);
    }
  }
});
