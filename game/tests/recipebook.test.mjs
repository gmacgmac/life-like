import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PANTRY, SECRET_BAKES, FLOPS } from '../data/bakes.js';
import { BAKES, OVEN_SECONDS, ZONE } from '../src/engine/bakery.js';
import {
  newBook, bookFrom, bookFull, newGo, riddleOf, startMix, putIn, mixOf, bakeStep, openOven, cluesFor, sellBakes, BAKE_PRICE, MOST_SOLD,
} from '../src/engine/recipebook.js';
import { rng } from '../src/engine/list.js';

const goAt = (id, book = newBook()) => startMix({ ...newGo(book, rng(1)), index: SECRET_BAKES.findIndex((b) => b.id === id) }, book);
const mixed = (id, picked, book = newBook()) => picked.reduce((go, p) => putIn(go, book, p).go, goAt(id, book));

test('eight secret bakes: two real things each, no two the same, none the bakery already bakes, three clues', () => {
  assert.equal(SECRET_BAKES.length, 8);
  const pair = (b) => [...b.needs].sort().join('+');
  const known = BAKES.map(pair);
  for (const b of SECRET_BAKES) {
    assert.equal(b.needs.length, 2);
    for (const n of b.needs) assert.ok(PANTRY.some((p) => p.id === n), `${b.id} needs ${n}`);
    assert.ok(!known.includes(pair(b)), `${b.id} is not already on the board`);
    assert.equal(b.clues.length, 3);
  }
  assert.equal(new Set(SECRET_BAKES.map(pair)).size, 8);
});

test('a go opens on the first riddle still to solve, and a found one cannot be started again', () => {
  const book = { found: [SECRET_BAKES[0].id], tries: {} }, go = newGo(book, rng(3));
  assert.equal(riddleOf(go).id, SECRET_BAKES[1].id);
  assert.equal(startMix(go, book).stage, 'mix');
  assert.equal(startMix({ ...go, index: 0 }, book).stage, 'riddle');
});

test('things go in and come out again, and the second one sends it to the oven', () => {
  const go = goAt('applepuffs'), book = newBook();
  const one = putIn(go, book, 'pastry');
  assert.deepEqual([one.event, one.go.picked], ['in', ['pastry']]);
  assert.deepEqual([putIn(one.go, book, 'pastry').event, putIn(one.go, book, 'pastry').go.picked], ['out', []]);
  const two = putIn(one.go, book, 'apples');
  assert.deepEqual([two.event, two.go.stage], ['ready', 'oven']);
});

test('the right mix is found in either order, and goes in the book once', () => {
  for (const b of SECRET_BAKES) for (const picked of [b.needs, [...b.needs].reverse()]) {
    const out = openOven(mixed(b.id, picked), newBook());
    assert.deepEqual([out.go.stage, out.go.result.kind, out.go.result.id, out.go.result.fresh], ['done', 'secret', b.id, true]);
    assert.deepEqual(out.book.found, [b.id]);
  }
  const had = { found: ['cheesetwists'], tries: {} }, again = openOven(mixed('applepuffs', ['cheese', 'pastry'], had), had);
  assert.equal(again.go.result.fresh, false);
  assert.deepEqual(again.book.found, ['cheesetwists']);
});

test('a mix that answers another riddle still counts', () => {
  const out = openOven(mixed('applepuffs', ['pastry', 'cheese']), newBook());
  assert.deepEqual([out.go.result.id, out.go.result.fresh, out.go.result.other], ['cheesetwists', true, true]);
  assert.deepEqual(out.book, { found: ['cheesetwists'], tries: {} });
});

