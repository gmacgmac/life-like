import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/engine/list.js';
import { makeDelivery, rightDeliveryAnswer, ALL_HERE, DELIVERY_LINES, RANKS, LAZY_TO_DROP, rankOf, payFor, toNext, afterShift, canDo, isBoss, makeShelves, makeStackItem, rightShelf, shelfOf, SHELVES } from '../src/engine/promotion.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { getShop } from '../data/shops.js';
import { POST_COUNTER } from '../data/jobs.js';

const job = (rank = 0, good = 0, lazyRun = 0) => ({ id: 'waitrose', mistakes: 0, shifts: 0, rank, good, lazyRun });
const run = (j, ratings) => ratings.reduce((acc, r) => afterShift(acc.job, r), { job: j }).job;

test('the ladder is Staff, Supervisor, Manager, Boss, after 5, 10 and 15 good shifts', () => {
  assert.deepEqual(RANKS.map((r) => r.name), ['Staff', 'Supervisor', 'Manager', 'Boss']);
  let j = job();
  j = run(j, Array(4).fill('good'));
  assert.equal(rankOf(j).name, 'Staff');
  assert.equal(toNext(j), 1);
  const up = afterShift(j, 'great');
  assert.equal(up.change, 'up');
  assert.equal(rankOf(up.job).name, 'Supervisor');
  j = run(up.job, Array(10).fill('good'));
  assert.equal(rankOf(j).name, 'Manager');
  j = run(j, Array(15).fill('great'));
  assert.equal(rankOf(j).name, 'Boss');
  assert.ok(isBoss(j));
  assert.equal(toNext(j), null, 'nothing above Boss');
  assert.equal(afterShift(j, 'great').change, null);
});

test('each step pays £10 more a shift: up to £60 as Boss', () => {
  assert.deepEqual(payFor(job(0)), { lazy: 10, good: 20, great: 30 });
  assert.deepEqual(payFor(job(1)), { lazy: 20, good: 30, great: 40 });
  assert.deepEqual(payFor(job(3)), { lazy: 40, good: 50, great: 60 });
  assert.deepEqual(payFor(null), payFor(job(0)), 'no rank yet is Staff');
});

test('four lazy shifts in a row drop a step; a good one in between starts the run again', () => {
  assert.equal(LAZY_TO_DROP, 4);
  let j = run(job(2, 6), ['lazy', 'lazy', 'lazy']);
  assert.equal(rankOf(j).name, 'Manager', 'three is forgiven');
  assert.equal(j.good, 6, 'a lazy shift does not undo good ones');
  const down = afterShift(j, 'lazy');
  assert.equal(down.change, 'down');
  assert.equal(rankOf(down.job).name, 'Supervisor');
  assert.equal(down.job.good, 0);
  j = run(job(1), ['lazy', 'lazy', 'lazy', 'good', 'lazy', 'lazy', 'lazy']);
  assert.equal(rankOf(j).name, 'Supervisor');
  assert.equal(rankOf(run(job(0), Array(8).fill('lazy'))).name, 'Staff', 'Staff cannot go lower');
});

test('stacking shelves is unlocked at Supervisor, and stays unlocked above', () => {
  assert.equal(canDo(job(0), 'stack'), false);
  assert.equal(canDo(job(1), 'stack'), true);
  assert.equal(canDo(job(3), 'stack'), true);
  assert.equal(canDo(job(1), 'deliveries'), false);
  assert.equal(canDo(job(3), 'nonsense'), false);
});

test('a shop\'s shelves are four of its aisles; every thing on the trolley has exactly one right shelf', () => {
  const catalogue = catalogueFor(getShop('waitrose')), random = rng(9);
  const shelves = makeShelves(catalogue, random);
  assert.equal(shelves.length, SHELVES);
  assert.equal(new Set(shelves).size, SHELVES);
  for (let i = 0; i < 30; i++) {
    const p = makeStackItem(catalogue, shelves, random);
    assert.equal(shelves.filter((_, k) => rightShelf(p, shelves, k)).length, 1);
  }
});

test('the post office counter has no aisles, so its things are shelved by kind', () => {
  const shelves = makeShelves(POST_COUNTER, rng(2));
  assert.deepEqual([...shelves].sort(), ['box', 'envelope', 'stamp']);
  assert.equal(shelfOf(POST_COUNTER.find((p) => p.id === 'postcard')), 'envelope');
});

test('a delivery lists three things of different shapes; the lorry brings them all, or one line short', () => {
  const random = rng(11), catalogue = catalogueFor(getShop('waitrose'));
  let shorts = 0;
  for (let i = 0; i < 200; i++) {
    const d = makeDelivery(catalogue, random);
    assert.equal(d.lines.length, DELIVERY_LINES);
    assert.equal(new Set(d.lines.map((l) => l.product.shape)).size, DELIVERY_LINES);
    d.lines.forEach((l, k) => {
      assert.ok(l.ordered >= 2 && l.ordered <= 5);
      assert.equal(d.boxes.filter((b) => b === l.product).length, l.delivered);
      if (k === d.short) assert.ok(l.delivered < l.ordered && l.delivered >= 0);
      else assert.equal(l.delivered, l.ordered);
    });
    assert.equal(rightDeliveryAnswer(d), d.short ?? ALL_HERE);
    if (d.short !== null) shorts += 1;
  }
  assert.ok(shorts > 100 && shorts < 180, 'mostly one line short, sometimes all there');
});

test('the post office counter has three shapes, enough for a delivery note', () => {
  const d = makeDelivery(POST_COUNTER, rng(4));
  assert.equal(d.lines.length, 3);
});

test('checking deliveries is unlocked at Manager', () => {
  assert.equal(canDo(job(1), 'deliveries'), false);
  assert.equal(canDo(job(2), 'deliveries'), true);
  assert.equal(canDo(job(3), 'deliveries'), true);
});
