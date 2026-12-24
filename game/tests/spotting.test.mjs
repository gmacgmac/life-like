import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIGHTINGS, sightingOf } from '../data/sightings.js';
import { pickSighting, newLookout, lookOut, isShowing, passing, bookFull, bookFrom, canCome } from '../src/engine/spotting.js';
import { newFox, stepFox, strokeFox, nearFox, FOX_BED } from '../src/engine/fox.js';
import { RIDE_SECS } from '../src/engine/travel.js';
import { rng } from '../src/engine/list.js';

const NOON = 12 * 60, SUMMER = 10, AUTUMN = 14, WINTER = 2, SPRING = 6;
const all = SIGHTINGS.map((s) => s.id);
const seenOver = (ride, day, time, found = [], rides = 400) => {
  const random = rng(5), seen = new Set();
  for (let i = 0; i < rides; i++) { const s = pickSighting(ride, { day, time, found, random }); if (s) seen.add(s.id); }
  return [...seen].sort();
};

test('there are twelve things to spot, and every way of getting about has some', () => {
  assert.equal(SIGHTINGS.length, 12);
  assert.equal(new Set(all).size, 12);
  assert.deepEqual([...new Set(SIGHTINGS.map((s) => s.ride))].sort(), Object.keys(RIDE_SECS).sort());
});

test('some things only come in their season or late in the day', () => {
  assert.deepEqual(seenOver('bus', WINTER, NOON), ['cat']);
  assert.deepEqual(seenOver('bus', SUMMER, NOON), ['band', 'cat']);
  assert.deepEqual(seenOver('train', SPRING, NOON), ['lambs', 'steam']);
  assert.deepEqual(seenOver('plane', SUMMER, NOON), ['heart']);
  assert.deepEqual(seenOver('plane', SUMMER, 21 * 60), ['heart', 'star']);
  assert.deepEqual(seenOver('walk', AUTUMN, NOON), ['hedgehog']);
  assert.deepEqual(seenOver('walk', SUMMER, NOON), []);
  assert.deepEqual(seenOver('walk', AUTUMN, 18 * 60), ['fox', 'hedgehog']);
});

test('not every ride has something, a rare thing is rarer, and something seen before comes less often', () => {
  const share = (ride, found) => { const random = rng(9); let n = 0; for (let i = 0; i < 3000; i++) if (pickSighting(ride, { day: WINTER, time: NOON, found, random })) n++; return n / 3000; };
  assert.ok(share('bus', []) > 0.45 && share('bus', []) < 0.65);
  assert.ok(share('boat', []) < 0.4 && share('boat', []) > 0.2);
  assert.ok(share('bus', ['cat']) < 0.35 && share('bus', ['cat']) > 0.15);
});

test('whatever comes has gone past before the shortest ride is over', () => {
  const random = rng(3);
  for (const s of SIGHTINGS) for (let i = 0; i < 60; i++) {
    const day = { summer: SUMMER, winter: WINTER, spring: SPRING, autumn: AUTUMN }[s.season ?? 'autumn'];
    const l = newLookout(s.ride, RIDE_SECS[s.ride], { day, time: 21 * 60, found: [], random });
    if (l.id) assert.ok(l.at >= 1.5 && l.at + l.secs <= RIDE_SECS[s.ride], `${l.id} ${l.at}`);
  }
});

test('Space while it is there puts it in the book once; at any other time it costs nothing', () => {
  let l = { ride: 'bus', id: 'cat', at: 2, secs: 3, t: 0, spottedAt: null, note: null }, out = lookOut(l, 1, true, []);
  assert.equal(out.event, 'nothing');
  assert.deepEqual(out.found, []);
  assert.equal(passing(out.lookout), null);
  out = lookOut(out.lookout, 2.5, false, out.found);
  assert.ok(isShowing(out.lookout));
  assert.equal(passing(out.lookout), 0.5);
  out = lookOut(out.lookout, 0, true, out.found);
  assert.equal(out.event, 'new');
  assert.deepEqual(out.found, ['cat']);
  // Pressing again does nothing more.
  out = lookOut(out.lookout, 0, true, out.found);
  assert.equal(out.event, null);
  assert.deepEqual(out.found, ['cat']);
  // On another ride it is an old friend.
  assert.equal(lookOut({ ...l, t: 3 }, 0, true, ['cat']).event, 'again');
  // Missed: gone past, and not in the book.
  assert.equal(lookOut({ ...l, t: 5.1 }, 0, true, []).event, 'nothing');
});

test('all twelve in any order win the fox cub, and eleven do not', () => {
  assert.equal(bookFull([]), false);
  assert.equal(bookFull([...all].reverse()), true);
  assert.equal(bookFull(all.slice(1)), false);
});

test('the whole book can be finished by riding about', () => {
  const random = rng(21);
  let found = [], rides = 0;
  while (!bookFull(found) && rides < 5000) {
    const ride = Object.keys(RIDE_SECS)[rides % 7], day = 1 + (Math.floor(rides / 7) % 16), time = rides % 2 ? 21 * 60 : NOON;
    let l = newLookout(ride, RIDE_SECS[ride], { day, time, found, random });
    if (l.id) ({ found } = lookOut({ ...l, t: l.at + 0.1 }, 0, true, found));
    rides++;
  }
  assert.ok(bookFull(found) && rides < 400, `${rides} rides`);
});

test('a book from a save keeps only real things, once each', () => {
  assert.deepEqual(bookFrom(undefined), []);
  assert.deepEqual(bookFrom(['cat', 'dragon', 'cat', null, 'fox']), ['cat', 'fox']);
  assert.ok(all.every((id) => sightingOf(id).clue && canCome(sightingOf(id), sightingOf(id).ride, { summer: SUMMER, winter: WINTER, spring: SPRING }[sightingOf(id).season] ?? AUTUMN, 23 * 60)));
});

test('the fox cub trots about inside your room by day and curls up by the bed in the evening', () => {
  const random = rng(4), width = 1920;
  let fox = newFox(), moved = 0;
  for (let i = 0; i < 6000; i++) { const was = fox.x; fox = stepFox(fox, 0.05, { x: 900, width, time: NOON, random }); moved += Math.abs(fox.x - was); assert.ok(fox.x >= 60 && fox.x <= width - 60); }
  assert.ok(moved > 2000);
  assert.notEqual(fox.mode, 'sleep');
  for (let i = 0; i < 600; i++) fox = stepFox(fox, 0.05, { x: 900, width, time: 20 * 60, random });
  assert.equal(fox.mode, 'sleep');
  assert.equal(fox.x, FOX_BED);
  fox = stepFox(fox, 0.05, { x: 900, width, time: 8 * 60, random });
  assert.equal(fox.mode, 'sit');
});

test('the fox cub keeps still while you stroke it', () => {
  const fox = strokeFox({ ...newFox(), x: 500, to: 900, mode: 'trot' });
  assert.ok(nearFox(fox, 540) && !nearFox(fox, 700) && !nearFox(null, 500));
  const after = stepFox(fox, 0.5, { x: 540, width: 1920, time: NOON, random: rng(1) });
  assert.equal(after.x, 500);
  assert.equal(after.mode, 'sit');
});