test('a wrong mix flops, says how many were right, and earns a better clue, up to all three', () => {
  let book = newBook();
  assert.equal(cluesFor(book, 'applepuffs').length, 1);
  for (const [picked, right, clues] of [[['pastry', 'honey'], 1, 2], [['dough', 'cheese'], 0, 3], [['apples', 'dough'], 1, 3]]) {
    const out = openOven(mixed('applepuffs', picked, book), book);
    book = out.book;
    assert.deepEqual([out.go.result.kind, out.go.result.right], ['flop', right]);
    assert.ok(FLOPS.includes(out.go.result.name));
    assert.equal(cluesFor(book, 'applepuffs').length, clues);
  }
  assert.equal(cluesFor(book, 'hedgehogs').length, 1, 'other riddles keep to their first clue');
  assert.deepEqual(book.found, []);
});

test('a mix you tried before is refused, so a go is never wasted on it', () => {
  const book = { found: [], tries: { applepuffs: [['pastry', 'honey']] } };
  const go = putIn(goAt('applepuffs', book), book, 'honey').go, out = putIn(go, book, 'pastry');
  assert.deepEqual([out.event, out.go.stage, out.go.picked], ['tried', 'mix', ['honey']]);
  assert.equal(putIn(putIn(goAt('hedgehogs', book), book, 'honey').go, book, 'pastry').event, 'ready', 'it may still be tried for another riddle');
});

test('a mix the bakery already bakes comes out as that, and is not a find', () => {
  assert.deepEqual(mixOf(['jam', 'dough']), { kind: 'known', id: 'jamdoughnut', name: 'Jam doughnuts' });
  const out = openOven(mixed('applepuffs', ['jam', 'dough']), newBook());
  assert.deepEqual(out.book.found, []);
  assert.equal(cluesFor(out.book, 'applepuffs').length, 2);
});

test('raw or burnt just bakes again, with everything still in it; golden comes out', () => {
  const go = mixed('applepuffs', ['pastry', 'apples']);
  const at = (heat, pressed) => bakeStep({ ...go, oven: heat * OVEN_SECONDS }, 0, pressed);
  assert.equal(at(0.3, false).event, null);
  for (const [heat, event] of [[0.2, 'raw'], [go.zoneFrom + ZONE + 0.02, 'burnt']]) {
    const out = at(heat, true);
    assert.deepEqual([out.event, out.go.oven, out.go.stage, out.go.picked], [event, 0, 'oven', ['pastry', 'apples']]);
  }
  assert.equal(at(1, false).event, 'burnt', 'left in');
  assert.equal(at(go.zoneFrom + ZONE / 2, true).event, 'golden');
  const random = rng(9);
  for (let i = 0; i < 100; i++) assert.ok(newGo(newBook(), random).zoneFrom + ZONE < 1, 'golden always comes before burnt');
});

test('the bakery sells one to four of every bake a day at 50p each, and nothing from an empty book', () => {
  assert.deepEqual(sellBakes(newBook(), rng(1)), { sold: [], count: 0, money: 0 });
  const full = { found: SECRET_BAKES.map((b) => b.id), tries: {} }, random = rng(4);
  assert.ok(bookFull(full) && !bookFull(newBook()));
  let total = 0;
  for (let d = 0; d < 400; d++) {
    const day = sellBakes(full, random);
    assert.equal(day.sold.length, 8);
    for (const s of day.sold) assert.ok(s.count >= 1 && s.count <= MOST_SOLD);
    assert.equal(day.money, day.count * BAKE_PRICE);
    total += day.money;
  }
  assert.ok(Math.abs(total / 400 - 10) < 0.5, 'about £10 a day with all eight');
});

test('a saved book comes back as it was, and nonsense in it is dropped', () => {
  const book = { found: ['hedgehogs', 'volcanocake'], tries: { applepuffs: [['dough', 'honey']] } };
  assert.deepEqual(bookFrom(JSON.parse(JSON.stringify(book))), book);
  assert.deepEqual(bookFrom(undefined), newBook());
  assert.deepEqual(bookFrom({ found: ['nope', 'hedgehogs', 'hedgehogs'], tries: { applepuffs: [['dough'], ['dough', 'gold'], 7], nope: [['dough', 'jam']] } }), { found: ['hedgehogs'], tries: {} });
});
