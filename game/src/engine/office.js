// Getting a job and working a shift at the till. Pure, so every rule the designer set is
// pinned by a test: the interview, the staff discount, the change, the pay and the sack.

import { QUESTIONS, SAYINGS, POST_COUNTER } from '../../data/jobs.js';
import { getShop } from '../../data/shops.js';
import { FULL } from './home.js';
import { shelfPrice, catalogueFor } from './catalogue.js';

export const SHIFT_CUSTOMERS = 5;
export const LUNCH_AFTER = 2;
export const MAX_MISTAKES = 10;        // across the whole job, not one day (D75)
export const STAFF_DISCOUNT = 0.5;     // staff pay half price in their own shop (D72)
export const PAY = { lazy: 10, good: 20, great: 30 };
// Seconds per customer. Scanning, a polite word and working out change on the calculator
// takes a child about half a minute; these leave room for that.
export const FAST_SECONDS = 45;
export const SLOW_SECONDS = 100;
const NOTES = [5, 10, 20, 50];

const round2 = (n) => Math.round(n * 100) / 100;

export function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const pickQuestions = (job, random) =>
  shuffled(QUESTIONS, random).slice(0, job.questions)
    .map((q) => ({ ask: q.ask, answers: shuffled(q.answers, random) }));

// One silly answer is forgiven; two is not.
export const interviewPassed = (chosen) => chosen.filter((a) => !a.good).length <= 1;

export const hire = (job) => ({ id: job.id, shopId: job.shopId, mistakes: 0, shifts: 0 });

// The same shop at half price, for when you work there.
export const staffShop = (shop) =>
  ({ ...shop, priceMultiplier: shop.priceMultiplier * STAFF_DISCOUNT, staff: true });

export function addMistake(job) {
  const next = { ...job, mistakes: job.mistakes + 1 };
  return { job: next, fired: next.mistakes >= MAX_MISTAKES };
}

// Where a shift is worked and what customers bring. A counter sells its own things at its
// own prices, so it stands in for a shop at full price.
export function workPlace(job) {
  if (job.counter) return { shop: { priceMultiplier: 1 }, catalogue: POST_COUNTER };
  const shop = getShop(job.shopId);
  return { shop, catalogue: catalogueFor(shop) };
}

// A customer brings two to four things and pays with a note, sometimes a bigger one than
// they need so the change is not always small. `first` is something they always want, abroad.
export function makeCustomer(catalogue, shop, random, look, first = null) {
  const count = 2 + Math.floor(random() * 3);
  const items = Array.from({ length: count }, (_, i) => {
    const p = (i === 0 && first) || catalogue[Math.floor(random() * catalogue.length)];
    return { product: p, price: shelfPrice(p, shop) };
  });
  const total = round2(items.reduce((n, i) => n + i.price, 0));
  const fits = NOTES.findIndex((n) => n >= total);
  const index = fits < 0 ? NOTES.length - 1 : Math.min(NOTES.length - 1, fits + (random() < 0.4 ? 1 : 0));
  const saying = shuffled(SAYINGS[Math.floor(random() * SAYINGS.length)], random);
  return { items, total, paidWith: Math.max(NOTES[index], Math.ceil(total)), saying, look };
}

export const changeDue = (customer) => round2(customer.paidWith - customer.total);
export const rightChange = (given, customer) => Math.abs(given - changeDue(customer)) < 0.005;

// Really well is fast with no mistakes at all; lazy is slow or careless (D78).
// Each kind of shift: how many it is (customers or letters), when lunch is, and the pace that
// counts as fast or slow for one of them. Sorting a letter is quicker than serving someone.
export const SHIFTS = {
  counter: { size: SHIFT_CUSTOMERS, lunch: LUNCH_AFTER, fast: FAST_SECONDS, slow: SLOW_SECONDS },
  sort: { size: 10, lunch: 5, fast: 6, slow: 15 },
  // Stacking shelves (D138): like sorting, one thing at a time onto its shelf.
  stack: { size: 10, lunch: 5, fast: 6, slow: 15 },
  // Checking deliveries (D138): counting takes a while, like a van drop.
  deliveries: { size: 6, lunch: 3, fast: 15, slow: 35 },
  van: { size: 6, lunch: 3, fast: 12, slow: 30 },
  // Training new staff (D140): three steps of a few seconds a customer, and a tip now and then.
  train: { size: SHIFT_CUSTOMERS, lunch: LUNCH_AFTER, fast: 20, slow: 40 },
  // Two bowls and about three seconds in the oven an order, so fast is about 8 seconds.
  bake: { size: 10, lunch: 5, fast: 8, slow: 18 },
  // Dressing the customers (D158): a sentence to read and three pieces to pick. The curtain is not timed.
  dress: { size: 10, lunch: 5, fast: 10, slow: 24 },
};

export function shiftPay({ mistakes, seconds, customers = SHIFT_CUSTOMERS, pace = SHIFTS.counter, pays = PAY }) {
  const each = seconds / Math.max(1, customers);
  if (mistakes === 0 && each <= pace.fast) return { pay: pays.great, rating: 'great' };
  if (mistakes <= 2 && each <= pace.slow) return { pay: pays.good, rating: 'good' };
  return { pay: pays.lazy, rating: 'lazy' };
}

// Lunch is 15 minutes on the cafeteria clock, played in LUNCH_SECONDS so it is a break and
// not a wait.
export const LUNCH_MINUTES = 15;
export const LUNCH_SECONDS = 45;
export const lunchMinutesLeft = (secondsLeft) =>
  Math.max(0, Math.ceil((secondsLeft / LUNCH_SECONDS) * LUNCH_MINUTES));

export const eatLunch = (hunger, food) => Math.min(FULL, hunger + food.fill);

// Going home early pays half of what the day so far would earn. Nobody served yet means
// nothing to pay for, so walking in and straight out earns nothing.
export function earlyPay({ mistakes, seconds, served, pace = SHIFTS.counter, pays = PAY }) {
  if (served <= 0) return 0;
  return Math.round(shiftPay({ mistakes, seconds, customers: served, pace, pays }).pay / 2 * 100) / 100;
}

// What the bell means after this many customers.
export const bellAfter = (served, shift = SHIFTS.counter) =>
  served >= shift.size ? 'home' : served === shift.lunch ? 'lunch' : null;
