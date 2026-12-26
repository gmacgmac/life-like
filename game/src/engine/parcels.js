// Rae's own parcel shop (D159). A round is six parcels: pick the smallest box each thing fits in, stick
// on the label that says exactly what the order says, then ride them to the right doors. There is no
// boss and nobody can tell you off, but a parcel you get wrong is not paid. Pure.

import { BOXES, PARCEL_THINGS, DOORS, ROAD, NOT_ROADS } from '../../data/parcels.js';

export const SHOP_PRICE = 1000;
export const ROUND = 6;
export const PARCEL_PAY = 5;
// A quick delivery earns more: this much extra while the ride is still under so many seconds.
export const QUICK = [{ under: 26, extra: 3 }, { under: 45, extra: 1.5 }];
export const DOOR_GAP = 290;
export const doorAt = (i) => 260 + i * DOOR_GAP;
export const RIDE_WIDTH = doorAt(DOORS.length - 1) + 300;
const REACH = 80;

const round2 = (n) => Math.round(n * 100) / 100;
const fits = (thing, box) => thing.wide <= box.wide && thing.tall <= box.tall;
export const rightBox = (thing) => BOXES.findIndex((b) => fits(thing, b));

function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export const labelText = (l) => `${l.who}, ${l.number} ${l.road}`;
// The right label and two that are nearly right: the wrong number, and the wrong road.
export function labelsFor(door, random) {
  const right = { who: door.who, number: door.number, road: ROAD };
  const back = Number(String(door.number).split('').reverse().join(''));
  const numbers = [...new Set([back, door.number + 10, door.number + 1])].filter((n) => n !== door.number);
  const labels = shuffled([right, { ...right, number: numbers[0] }, { ...right, road: NOT_ROADS[Math.floor(random() * NOT_ROADS.length)] }], random);
  return { labels, answer: labels.indexOf(right) };
}

export function newRound(random) {
  const things = shuffled(PARCEL_THINGS, random).slice(0, ROUND), doors = shuffled(DOORS, random).slice(0, ROUND);
  return { step: 'box', at: 0, seconds: 0, hand: 0, earned: 0, quick: 0,
    parcels: things.map((thing, i) => ({ thing, door: doors[i], ...labelsFor(doors[i], random), state: 'waiting', why: null })) };
}
export const parcelNow = (r) => r.parcels[r.at] ?? null;

const change = (r, i, more) => r.parcels.map((p, k) => (k === i ? { ...p, ...more } : p));
// On to the next one, or out of the door with everything that was packed properly.
function onward(r) {
  const at = r.at + 1;
  if (at < r.parcels.length) return { ...r, at, step: 'box' };
  return { ...r, at, hand: 0, seconds: 0, step: r.parcels.some((p) => p.state === 'packed') ? 'ride' : 'done' };
}

// Too small will not even close, so you choose again. Too big and it rattles about and breaks.
export function pickBox(r, i) {
  const thing = parcelNow(r).thing, best = rightBox(thing);
  if (i < best) return { round: r, result: 'small' };
  if (i > best) return { round: onward({ ...r, parcels: change(r, r.at, { state: 'wrong', why: 'It rattled and broke' }) }), result: 'big' };
  return { round: { ...r, step: 'label' }, result: 'right' };
}
export function pickLabel(r, i) {
  const good = i === parcelNow(r).answer;
  const parcels = change(r, r.at, good ? { state: 'packed' } : { state: 'wrong', why: 'The label was wrong' });
  return { round: onward({ ...r, parcels }), result: good ? 'right' : 'wrong' };
}

// The ones on the scooter, and the one in your hand.
export const onScooter = (r) => r.parcels.filter((p) => p.state === 'packed');
export const inHand = (r) => { const left = onScooter(r); return left[r.hand % Math.max(1, left.length)] ?? null; };
export const swapHand = (r, step) => { const n = onScooter(r).length; return n ? { ...r, hand: (r.hand + step + n) % n } : r; };
export const doorNear = (x) => { const i = DOORS.findIndex((_, k) => Math.abs(doorAt(k) - x) < REACH); return i < 0 ? null : DOORS[i]; };
export const quickPay = (seconds) => QUICK.find((q) => seconds < q.under)?.extra ?? 0;

// Giving the parcel in your hand to whoever opens the door.
export function deliverTo(r, door) {
  const p = inHand(r);
  if (!p || !door) return { round: r, result: null, pay: 0 };
  const good = p.door === door, extra = good ? quickPay(r.seconds) : 0, pay = good ? round2(PARCEL_PAY + extra) : 0;
  const parcels = change(r, r.parcels.indexOf(p), good ? { state: 'delivered', pay } : { state: 'wrong', why: 'It went to the wrong door' });
  const next = { ...r, parcels, earned: round2(r.earned + pay), quick: r.quick + (extra > 0 ? 1 : 0), hand: 0 };
  return { round: onScooter(next).length ? next : { ...next, step: 'done' }, result: good ? 'right' : 'wrong', pay };
}
