import test from 'node:test';
import assert from 'node:assert/strict';
import { CAST, STORY } from '../data/story.js';
import { TOYS } from '../data/toys.js';
import { CHARACTERS } from '../data/characters.js';
import { FUSSY } from '../data/fussy.js';
import { SHOPS } from '../data/shops.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { STREETS } from '../src/engine/street.js';
import {
  newStory, offered, begin, finish, isReady, cluesFor, wrongAbout, takeToy, postedFree, keptOne, buyScooter, buyShop, ownsShop, ownsScooter,
  giveFussy, askGuest, dishFor, cookFor, GUESTS, storyFrom, missionsOf, progressWords, LETTERS_TO_POST,
} from '../src/engine/story.js';

const RAE = CHARACTERS.find((c) => c.id === 'rae');
const at = (n) => ({ done: missionsOf('rae').slice(0, n).map((m) => m.id), on: null, photos: {} });

test('every mission has somebody waiting by a real front, and needs more trust than the one before', () => {
  let last = -101;
  for (const m of STORY.rae) {
    assert.ok(CAST[m.who], m.id);
    assert.ok(STREETS[m.street].some((f) => f.name === m.beside), m.id);
    assert.ok(m.needs > last); last = m.needs;
    assert.ok(m.hello.length && m.scene.length);
  }
});

test('a mission starts only once people trust you enough, one kind thing from where Rae begins', () => {
  assert.equal(offered(newStory(), 'rae', RAE.reputation), null);
  assert.equal(offered(newStory(), 'rae', RAE.reputation + 10).id, 'present');
  assert.equal(offered(at(1), 'rae', -1), null);
  assert.equal(offered(at(1), 'rae', 0).id, 'freepost');
  assert.equal(offered(begin(newStory(), 'present', () => 0), 'rae', 100), null);
});

test('nobody else has missions yet', () => {
  for (const c of CHARACTERS.filter((x) => x.id !== 'rae')) assert.equal(offered(newStory(), c.id, 100), null);
});

test('putting something right wins twenty reputation, never past 100', () => {
  const out = finish(begin(newStory(), 'present', () => 0), -10, 'winter');
  assert.deepEqual(out, { story: { done: ['present'], on: null, photos: { present: { season: 'winter', toy: null } } }, reputation: 10 });
  assert.equal(finish(begin(at(1), 'freepost'), 95).reputation, 100);
});

test('three clues always point to exactly one toy', () => {
  assert.equal(new Set(TOYS.map((t) => cluesFor(t.id).join())).size, TOYS.length);
});

test('the toy costs money once; a wrong one is swapped for nothing, and she says what was different', () => {
  const { on } = begin(newStory(), 'present', () => 0);
  assert.equal(on.toy, 'tiger');
  assert.equal(takeToy(9, on, 'train').short, 1);
  const wrong = takeToy(12, on, 'train');
  assert.equal(wrong.purse, 2);
  assert.equal(isReady(wrong.on), false);
  assert.equal(wrongAbout(wrong.on), 'mine was soft and cuddly');
  const right = takeToy(wrong.purse, wrong.on, 'tiger');
  assert.equal(right.purse, 2);
  assert.equal(isReady(right.on), true);
  assert.equal(wrongAbout(right.on), null);
});

test('five free letters, and keeping one starts the count again', () => {
  let { on } = begin(at(1), 'freepost');
  for (let i = 0; i < LETTERS_TO_POST - 1; i++) on = postedFree(on);
  assert.equal(isReady(on), false);
  assert.equal(isReady(postedFree(on)), true);
  assert.equal(keptOne(on).sent, 0);
});

test('the scooter needs forty pounds', () => {
  const { on } = begin(at(2), 'scooter');
  assert.deepEqual(buyScooter(30.5, on), { ok: false, short: 9.5 });
  const out = buyScooter(45, on);
  assert.equal(out.purse, 5);
  assert.equal(isReady(out.on), true);
});

