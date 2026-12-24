// Spotting special things on a ride (D153). At most one thing goes past on each ride; Space while
// it is there puts it in the spotting book, and all twelve win the fox cub. Pure, so each rule is
// pinned by a test. `found` is the ids in the book, in the order you spotted them.

import { SIGHTINGS, sightingOf } from '../../data/sightings.js';
import { seasonOn } from './seasons.js';

// Something you have seen before still turns up now and then, to wave hello.
export const AGAIN = 0.25;
// The first moments of a ride are for looking about, and the end is for getting off.
const EARLIEST = 1.5, LAST = 0.4;

export const canCome = (s, ride, day, time) => s.ride === ride && (!s.season || s.season === seasonOn(day)) && (!s.from || time >= s.from);

// What goes past on this ride, or null. New things come first, so the book can be finished.
export function pickSighting(ride, { day, time, found, random }) {
  const here = SIGHTINGS.filter((s) => canCome(s, ride, day, time)), start = Math.floor(random() * here.length);
  const turn = [...here.slice(start), ...here.slice(0, start)];
  return turn.find((s) => !found.includes(s.id) && random() < s.chance) ?? turn.find((s) => found.includes(s.id) && random() < AGAIN) ?? null;
}

// A ride's lookout. `seconds` is the shortest the ride can be, so the thing always has time to
// go past. `at` is when it comes.
export function newLookout(ride, seconds, { random, ...now }) {
  const s = pickSighting(ride, { ...now, random });
  const latest = s ? Math.max(EARLIEST, seconds - s.secs - LAST) : 0;
  return { ride, id: s?.id ?? null, at: EARLIEST + random() * (latest - EARLIEST), secs: s?.secs ?? 0, t: 0, spottedAt: null, note: null };
}

export const isShowing = (l) => !!l?.id && l.t >= l.at && l.t < l.at + l.secs;
// How far through going past it is, 0 to 1, or null when it is not there.
export const passing = (l) => (isShowing(l) ? (l.t - l.at) / l.secs : null);

// One step of looking out of the window. `event` is 'new', 'again', 'nothing' or null. Pressing at
// the wrong moment costs nothing.
export function lookOut(lookout, dt, pressed, found) {
  const l = { ...lookout, t: lookout.t + dt };
  if (!pressed || (l.spottedAt !== null && isShowing(l))) return { lookout: l, event: null, found };
  if (!isShowing(l)) return { lookout: { ...l, note: { event: 'nothing', t: l.t } }, event: 'nothing', found };
  const event = found.includes(l.id) ? 'again' : 'new';
  return { lookout: { ...l, spottedAt: l.t, note: { event, t: l.t } }, event, found: event === 'new' ? [...found, l.id] : found };
}

// The fox cub comes to live with you once the book is full. Worked out from the book, so there
// is nothing more to save or lose.
export const bookFull = (found) => SIGHTINGS.every((s) => found.includes(s.id));
export const bookFrom = (saved) => (Array.isArray(saved) ? saved.filter((id, i, all) => sightingOf(id) && all.indexOf(id) === i) : []);
