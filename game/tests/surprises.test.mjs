import test from 'node:test';
import assert from 'node:assert/strict';
import { SURPRISES, TREASURES, treasureOf } from '../data/surprises.js';
import { FURNITURE } from '../data/furniture.js';
import { POSTCARDS } from '../data/postcards.js';
import { SHIFTS } from '../src/engine/office.js';
import { planSurprise, choose, surprisesLeft, MESS } from '../src/engine/surprises.js';
import { noDecor, statusOf, putOut, thingOf, cosyPoints, decorFrom, keepInRoom } from '../src/engine/decor.js';
import { roomWidth } from '../src/engine/homes.js';
import { rng } from '../src/engine/list.js';

const pick = (id, kind, decor = noDecor(), shift = 'stack') => choose(id, kind, { decor, shift });
const kindTo = (ids) => ids.reduce((d, id) => pick(id, true, d).decor, noDecor());
const plans = (kind, decor, n = 400) => { const random = rng(5); return Array.from({ length: n }, () => planSurprise(kind, SHIFTS[kind].size, decor, random)); };

test('six surprises, each with a treasure of its own that nothing else is called', () => {
  assert.equal(SURPRISES.length, 6);
  assert.deepEqual(SURPRISES.map((s) => s.treasure).sort(), TREASURES.map((t) => t.id).sort());
  const ids = [...TREASURES, ...FURNITURE, ...POSTCARDS].map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('a surprise comes on some shifts of shelves and deliveries, never before the first thing or after the last', () => {
  for (const kind of ['stack', 'deliveries']) {
    const all = plans(kind, noDecor()), some = all.filter(Boolean);
    assert.ok(some.length > all.length * 0.4 && some.length < all.length * 0.8, `${some.length}`);
    for (const p of some) assert.ok(p.at >= 1 && p.at < SHIFTS[kind].size, `${kind} ${p.at}`);
    assert.equal(new Set(some.map((p) => p.id)).size, 6, 'any of them can come');
  }
  assert.ok(['train', 'sort', 'van', 'bake'].every((kind) => planSurprise(kind, 5, noDecor(), () => 0) === null));
});

test('the kind choice puts its treasure in the box at home, and gives nothing else', () => {
  for (const s of SURPRISES) {
    const out = pick(s.id, true);
    assert.equal(out.won.id, s.treasure);
    assert.equal(statusOf(out.decor, s.treasure), 'box');
    assert.deepEqual([out.money, out.fill, out.mess, out.pet], [0, 0, 0, null]);
  }
});

test('the cheeky choice gives you something now, or a mess, and never a treasure', () => {
  for (const s of SURPRISES) {
    const out = pick(s.id, false);
    assert.equal(out.won, null);
    assert.equal(statusOf(out.decor, s.treasure), 'none');
  }
  assert.deepEqual(['ducks', 'teddy', 'flowers'].map((id) => pick(id, false).money), [10, 10, 5]);
  assert.equal(pick('chocolates', false).fill, 100);
  for (const id of ['kitten', 'duckling']) {
    assert.equal(pick(id, false, noDecor(), 'stack').mess, MESS.stack);
    assert.equal(pick(id, false, noDecor(), 'deliveries').mess, MESS.deliveries);
    assert.equal(pick(id, false).pet, id);
  }
});

test('a surprise you were cheeky with can come again; one whose treasure you have cannot', () => {
  assert.equal(surprisesLeft(pick('teddy', false).decor).length, 6);
  const some = kindTo(['teddy', 'kitten']);
  assert.ok(plans('stack', some).filter(Boolean).every((p) => !['teddy', 'kitten'].includes(p.id)));
  const all = kindTo(SURPRISES.map((s) => s.id));
  assert.ok(plans('stack', all).every((p) => p === null), 'nothing left to find');
  assert.equal(pick('teddy', true, some).decor, some, 'never a second one');
});

test('a treasure goes anywhere in your home, makes it cosier and survives a refresh', () => {
  for (const t of TREASURES) {
    assert.equal(thingOf(t.id), t);
    const { decor } = pick(SURPRISES.find((s) => s.treasure === t.id).id, true);
    const out = putOut(decor, t.id, 600, 300, 'caravan');
    assert.equal(cosyPoints(out), treasureOf(t.id).cosy);
    assert.deepEqual(decorFrom(JSON.parse(JSON.stringify(out)), 'caravan'), out);
    const at = keepInRoom(t, 9999, 9999, 'caravan');
    assert.ok(at.x + t.w / 2 <= roomWidth('caravan'));
  }
});
