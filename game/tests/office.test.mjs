import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { JOBS, getJob, POST_COUNTER, LUNCH_MENU } from '../data/jobs.js';
import { catalogueFor, shelfPrice } from '../src/engine/catalogue.js';
import { rng } from '../src/engine/list.js';
import { newCalc, press, calcValue } from '../src/engine/calculator.js';
import {
  workPlace, earlyPay, SHIFTS, lunchMinutesLeft, eatLunch, LUNCH_SECONDS, LUNCH_MINUTES, pickQuestions, interviewPassed, hire, staffShop, addMistake, makeCustomer, changeDue,
  rightChange, shiftPay, bellAfter, MAX_MISTAKES, SHIFT_CUSTOMERS, PAY,
} from '../src/engine/office.js';

const typed = (keys) => [...keys].reduce(press, newCalc());

test('the calculator works out change: 20 - 7.45 = 12.55', () => {
  assert.equal(calcValue(typed('20-7.45=')), 12.55);
});

test('the calculator adds and times, and chains without pressing equals', () => {
  assert.equal(calcValue(typed('1.2+3.3=')), 4.5);
  assert.equal(calcValue(typed('3*1.5=')), 4.5);
  assert.equal(calcValue(typed('20-5-2.5=')), 12.5);
});

test('the calculator clears, and ignores a second decimal point', () => {
  assert.equal(calcValue(typed('99C4')), 4);
  assert.equal(typed('1.2.3').display, '1.23');
});

test('superdrug asks fewer interview questions than the corner shop', () => {
  const sd = pickQuestions(getJob('superdrug'), rng(1));
  const cs = pickQuestions(getJob('corner'), rng(1));
  assert.ok(sd.length < cs.length);
  for (const q of [...sd, ...cs]) assert.ok(q.answers.some((a) => a.good), q.ask);
});

test('one silly interview answer is forgiven, two fail', () => {
  const good = { good: true }; const silly = { good: false };
  assert.equal(interviewPassed([good, silly]), true);
  assert.equal(interviewPassed([silly, good, silly]), false);
});

test('only jobs with a shop or a counter to work at are open', () => {
  for (const j of JOBS) {
    const shop = Boolean(j.shopId && getShop(j.shopId).id === j.shopId);
    assert.equal(j.open, shop || j.counter === 'post', j.id);
  }
  assert.equal(getJob('postoffice').open, true);
});

test('post office customers buy only counter things, at the counter price', () => {
  const { shop, catalogue } = workPlace(getJob('postoffice'));
  const ids = new Set(POST_COUNTER.map((p) => p.id));
  for (let seed = 1; seed <= 100; seed++) {
    const c = makeCustomer(catalogue, shop, rng(seed), seed);
    for (const item of c.items) {
      assert.ok(ids.has(item.product.id), item.product.id);
      assert.equal(item.price, item.product.price);
    }
    assert.ok(c.paidWith >= c.total, `seed ${seed}`);
  }
});

test('a shop job still works in its own shop', () => {
  const { shop, catalogue } = workPlace(getJob('corner'));
  assert.equal(shop.id, 'corner-shop');
  assert.ok(catalogue.length > 0);
});

test('staff pay half price in their own shop', () => {
  const shop = getShop('superdrug-easy');
  const staff = staffShop(shop);
  for (const p of catalogueFor(shop).slice(0, 20)) {
    assert.ok(Math.abs(shelfPrice(p, staff) - shelfPrice(p, shop) / 2) <= 0.01, p.id);
  }
});

test('the tenth mistake loses the job, and not before', () => {
  let job = hire(getJob('superdrug'));
  for (let i = 1; i < MAX_MISTAKES; i++) {
    const out = addMistake(job);
    assert.equal(out.fired, false, `fired after ${i}`);
    job = out.job;
  }
  assert.equal(addMistake(job).fired, true);
});

test('a customer always pays enough, and the change is what the note leaves', () => {
  const shop = getShop('superdrug-easy');
  const cat = catalogueFor(shop);
  for (let seed = 1; seed <= 200; seed++) {
    const c = makeCustomer(cat, shop, rng(seed), seed);
    assert.ok(c.items.length >= 2 && c.items.length <= 4);
    assert.ok(c.paidWith >= c.total, `seed ${seed}`);
    assert.ok(rightChange(c.paidWith - c.total, c));
    assert.equal(rightChange(changeDue(c) + 0.01, c), false);
    assert.equal(c.saying.filter((s) => s.good).length, 1);
  }
});

test('pay: fast with no mistakes is £30, a good pace is £20, slow or careless is £10', () => {
  assert.equal(shiftPay({ mistakes: 0, seconds: 30 * SHIFT_CUSTOMERS }).pay, PAY.great);
  assert.equal(shiftPay({ mistakes: 1, seconds: 30 * SHIFT_CUSTOMERS }).pay, PAY.good);
  assert.equal(shiftPay({ mistakes: 0, seconds: 80 * SHIFT_CUSTOMERS }).pay, PAY.good);
  assert.equal(shiftPay({ mistakes: 5, seconds: 30 * SHIFT_CUSTOMERS }).pay, PAY.lazy);
  assert.equal(shiftPay({ mistakes: 0, seconds: 200 * SHIFT_CUSTOMERS }).pay, PAY.lazy);
});

test('the bell rings for lunch after two customers and for home after five', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => bellAfter(n)), [null, 'lunch', null, null, 'home']);
});

test('sorting: lunch after five letters and home after ten, at a quicker pace per letter', () => {
  const sort = SHIFTS.sort;
  assert.deepEqual([4, 5, 6, 9, 10].map((n) => bellAfter(n, sort)), [null, 'lunch', null, null, 'home']);
  assert.equal(shiftPay({ mistakes: 0, seconds: 50, customers: 10, pace: sort }).rating, 'great');
  assert.equal(shiftPay({ mistakes: 0, seconds: 120, customers: 10, pace: sort }).rating, 'good');
  assert.equal(shiftPay({ mistakes: 0, seconds: 200, customers: 10, pace: sort }).rating, 'lazy');
  assert.equal(earlyPay({ mistakes: 0, seconds: 20, served: 4, pace: sort }), PAY.great / 2);
});

test('the lunch clock starts at 15 minutes and counts down to 0', () => {
  assert.equal(lunchMinutesLeft(LUNCH_SECONDS), LUNCH_MINUTES);
  assert.equal(LUNCH_MINUTES, 15);
  assert.equal(lunchMinutesLeft(LUNCH_SECONDS / 3), 5);
  assert.equal(lunchMinutesLeft(0.01), 1);
  assert.equal(lunchMinutesLeft(0), 0);
  assert.equal(lunchMinutesLeft(-2), 0);
});

test('lunch fills the tummy by the food, never past full', () => {
  const soup = LUNCH_MENU.find((f) => f.id === 'soup');
  assert.equal(eatLunch(40, soup), 40 + soup.fill);
  assert.equal(eatLunch(95, soup), 100);
  for (const f of LUNCH_MENU) assert.ok(f.fill > 0, f.id);
});

test('going home early pays half, and nothing before the first customer', () => {
  assert.equal(earlyPay({ mistakes: 0, seconds: 30, served: 2 }), PAY.great / 2);
  assert.equal(earlyPay({ mistakes: 1, seconds: 120, served: 2 }), PAY.good / 2);
  assert.equal(earlyPay({ mistakes: 5, seconds: 60, served: 3 }), PAY.lazy / 2);
  assert.equal(earlyPay({ mistakes: 0, seconds: 5, served: 0 }), 0);
});
