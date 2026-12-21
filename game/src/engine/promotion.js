// Promotions (D138): good shifts at your job at home move you up from Staff to Supervisor,
// Manager and Boss. Each step pays £10 more a shift, looks smarter and unlocks a new kind of
// work. Four lazy shifts in a row move you back down a step. Pure, so each rule is pinned by
// a test.

import { PAY } from './office.js';

// `shifts`: good shifts at the step below that it takes to reach this one.
export const RANKS = [
  { id: 'staff', name: 'Staff', shifts: 0, extra: 0 },
  { id: 'supervisor', name: 'Supervisor', shifts: 5, extra: 10, work: 'stack', look: { rank: 'silver' } },
  { id: 'manager', name: 'Manager', shifts: 10, extra: 20, work: 'deliveries', look: { rank: 'gold' } },
  { id: 'boss', name: 'Boss', shifts: 15, extra: 30, work: 'train',
    look: { top: 'jacket', topColour: 'black', trimColour: 'white', badge: 'tie', rank: 'gold' } },
];
export const LAZY_TO_DROP = 4;

const rankIndex = (job) => Math.min(RANKS.length - 1, Math.max(0, job?.rank ?? 0));
export const rankOf = (job) => RANKS[rankIndex(job)];
export const isBoss = (job) => rankIndex(job) === RANKS.length - 1;

export function payFor(job) {
  const { extra } = rankOf(job);
  return { lazy: PAY.lazy + extra, good: PAY.good + extra, great: PAY.great + extra };
}

// Good shifts still to go before the next step; null at the top.
export function toNext(job) {
  const next = RANKS[rankIndex(job) + 1];
  return next ? next.shifts - (job?.good ?? 0) : null;
}

// A finished shift: any shift that is not lazy counts towards the next step; a lazy one adds
// to a run, and four in a row drop a step. Either change starts the count afresh.
export function afterShift(job, rating) {
  const rank = rankIndex(job);
  if (rating === 'lazy') {
    const lazyRun = (job.lazyRun ?? 0) + 1;
    if (lazyRun >= LAZY_TO_DROP && rank > 0) return { job: { ...job, rank: rank - 1, good: 0, lazyRun: 0 }, change: 'down' };
    return { job: { ...job, lazyRun }, change: null };
  }
  const good = (job.good ?? 0) + 1;
  const next = RANKS[rank + 1];
  if (next && good >= next.shifts) return { job: { ...job, rank: rank + 1, good: 0, lazyRun: 0 }, change: 'up' };
  return { job: { ...job, good, lazyRun: 0 }, change: null };
}

// Whether your step has unlocked this kind of work.
export function canDo(job, work) {
  const needs = RANKS.findIndex((r) => r.work === work);
  return needs >= 0 && rankIndex(job) >= needs;
}

// Stacking shelves (the Supervisor's work): the trolley holds things from the shop, and each
// goes on its own shelf. A shop's shelves are its aisles; the post office counter has no
// aisles, so its things are shelved by kind.
export const SHELVES = 4;
const POST_SHELF = { stamp: 'Stamps', envelope: 'Envelopes and cards', box: 'Parcels' };
export const shelfOf = (product) => product.aisle ?? product.shape;
export const shelfName = (shelf, aisleNames) => aisleNames[shelf]?.name ?? POST_SHELF[shelf] ?? shelf;

export function makeShelves(catalogue, random) {
  const all = [...new Set(catalogue.map(shelfOf))];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, SHELVES);
}

export function makeStackItem(catalogue, shelves, random) {
  const fits = catalogue.filter((p) => shelves.includes(shelfOf(p)));
  return fits[Math.floor(random() * fits.length)];
}

export const rightShelf = (product, shelves, index) => shelves[index] === shelfOf(product);

// Checking deliveries (the Manager's work): the delivery note lists three things and how many
// were ordered; the lorry unloads the boxes in a jumble. Either one line is short, or
// everything is here, and you say which. Each line is a different shape so they can be told
// apart while counting.
export const DELIVERY_LINES = 3;
export const ALL_HERE = DELIVERY_LINES;    // the answer after the lines: "everything is here"
export const SHORT_CHANCE = 0.7;

export function makeDelivery(catalogue, random) {
  const pool = [...catalogue];
  const lines = [];
  while (lines.length < DELIVERY_LINES && pool.length) {
    const p = pool.splice(Math.floor(random() * pool.length), 1)[0];
    if (lines.some((l) => l.product.shape === p.shape)) continue;
    lines.push({ product: p, ordered: 2 + Math.floor(random() * 4) });
  }
  const short = random() < SHORT_CHANCE ? Math.floor(random() * lines.length) : null;
  for (const [i, l] of lines.entries()) l.delivered = l.ordered - (i === short ? 1 + Math.floor(random() * 2) : 0);
  const boxes = lines.flatMap((l) => Array.from({ length: l.delivered }, () => l.product));
  for (let i = boxes.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [boxes[i], boxes[j]] = [boxes[j], boxes[i]];
  }
  return { lines, short, boxes };
}

// The answer is a line's index, or ALL_HERE.
export const rightDeliveryAnswer = (delivery) => delivery.short ?? ALL_HERE;
