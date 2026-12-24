// Surprise boxes (D155): on some shifts of stacking shelves or checking deliveries, one box
// wobbles. Open it and choose: the kind thing wins a treasure for home, the cheeky thing gives you
// something now, and that surprise can come again. Pure, so every rule is pinned by a test.

import { SURPRISES, surpriseOf, treasureOf } from '../../data/surprises.js';
import { statusOf } from './decor.js';

export const SURPRISE_CHANCE = 0.6;
export const SURPRISE_SHIFTS = ['stack', 'deliveries'];
// What an animal playing about leaves for you to put away again, on top of the shift's own work.
export const MESS = { stack: 3, deliveries: 1 };

const has = (decor, s) => statusOf(decor, s.treasure) !== 'none';
export const surprisesLeft = (decor) => SURPRISES.filter((s) => !has(decor, s));

// This shift's surprise and how many things you will have done when it starts to wobble, or null.
// Never before the first thing or after the last, so there is always time to open it.
export function planSurprise(kind, size, decor, random) {
  const left = surprisesLeft(decor);
  if (!SURPRISE_SHIFTS.includes(kind) || !left.length || random() >= SURPRISE_CHANCE) return null;
  return { id: left[Math.floor(random() * left.length)].id, at: 1 + Math.floor(random() * (size - 1)) };
}

// What a choice does. `mess` is how many more things there are to do because of it.
export function choose(id, kind, { decor, shift }) {
  const s = surpriseOf(id);
  if (kind) {
    const won = has(decor, s) ? null : treasureOf(s.treasure);
    return { won, money: 0, fill: 0, pet: null, mess: 0, after: s.kind.after,
      decor: won ? { ...decor, owned: [...decor.owned, { id: won.id, out: false, x: 0, y: 0 }] } : decor };
  }
  const { after, money = 0, fill = 0, pet = null } = s.cheeky;
  return { won: null, money, fill, pet, mess: pet ? MESS[shift] : 0, after, decor };
}