test('a save keeps your story, and drops what cannot be true', () => {
  const on = { id: 'freepost', sent: 3 }, photos = { present: { season: 'autumn', toy: 'cat' } };
  assert.deepEqual(storyFrom({ done: ['present'], on, photos }, 'rae'), { done: ['present'], on, photos });
  assert.deepEqual(storyFrom(undefined, 'rae'), newStory());
  assert.deepEqual(storyFrom({ done: ['scooter'], on }, 'rae'), newStory());
  assert.deepEqual(storyFrom({ done: ['present'], on }, 'dom'), newStory());
  assert.deepEqual(storyFrom({ done: [], on: { id: 'present', toy: 'nothing' } }, 'rae'), newStory());
  for (const m of STORY.rae) assert.ok(progressWords(begin(newStory(), m.id, () => 0).on));
});

test('Mr Grumble: every fussy thing is really sold, and is one kind out of several', () => {
  const sold = [...new Map(SHOPS.flatMap((s) => catalogueFor(s)).map((p) => [p.id, p])).values()];
  for (const f of FUSSY) {
    const kinds = new Set(sold.filter((p) => p.familyId === f.family).map((p) => p.variant));
    assert.ok(kinds.has(f.variant), f.family);
    assert.ok(kinds.size > 2, f.family);
  }
});

test('Mr Grumble takes only the exact thing, pays what it cost, and hands the wrong kind back', () => {
  const { on } = begin(at(3), 'grumble', () => 0);
  assert.deepEqual(on.wants, ['pie', 'soup', 'lipbalm']);
  const steak = { familyId: 'pie', variant: 'Steak', price: 2.5 }, soup = { familyId: 'soup', variant: 'Vegetable', price: 1.1 };
  const out = giveFussy(on, [steak, soup], 5);
  assert.equal(out.purse, 6.1);
  assert.deepEqual(out.stock, [steak]);
  assert.deepEqual(out.on.given, ['soup']);
  assert.equal(out.wrong.family, 'pie');
  const rest = giveFussy(out.on, [{ familyId: 'pie', variant: 'Cheese & Onion', price: 2.5 }, { familyId: 'lipbalm', variant: 'Original', price: 1.8 }], 0);
  assert.equal(isReady(rest.on), true);
  assert.deepEqual(giveFussy(on, [], 5).took, []);
});

test('the sorry party: everybody asked, and everybody fed their own favourite', () => {
  let { on } = begin(at(4), 'party', () => 0.5);
  assert.equal(new Set(Object.values(on.likes)).size, GUESTS.length);
  // You only know what somebody likes once you have asked them.
  assert.equal(dishFor(on, on.likes.boss), null);
  assert.equal(dishFor(on, on.likes.girl), 'girl');
  for (const who of GUESTS) on = askGuest(on, who);
  for (const who of GUESTS) { assert.equal(isReady(on), false); on = cookFor(on, dishFor(on, on.likes[who])); }
  assert.equal(isReady(on), true);
  assert.equal(dishFor(on, on.likes.girl), null);
});

test('a save keeps the fussy list and the party', () => {
  for (const [n, id] of [[3, 'grumble'], [4, 'party']]) {
    const story = begin(at(n), id, () => 0.3);
    assert.deepEqual(storyFrom(JSON.parse(JSON.stringify(story)), 'rae').on, story.on);
    assert.equal(storyFrom({ ...story, on: { id } }, 'rae').on, null);
  }
});

test('the last mission: a thousand pounds buys the shop, and the scooter comes with the opening', () => {
  const story = begin(at(5), 'shop');
  assert.equal(ownsShop(story), false);
  assert.deepEqual(buyShop(999.5, story.on), { ok: false, short: 0.5 });
  const out = buyShop(1010, story.on), bought = { ...story, on: out.on };
  assert.equal(out.purse, 10);
  assert.equal(isReady(out.on), true);
  assert.equal(ownsShop(bought), true);
  assert.equal(ownsScooter(bought), false);
  assert.deepEqual(storyFrom(JSON.parse(JSON.stringify(bought)), 'rae').on, out.on);
  const end = finish(bought, 100);
  assert.equal(ownsShop(end.story) && ownsScooter(end.story), true);
  assert.equal(end.reputation, 100);
  assert.equal(offered(end.story, 'rae', 100), null);
});
