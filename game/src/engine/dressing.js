// Dressing the customers (D158): the job in the clothes corner of Sainsbury's. Each customer says
// where they are going; you pick a hat, a top and shoes, and they come out of the changing room in
// them. Pure, so the rules are pinned by a test.

import { CLOTHES, SLOTS } from '../../data/clothes.js';
import { TRIPS } from '../../data/trips.js';
import { SEASONS } from './seasons.js';
import { pieceOf, pieceSuits } from './clothes.js';
import { shuffled } from './office.js';

export const CHANGE_SECONDS = 0.9;   // behind the curtain
export const SHOW_SECONDS = 1.9;     // standing there in what you picked

// What hangs on each rail, always in the same order so your fingers learn it.
export const RAILS = SLOTS.map((slot) => SEASONS.map((season) => CLOTHES.find((c) => c.slot === slot && c.season === season).id));

// The customers of a shift: easy ones up to lunch, tricky ones after it, nobody twice.
export function planCustomers(size, lunch, random) {
  const some = (tricky, n) => shuffled(TRIPS.filter((t) => !!t.tricky === tricky), random).slice(0, n);
  return [...some(false, lunch), ...some(true, size - lunch)].map((trip) => ({ trip, look: Math.floor(random() * 1e6) }));
}

export const newFitting = () => ({ stage: 'choose', step: 0, picks: { hat: null, top: null, shoes: null }, t: 0 });
export const wrongSlots = (trip, picks) => SLOTS.filter((s) => !trip.fits[s].includes(picks[s]));
const nextEmpty = (picks) => SLOTS.findIndex((s) => !picks[s]);

// One piece off the rail you are at. With the last one they go behind the curtain.
export function pickPiece(fit, n) {
  const slot = SLOTS[fit.step], picks = { ...fit.picks, [slot]: RAILS[fit.step][n] }, step = nextEmpty(picks);
  return step < 0 ? { ...fit, picks, stage: 'change', t: 0 } : { ...fit, picks, step };
}
// Changed your mind: the last piece you picked goes back on its rail.
export function unpick(fit) {
  let last = fit.step - 1;
  while (last >= 0 && !fit.picks[SLOTS[last]]) last -= 1;
  return last < 0 ? fit : { ...fit, picks: { ...fit.picks, [SLOTS[last]]: null }, step: last };
}

// Time behind the curtain, then in front of it. `event` is 'right' or 'wrong' as they come out, and
// 'next' or 'again' once you have had a good look.
export function fittingStep(fit, trip, dt) {
  const t = fit.t + dt, wrong = wrongSlots(trip, fit.picks);
  if (fit.stage === 'change') return t < CHANGE_SECONDS ? { fit: { ...fit, t } } : { fit: { ...fit, stage: 'show', t: 0 }, event: wrong.length ? 'wrong' : 'right' };
  if (fit.stage !== 'show') return { fit };
  if (t < SHOW_SECONDS) return { fit: { ...fit, t } };
  if (!wrong.length) return { fit, event: 'next' };
  // What was right stays on, so you only have to put the silly bits right.
  const picks = { ...fit.picks };
  for (const s of wrong) picks[s] = null;
  return { fit: { stage: 'choose', step: nextEmpty(picks), picks, t: 0 }, event: 'again' };
}

// What is silly about it: the first thing you would notice.
export function sillyWords(trip, picks) {
  const { name, slot } = pieceOf(picks[wrongSlots(trip, picks)[0]]);
  return `${slot === 'shoes' ? name : `A ${name.toLowerCase()}`} ${trip.at}? That's silly!`;
}
// Too warm or too cold in it, for how they stand there.
export function sillyFeel(trip, picks) {
  const slot = wrongSlots(trip, picks)[0];
  if (!slot) return null;
  return pieceSuits(picks[slot], pieceOf(trip.fits[slot][0]).season) === 'hot' ? 'hot' : 'cold';
}
