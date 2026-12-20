// Getting about by bus, train and plane (D119, D120, D124, D126). Pure, so each rule is pinned by a test.

import { rng } from './list.js';
import { WAKE, MIDNIGHT, MINUTES_PER_SECOND, FULL_ENERGY, canSleep } from './daytime.js';
import { getHungrier } from './home.js';

export const BUS_FARE = 1;
// Seconds: the bus drives in to the stop, then the ride, then you are there.
export const BUS = { arrives: 2.6, there: 5.2 };
// The train is a longer ride, long enough to watch the town turn into fields and then the sea.
export const TRAIN = { arrives: 3.2, there: 10 };
// The flight: the plane rolls up to the gate, then take-off, over the sea, and landing.
export const PLANE = { arrives: 3.5, there: 13 };

// You step off this far past the stop. Not the usual gap from a door: on your street that
// lands on the park gate, next to the stop.
export const OFF_THE_BUS = 110;

// Places you can travel to that are not streets, by their timetable name (D124, D126, D127, D128).
export const PLACE_OF_STOP = { sea: 'seaside', airport: 'airport', italy: 'italy', france: 'france', spain: 'spain' };
// Over the sea: only the plane goes there, and you fly home on your return ticket.
export const ABROAD = ['italy', 'france', 'spain'];
export const PLACE_IDS = Object.values(PLACE_OF_STOP);

export const STREET_NAMES = { home: 'your street', high: 'the High Street', sea: 'the seaside', airport: 'the airport', italy: 'Italy', france: 'France', spain: 'Spain' };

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
  // A return ticket: paid once going out, so you can always fly home (D126).
  plane: { fare: 30, gap: { min: 60, max: 120 }, delay: { chance: 1 / 5, min: 10, max: 40 }, two: 0,
    why: 'bad weather', icon: '\u2708\uFE0F', timing: PLANE },
};
export const GAP = RIDES.bus.gap;
export const DELAY = RIDES.bus.delay;
export const TRAIN_FARE = RIDES.train.fare;
const STOP_SEED = { home: 1, high: 13, sea: 29, airport: 41, italy: 53, france: 67, spain: 79 };
const KIND_SEED = { bus: 0, train: 500, plane: 900 };
// The High Street's trains to the airport run on their own times, apart from the seaside's.
const TO_SEED = { airport: 7, france: 11, spain: 17 };

