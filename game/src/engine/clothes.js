// Your own clothes (D158): buying them, putting them on, and what the weather makes of them.
// Pure, so every rule the designer set is pinned by a test.
//
// The clothes you start in are just OK: `worn` is empty for them, and they never help or hurt, so
// nothing gets harder for somebody who has not bought anything yet.

import { CLOTHES, SLOTS } from '../../data/clothes.js';

const BY_ID = new Map(CLOTHES.map((c) => [c.id, c]));
export const pieceOf = (id) => BY_ID.get(id) ?? null;

const NOTHING = { hat: null, top: null, shoes: null };
export const newClothes = () => ({ owned: [], worn: { ...NOTHING } });
export const owns = (clothes, id) => clothes.owned.includes(id);
export const wears = (worn, id) => worn[pieceOf(id)?.slot] === id;

// On if it is off, off if it is on. Works on what you wear and on what you only try on.
export function change(worn, id) {
  const { slot } = pieceOf(id);
  return { ...worn, [slot]: worn[slot] === id ? null : id };
}

export function buyClothes(purse, clothes, id, price = pieceOf(id).price) {
  if (owns(clothes, id)) return { ok: false, why: 'yours' };
  if (purse < price) return { ok: false, why: 'short', short: Math.round((price - purse) * 100) / 100 };
  // What you bought you walk out wearing.
  return { ok: true, purse: Math.round((purse - price) * 100) / 100,
    clothes: { owned: [...clothes.owned, id], worn: { ...clothes.worn, [pieceOf(id).slot]: id } } };
}

// How warm each season's clothes are, and how warm that season needs them to be. The season next
// door is only OK: a raincoat in autumn neither helps nor hurts.
const WARMTH = { summer: 0, spring: 1, autumn: 2, winter: 3 };
export function pieceSuits(id, season) {
  const over = WARMTH[pieceOf(id).season] - WARMTH[season];
  if (over === 0) return 'right';
  return over >= 2 ? 'hot' : over <= -2 ? 'cold' : 'ok';
}
const HELPS = 0.08, ALL_THREE = 0.06, HURTS = 0.1;

// What the weather makes of an outfit. `tire` multiplies how fast you get tired: under 1 you stay
// awake for longer. One coat too many and one sandal too few is just muddled: the most counts.
export function weatherFor(worn, season) {
  const suits = SLOTS.map((s) => worn[s]).filter(Boolean).map((id) => pieceSuits(id, season));
  const count = (what) => suits.filter((s) => s === what).length;
  const right = count('right'), hot = count('hot'), cold = count('cold');
  const tire = 1 - right * HELPS - (right === SLOTS.length ? ALL_THREE : 0) + (hot + cold) * HURTS;
  return { right, wrong: hot + cold, feel: hot + cold === 0 ? null : hot > cold ? 'hot' : 'cold', tire: Math.round(tire * 100) / 100 };
}

// Somebody in these clothes. A new top covers up what was pinned on the old one, and a hat goes on
// instead of a cap.
export function dressed(look, worn) {
  const out = { ...look };
  for (const slot of SLOTS) {
    const piece = pieceOf(worn[slot]);
    if (!piece) continue;
    Object.assign(out, piece.look);
    if (slot === 'top') out.badge = null;
    if (piece.look.hat) out.extras = (out.extras ?? []).filter((e) => e !== 'cap');
  }
  return out;
}

// Clothes out of a save: anything that is not a real piece, or worn without being yours, is dropped.
export function clothesFrom(saved) {
  const owned = [...new Set(Array.isArray(saved?.owned) ? saved.owned : [])].filter((id) => BY_ID.has(id));
  const worn = Object.fromEntries(SLOTS.map((s) => [s, owned.find((id) => id === saved?.worn?.[s] && pieceOf(id).slot === s) ?? null]));
  return { owned, worn };
}
