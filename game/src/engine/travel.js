// Getting about by bus and train (D119, D120, D124). Pure, so each rule is pinned by a test.

import { rng } from './list.js';
import { WAKE, MIDNIGHT } from './daytime.js';

export const BUS_FARE = 1;
// Seconds: the bus drives in to the stop, then the ride, then you are there.
export const BUS = { arrives: 2.6, there: 5.2 };
// The train is a longer ride, long enough to watch the town turn into fields and then the sea.
export const TRAIN = { arrives: 3.2, there: 10 };

// You step off this far past the stop. Not the usual gap from a door: on your street that
// lands on the park gate, next to the stop.
export const OFF_THE_BUS = 110;

export const STREET_NAMES = { home: 'your street', high: 'the High Street', sea: 'the seaside' };

export const canPayFare = (purse, fare = BUS_FARE) => purse >= fare;

// Where the bus is at `t`: still coming (`come` runs 0 to 1 as it pulls in), riding, or there.
export function busAt(t, { arrives, there } = BUS) {
  if (t < arrives) return { phase: 'coming', come: t / arrives };
  if (t < there) return { phase: 'riding', ride: (t - arrives) / (there - arrives) };
  return { phase: 'there' };
}

// The timetable (D120): buses come every 5 to 15 minutes, never on the same pattern, and now
// and then two come close together. Some are stuck in traffic. Each stop has its own, and it
// is the same all day for that day, so Bustum can tell you what is coming.
// Trains (D124) are fewer, cost more and are held up by signal problems instead.
export const RIDES = {
  bus: { fare: BUS_FARE, gap: { min: 5, max: 15 }, delay: { chance: 1 / 3, min: 3, max: 12 }, two: 0.15,
    why: 'stuck in traffic', icon: '\u{1F68C}', timing: BUS },
  train: { fare: 3, gap: { min: 20, max: 40 }, delay: { chance: 1 / 4, min: 4, max: 15 }, two: 0,
    why: 'signal problems', icon: '\u{1F686}', timing: TRAIN },
};
export const GAP = RIDES.bus.gap;
export const DELAY = RIDES.bus.delay;
export const TRAIN_FARE = RIDES.train.fare;
const STOP_SEED = { home: 1, high: 13, sea: 29 };

export function timetable(day, stop, kind = 'bus') {
  const { gap, delay: late, two } = RIDES[kind];
  const random = rng(day * 97 + STOP_SEED[stop] + (kind === 'train' ? 500 : 0));
  const between = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const out = [];
  let due = WAKE + 2 + Math.floor(random() * 8);
  while (due < MIDNIGHT) {
    const delay = random() < late.chance ? between(late.min, late.max) : 0;
    if (due + delay < MIDNIGHT) out.push({ due, delay });
    due += random() < two ? between(1, 2) : between(gap.min, gap.max);
  }
  return out;
}
export const busTimes = (day, stop) => timetable(day, stop, 'bus');
export const trainTimes = (day, stop) => timetable(day, stop, 'train');

export const arrivesAt = (bus) => bus.due + bus.delay;

// The buses still to come, soonest first: a late bus can come after the one behind it.
export const nextBuses = (times, now, count = 3) =>
  times.filter((b) => arrivesAt(b) >= now).sort((a, b) => arrivesAt(a) - arrivesAt(b)).slice(0, count);

// The seaside (D124): an ice cream from the van fills a quarter of your tummy.
export const ICE_CREAM = 1.5;
export const ICE_CREAM_FILL = 25;
export function buyIceCream({ purse, hunger }) {
  if (purse < ICE_CREAM) return null;
  return { purse: Math.round((purse - ICE_CREAM) * 100) / 100, hunger: Math.min(100, hunger + ICE_CREAM_FILL) };
}

// Walking home (D125): free, so you are never stuck without the fare, but it takes ages. From
// the seaside about a minute, while two and a half hours go by; from the High Street less.
export const WALKS = { sea: { seconds: 60, minutes: 150 }, high: { seconds: 20, minutes: 30 } };
export const walkDone = (walk, t) => t >= walk.seconds;
// Where the clock should be `t` seconds into a walk that set off at `start`.
export const walkClock = (start, walk, t) => Math.min(MIDNIGHT, start + walk.minutes * Math.min(1, t / walk.seconds));
