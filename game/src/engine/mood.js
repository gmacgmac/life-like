// How you feel (D149), which shows on your face and in your walk. Most of the time it comes from
// your Tummy and your Awake bar; for a few seconds after something good or bad happens, from that.
// Nobody has to tell this file what happened: it sees it in your money, your reputation, your
// Tummy and your fines. Pure, so each rule the designer set is pinned by a test.

import { HUNGRY_BELOW } from './home.js';
import { isTired } from './daytime.js';

export const FEELING_SECONDS = 7;
const A_MEAL_OR_SNACK = 10;   // a rise in the Tummy bigger than this is eating

// What you would notice between two moments: { purse, euros, reputation, hunger, fine, scold }, the
// last two being your newest fine and the boss telling you off, if they are.
export function whatHappened(was, now) {
  if (now.reputation < was.reputation || (now.fine && now.fine !== was.fine) || (now.scold && !was.scold)) return 'cross';
  // Swapping pounds for euros is neither good nor bad: one goes up as the other goes down.
  const paid = (now.purse - was.purse >= 1 && now.euros >= was.euros) || (now.euros - was.euros >= 1 && now.purse >= was.purse);
  if (paid || now.reputation > was.reputation || now.hunger - was.hunger >= A_MEAL_OR_SNACK) return 'glad';
  return null;
}

// `feelings` is { was, kind, left }. The first moment of a game only looks, so loading a save is
// not a windfall.
export function stepFeelings(feelings, now, dt) {
  const happened = feelings?.was ? whatHappened(feelings.was, now) : null;
  if (happened) return { was: now, kind: happened, left: FEELING_SECONDS };
  const left = Math.max(0, (feelings?.left ?? 0) - dt);
  return { was: now, kind: left > 0 ? feelings.kind : null, left };
}

export const moodOf = ({ hunger, energy }, feelings = null) =>
  feelings?.kind ?? (isTired(energy) ? 'sleepy' : hunger < HUNGRY_BELOW ? 'hungry' : 'happy');
