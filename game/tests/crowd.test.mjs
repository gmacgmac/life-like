import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pushPast, nudge, shopperAt, updateShoppers,
  SHOVE_AFTER, SHOVE_BACK, STAGGER_TIME, PUSH_SPEED, CALM_AFTER_SHOVE,
} from '../src/engine/crowd.js';

const world = (shoppers) => ({ width: 2000, shoppers, bays: [{ x: 100, width: 400 }], slots: [] });
const shopper = (x) => ({
  x, target: x, speed: 20, facing: 1, look: 0, annoy: 0, shoving: 0, nudged: 0,
  reach: null, side: 0, wants: [], got: [], gaveUpOn: new Set(),
});
const player = (x) => ({ x, facing: 1, level: 1, stagger: 0, reach: null });

test('a shopper standing in the way is found only in the direction of travel', () => {
  const w = world([shopper(500)]);
  assert.ok(shopperAt(w, 480, 1), 'walking right into them should find them');
  assert.equal(shopperAt(w, 480, -1), undefined, 'walking away should not');
});

test('pushing moves both the shopper and the player down the aisle', () => {
  const w = world([shopper(500)]);
  const p = player(480);
  const s = w.shoppers[0];
  const result = pushPast(p, s, 1, 0.1, w);
  assert.equal(result, 'pushing');
  assert.ok(s.x > 500, 'the shopper gives ground');
  assert.ok(p.x > 480, 'the player makes progress');
  assert.equal(Math.round((s.x - 500) * 100) / 100, Math.round(PUSH_SPEED * 0.1 * 100) / 100);
});

test('pushing for too long gets you shoved back and staggered', () => {
  const w = world([shopper(500)]);
  const p = player(480);
  const s = w.shoppers[0];
  // Run for comfortably longer than their patience, derived from the constant rather than
  // guessed, so retuning SHOVE_AFTER does not silently break this.
  const steps = Math.ceil((SHOVE_AFTER / 0.05) * 1.5);
  let result;
  let xBeforeShove = p.x;
  for (let t = 0; t < steps && result !== 'shoved'; t++) {
    xBeforeShove = p.x;
    result = pushPast(p, s, 1, 0.05, w);
  }
  assert.equal(result, 'shoved');
  assert.equal(p.stagger, STAGGER_TIME);
  assert.equal(Math.round(xBeforeShove - p.x), SHOVE_BACK, 'the shove costs you ground');
  assert.equal(s.annoy, 0, 'shoving resets their patience');
});

test('leaning on someone still gets you past them, which is the point', () => {
  // Being stuck behind a shopper with no way through was the bug this replaced.
  const w = world([shopper(500)]);
  const p = player(480);
  const s = w.shoppers[0];
  const steps = Math.ceil((SHOVE_AFTER / 0.05) * 1.5);
  for (let t = 0; t < steps; t++) pushPast(p, s, 1, 0.05, w);
  assert.ok(p.x > 480, 'a shove costs ground but the player still makes net progress');
});

test('a nudge shifts a shopper straight away but costs patience', () => {
  const w = world([shopper(520)]);
  const p = player(480);
  const s = w.shoppers[0];
  assert.equal(nudge(p, s, w), 'nudged');
  assert.ok(s.x > 520);
  assert.ok(s.annoy > 0);
});

test('nudging the same shopper repeatedly eventually gets you shoved', () => {
  const w = world([shopper(520)]);
  const p = player(480);
  const s = w.shoppers[0];
  let nudges = 0;
  let result = 'nudged';
  while (result === 'nudged' && nudges < 50) { result = nudge(p, s, w); nudges += 1; }
  assert.equal(result, 'shoved');
  assert.ok(nudges > 1, 'one nudge must never be enough to provoke a shove');
  assert.equal(p.stagger, STAGGER_TIME);
});

test('a shopper who has just shoved you leaves you alone for a while', () => {
  // Without this, one annoyed shopper pins you in place by shoving on every contact.
  const w = world([shopper(500)]);
  const p = player(480);
  const s = w.shoppers[0];
  let result;
  const steps = Math.ceil((SHOVE_AFTER / 0.05) * 1.5);
  for (let t = 0; t < steps && result !== 'shoved'; t++) result = pushPast(p, s, 1, 0.05, w);
  assert.equal(result, 'shoved');
  assert.equal(s.calm, CALM_AFTER_SHOVE);

  p.stagger = 0;
  for (let t = 0; t < steps; t++) {
    assert.notEqual(pushPast(p, s, 1, 0.05, w), 'shoved', 'shoved again while still calming');
    s.calm = Math.max(0, s.calm - 0.05);
    if (s.calm === 0) break;
  }
});

test('a shopper reaching for a slot takes exactly one item when the reach completes', () => {
  const slot = { x: 300, y: 200, count: 2, product: { id: 'x' } };
  const s = shopper(300);
  s.reach = { slot, t: 0 };
  const w = { ...world([s]), slots: [slot] };
  const taken = [];
  updateShoppers(w, 0.3, (who, got) => taken.push(got));
  assert.equal(slot.count, 2, 'a reach takes time; it is not instant');
  updateShoppers(w, 0.8, (who, got) => taken.push(got));
  assert.equal(slot.count, 1);
  assert.equal(taken.length, 1);
  assert.equal(s.reach, null);
});

test('a shopper never takes from an empty slot', () => {
  const slot = { x: 300, y: 200, count: 0, product: { id: 'x' } };
  const s = shopper(300);
  s.reach = { slot, t: 0 };
  const w = { ...world([s]), slots: [slot] };
  const taken = [];
  updateShoppers(w, 1.2, (who, got) => taken.push(got));
  assert.equal(slot.count, 0);
  assert.equal(taken.length, 0);
});
