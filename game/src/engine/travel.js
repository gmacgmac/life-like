// Getting about by bus (D119, D120). Pure, so each rule is pinned by a test.

import { rng } from './list.js';
import { WAKE, MIDNIGHT } from './daytime.js';

export const BUS_FARE = 1;
// Seconds: the bus drives in to the stop, then the ride, then you are there.
export const BUS = { arrives: 2.6, there: 5.2 };

// You step off this far past the stop. Not the usual gap from a door: on your street that
// lands on the park gate, next to the stop.
export const OFF_THE_BUS = 110;

export const STREET_NAMES = { home: 'your street', high: 'the High Street' };

export const canPayFare = (purse, fare = BUS_FARE) => purse >= fare;

// Where the bus is at `t`: still coming (`come` runs 0 to 1 as it pulls in), riding, or there.
export function busAt(t) {
  if (t < BUS.arrives) return { phase: 'coming', come: t / BUS.arrives };
  if (t < BUS.there) return { phase: 'riding', ride: (t - BUS.arrives) / (BUS.there - BUS.arrives) };
  return { phase: 'there' };
}

// The timetable (D120): buses come every 5 to 15 minutes, never on the same pattern, and now
// and then two come close together. Some are stuck in traffic. Each stop has its own, and it
// is the same all day for that day, so Bustum can tell you what is coming.
export const GAP = { min: 5, max: 15 };
export const DELAY = { chance: 1 / 3, min: 3, max: 12 };
const TWO_CHANCE = 0.15;

export function busTimes(day, stop) {
  const random = rng(day * 97 + (stop === 'high' ? 13 : 1));
  const out = [];
  let due = WAKE + 2 + Math.floor(random() * 8);
  while (due < MIDNIGHT) {
    const delay = random() < DELAY.chance ? DELAY.min + Math.floor(random() * (DELAY.max - DELAY.min + 1)) : 0;
    if (due + delay < MIDNIGHT) out.push({ due, delay });
    due += random() < TWO_CHANCE ? 1 + Math.floor(random() * 2)
      : GAP.min + Math.floor(random() * (GAP.max - GAP.min + 1));
  }
  return out;
}

export const arrivesAt = (bus) => bus.due + bus.delay;

// The buses still to come, soonest first: a late bus can come after the one behind it.
export const nextBuses = (times, now, count = 3) =>
  times.filter((b) => arrivesAt(b) >= now).sort((a, b) => arrivesAt(a) - arrivesAt(b)).slice(0, count);
