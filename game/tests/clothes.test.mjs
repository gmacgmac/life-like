import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOTHES, SLOTS } from '../data/clothes.js';
import { SEASONS } from '../src/engine/seasons.js';
import { newClothes, buyClothes, change, wears, weatherFor, pieceSuits, dressed, clothesFrom } from '../src/engine/clothes.js';

const outfit = (season) => Object.fromEntries(CLOTHES.filter((c) => c.season === season).map((c) => [c.slot, c.id]));

test('there is a hat, a top and shoes for every season, from about £5 to £18', () => {
  assert.equal(CLOTHES.length, 12);
  for (const s of SEASONS) assert.deepEqual(Object.keys(outfit(s)).sort(), [...SLOTS].sort(), s);
  for (const c of CLOTHES) assert.ok(c.price >= 5 && c.price <= 18, c.id);
});

test('your own clothes neither help nor hurt, whatever the weather', () => {
  for (const s of SEASONS) assert.deepEqual(weatherFor(newClothes().worn, s), { right: 0, wrong: 0, feel: null, tire: 1 });
});

test('each right piece keeps you awake a bit longer, and all three the most', () => {
  for (const s of SEASONS) {
    const all = outfit(s), one = { hat: all.hat, top: null, shoes: null }, two = { ...one, top: all.top };
    const [a, b, c] = [one, two, all].map((w) => weatherFor(w, s).tire);
    assert.ok(a < 1 && b < a && c < b, s);
    assert.ok(b - c > a - b, 'the third piece is worth the most');
    assert.equal(weatherFor(all, s).feel, null);
  }
});

test('a coat in summer is too hot, sandals in the snow make you shiver', () => {
  const hot = weatherFor(outfit('winter'), 'summer'), cold = weatherFor(outfit('summer'), 'winter');
  assert.equal(hot.feel, 'hot');
  assert.equal(cold.feel, 'cold');
  assert.ok(hot.tire > 1 && cold.tire > 1);
  assert.equal(pieceSuits('raincoat', 'autumn'), 'ok', 'next door to its season is only OK');
  assert.equal(weatherFor(outfit('spring'), 'autumn').tire, 1);
});

test('you buy a piece once, for what you have, and walk out wearing it', () => {
  const out = buyClothes(20, newClothes(), 'cosy-coat');
  assert.equal(out.purse, 2);
  assert.ok(wears(out.clothes.worn, 'cosy-coat'));
  assert.equal(buyClothes(20, out.clothes, 'cosy-coat').why, 'yours');
  assert.deepEqual(buyClothes(5, newClothes(), 'cosy-coat'), { ok: false, why: 'short', short: 13 });
  assert.equal(buyClothes(20, newClothes(), 'cosy-coat', 9).purse, 11, 'half price for staff');
});

test('putting a second top on takes the first one off, and again takes it off', () => {
  let worn = change(newClothes().worn, 'cosy-coat');
  worn = change(worn, 'raincoat');
  assert.equal(worn.top, 'raincoat');
  assert.equal(change(worn, 'raincoat').top, null);
});

test('clothes change only what they cover', () => {
  const look = { skin: 'fair', hair: 'pink', top: 'tee', topColour: 'teal', legs: 'jeans', shoes: 'trainer', badge: 'tie', extras: ['cap', 'glasses'] };
  assert.deepEqual(dressed(look, newClothes().worn), look);
  const cosy = dressed(look, outfit('winter'));
  assert.equal(cosy.legs, 'jeans');
  assert.equal(cosy.hair, 'pink');
  assert.equal(cosy.badge, null);
  assert.deepEqual(cosy.extras, ['glasses'], 'a hat goes on instead of the cap');
  assert.deepEqual(dressed(look, { ...newClothes().worn, hat: 'scarf' }).extras, ['cap', 'glasses'], 'a scarf leaves the cap on');
});

test('a save keeps your clothes and drops what cannot be true', () => {
  const mine = { owned: ['scarf', 'raincoat'], worn: { hat: 'scarf', top: null, shoes: null } };
  assert.deepEqual(clothesFrom(JSON.parse(JSON.stringify(mine))), mine);
  assert.deepEqual(clothesFrom(undefined), newClothes());
  assert.deepEqual(clothesFrom({ owned: ['scarf', 'scarf', 'crown', 7], worn: { hat: 'sun-hat', top: 'scarf', shoes: 'wellies' } }),
    { owned: ['scarf'], worn: { hat: null, top: null, shoes: null } });
});