export function timetable(day, stop, kind = 'bus', to = null) {
  const { gap, delay: late, two } = RIDES[kind];
  const random = rng(day * 97 + STOP_SEED[stop] + KIND_SEED[kind] + (TO_SEED[to] ?? 0));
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
// Something bought to eat on the spot: null when you cannot pay for it.
export function buyFood({ purse, hunger }, { price, fill }) {
  if (purse < price) return null;
  return { purse: Math.round((purse - price) * 100) / 100, hunger: Math.min(100, hunger + fill) };
}
export const buyIceCream = (you) => buyFood(you, { price: ICE_CREAM, fill: ICE_CREAM_FILL });
// Italy (D126): gelato fills a quarter, like an ice cream; a slice of pizza fills half.
export const ITALY_FOOD = {
  gelato: { name: 'a gelato', price: 2, fill: 25 },
  pizza: { name: 'a slice of pizza', price: 3, fill: 50 },
};

// What the flight costs: the return ticket going out, and nothing coming home on it.
export const flightFare = (from, hasTicket) => (ABROAD.includes(from) && hasTicket ? 0 : RIDES.plane.fare);

// France (D127): a picnic stall on the plains at the edge of Paris.
export const FRANCE_FOOD = {
  croissant: { name: 'a croissant', price: 2, fill: 25 },
  baguette: { name: 'a baguette', price: 3, fill: 50 },
  // Paris (D129): the café and the bakery.
  hotChocolate: { name: 'a hot chocolate', price: 2, fill: 25 },
  painAuChocolat: { name: 'a pain au chocolat', price: 2, fill: 25 },
};
// A hot chocolate warms you up and wakes you up a little too.
export const HOT_CHOCOLATE_ENERGY = 10;

// Paris (D129): a ride on the merry-go-round, and the lift up the Eiffel Tower.
export const PARIS_PRICES = { carousel: 1, tower: 2 };
// Paying for a ride or a ticket: null when you cannot.
export const pay = (purse, price) => (purse >= price ? Math.round((purse - price) * 100) / 100 : null);

// Lavender (D129): pick bunches in the field, up to a handful at a time, and sell them to
// people passing, a pound a bunch. Each person buys one a day, so a day's picking can pay for
// the boat home.
export const LAVENDER = { price: 1, carry: 5 };
export const pickLavender = (bunches) => Math.min(LAVENDER.carry, bunches + 1);
export function sellLavender({ purse, bunches }) {
  if (bunches < 1) return null;
  return { purse: Math.round((purse + LAVENDER.price) * 100) / 100, bunches: bunches - 1 };
}

// The boat home (D129): across the sea from France to the seaside in England. It drifts across
// on its own in about forty seconds; paddling (← and → in turn) gets you there in about twelve.
// Each stroke gives a push that fades over half a second or so.
export const BOAT = { fare: 7, drift: 40, paddled: 12 };
export function boatStep({ progress, push }, dt, stroke) {
  const now = Math.min(1, push + (stroke ? 0.5 : 0));
  const speed = 1 / BOAT.drift + now * (1 / BOAT.paddled - 1 / BOAT.drift);
  return { progress: Math.min(1, progress + speed * dt), push: Math.max(0, now - dt * 1.6) };
}
// Sitting on the bench to watch the sunset: half an hour goes by, you get a little less
// sleepy and a little hungrier. Never past midnight.
export const REST = { minutes: 30, energy: 20 };
// Something that takes a while and wakes you up a bit, like resting or a swim.
export function passAWhile({ time, energy, hunger }, { minutes: want, energy: gain }) {
  const minutes = Math.max(0, Math.min(want, MIDNIGHT - time));
  return {
    time: time + minutes,
    energy: Math.min(FULL_ENERGY, energy + gain * (minutes / want)),
    hunger: getHungrier(hunger, minutes / MINUTES_PER_SECOND),
  };
}
export const restOnBench = (you) => passAWhile(you, REST);

// Spain (D128): a beach, then a long seafront walk into a town square.
export const SPAIN_FOOD = {
  churros: { name: 'churros', price: 2, fill: 25 },
  paella: { name: 'a plate of paella', price: 4, fill: 75 },
  orange: { name: 'an orange', price: 0, fill: 10 },
};
// A swim in the sea wakes you up, and swimming makes you hungry.
export const SWIM = { minutes: 20, energy: 10, hunger: 10 };
export function swimInSea(you) {
  const after = passAWhile(you, SWIM);
  return { ...after, hunger: Math.max(0, after.hunger - SWIM.hunger) };
}
// Each orange tree gives one orange a day; each sandcastle spot holds one castle a day.
// `done` is { day, ids }: what has been picked or built, and on which day.
export const doneToday = (done, day) => (done?.day === day ? done.ids : []);
export const markDone = (done, day, id) => ({ day, ids: [...doneToday(done, day), id] });

// The hotel: a pound a night, from bedtime on (or when you are worn out), and you wake in
// Spain the next morning, fully rested.
export const HOTEL_PRICE = 1;
export function hotelCheck({ purse, time, energy }) {
  if (!canSleep(time, energy)) return 'early';
  if (purse < HOTEL_PRICE) return 'money';
  return 'ok';
}

// Walking home (D125): free, so you are never stuck without the fare, but it takes ages. From
// the seaside about a minute, while two and a half hours go by; from the High Street less.
export const WALKS = { sea: { seconds: 60, minutes: 150 }, high: { seconds: 20, minutes: 30 }, airport: { seconds: 45, minutes: 90 } };
export const walkDone = (walk, t) => t >= walk.seconds;
// Where the clock should be `t` seconds into a walk that set off at `start`.
export const walkClock = (start, walk, t) => Math.min(MIDNIGHT, start + walk.minutes * Math.min(1, t / walk.seconds));
