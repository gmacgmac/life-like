import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/engine/list.js';
import { makeCustomer } from '../src/engine/office.js';
import { abroadJob, TIP } from '../src/engine/workabroad.js';
import { SPECIALS } from '../data/specials.js';
import { makeSpecial, nowPicking, pick, rightThings, fill, letGo, orderWords, SPECIAL_TIPS, CLOSE, SPILL } from '../src/engine/specials.js';

const IDS = Object.keys(SPECIALS);
// Picks everything the customer asked for, in whatever order `turn` puts it.
function made(id, seed = 1, turn = (want) => want) {
  let s = makeSpecial(id, rng(seed));
  for (const want of turn(s.want)) s = pick(s, nowPicking(s).options.findIndex((o) => o.id === want));
  return s;
}
const stopAt = (s, level) => letGo({ ...s, level });

test('each job abroad has its own food to make, and it is on that job\'s menu', () => {
  assert.deepEqual(IDS.sort(), ['cafe-paris', 'churros', 'gelato']);
  for (const id of IDS) assert.ok(abroadJob(id).menu.some((m) => m.id === SPECIALS[id].item), id);
});

test('an order asks for the right number of different things, and its words name every one', () => {
  for (const id of IDS) for (let seed = 1; seed < 40; seed++) {
    const s = makeSpecial(id, rng(seed)), groups = SPECIALS[id].groups;
    assert.equal(s.want.length, groups.reduce((n, g) => n + g.count, 0));
    let at = 0;
    for (const g of groups) {
      const mine = s.want.slice(at, at += g.count);
      assert.equal(new Set(mine).size, g.count, 'never the same thing twice');
      for (const w of mine) assert.match(orderWords(s).toLowerCase(), new RegExp(g.options.find((o) => o.id === w).name.toLowerCase()));
    }
  }
});

test('you pick one thing at a time, then fill; the same thing again does nothing', () => {
  const s = makeSpecial('cafe-paris', rng(3));
  const one = pick(s, 0);
  assert.equal(one.stage, 'pick');
  assert.equal(pick(one, 0), one, 'already in');
  assert.equal(pick(one, 9), one, 'no such thing');
  const two = pick(one, 1);
  assert.equal(two.stage, 'fill');
  assert.equal(nowPicking(two), null);
  assert.equal(pick(two, 2), two, 'nothing more goes in');
});

test('fillings and flavours go in in any order', () => {
  assert.ok(rightThings(made('cafe-paris', 5, (w) => [w[1], w[0]])));
  assert.ok(rightThings(made('gelato', 5, (w) => [w[1], w[0], w[2]])));
});

test('exactly full is perfect, a bit off is nearly, and a lot off is messy', () => {
  for (const id of IDS) {
    const s = made(id);
    for (const side of [-1, 1]) {
      assert.equal(stopAt(s, 1 + side * CLOSE.perfect).result, 'perfect');
      assert.equal(stopAt(s, 1 + side * (CLOSE.perfect + 0.02)).result, 'nearly');
      assert.equal(stopAt(s, 1 + side * CLOSE.nearly).result, 'nearly');
      assert.equal(stopAt(s, 1 + side * (CLOSE.nearly + 0.02)).result, 'messy');
    }
  }
});

test('the wrong things are messy, however well you stop', () => {
  const s = makeSpecial('churros', rng(2)), wrong = nowPicking(s).options.findIndex((o) => o.id !== s.want[0]);
  assert.equal(stopAt(pick(s, wrong), 1).result, 'messy');
});

test('a perfect one tips €2, nearly €1 and messy nothing, on top of the tip for saying hello', () => {
  assert.deepEqual(SPECIAL_TIPS, { perfect: 2, nearly: 1, messy: 0 });
  assert.equal(TIP, 1);
});

test('it fills while you hold, spills in the end, and a slip of the finger is not a try', () => {
  let s = made('gelato', 4), time = 0;
  while (s.level < 1) { s = fill(s, 1 / 60); time += 1 / 60; }
  assert.ok(time > 1.2 && time < 2.2, `time to see it coming: ${time}`);
  for (let i = 0; i < 300; i++) s = fill(s, 1 / 60);
  assert.equal(s.level, SPILL);
  assert.equal(letGo(s).result, 'messy');
  const slip = stopAt(made('gelato', 4), 0.05);
  assert.equal(slip.stage, 'fill');
  assert.equal(slip.level, 0);
});

test('the food you made is one of the things they pay for', () => {
  for (const id of IDS) for (let seed = 1; seed < 30; seed++) {
    const menu = abroadJob(id).menu, first = menu.find((m) => m.id === SPECIALS[id].item);
    const c = makeCustomer(menu, { priceMultiplier: 1 }, rng(seed), 1, first);
    assert.equal(c.items[0].product, first);
    assert.ok(Math.abs(c.items.reduce((n, i) => n + i.price, 0) - c.total) < 0.005);
    assert.ok(c.paidWith >= c.total);
  }
});
