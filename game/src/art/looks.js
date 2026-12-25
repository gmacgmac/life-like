// A look for anyone who is not one of the ten playable characters: shoppers, people on the
// street, people with requests. Built from a number, so the same person looks the same after
// a refresh, and so a crowd is full of different people rather than copies of the ten.

import { SKIN, HAIR, CLOTH, SHOE } from './palette.js';
import { HAIR_STYLE, TOP, LEG, SHOE_PART } from './parts.js';

const NATURAL_HAIR = ['black', 'darkBrown', 'brown', 'auburn', 'ginger', 'blonde', 'grey', 'white', 'platinum'];
const BRIGHT_HAIR = ['pink', 'blue', 'green'];
// Most people are having a good day, a few are not.
const CROWD_MOODS = ['happy', 'happy', 'happy', 'happy', 'calm', 'calm', 'calm', 'calm', 'sleepy', 'cross'];
const COATS = ['navy', 'charcoal', 'olive', 'burgundy', 'brown', 'black', 'rust', 'teal'];

// A tiny deterministic generator, so art does not depend on the engine's.
function seeded(n) {
  let a = (Math.floor(n) * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (list, r) => list[Math.floor(r() * list.length)];
const cache = new Map();

const ordinary = (parts) => Object.keys(parts).filter((k) => !parts[k].bought);
export function lookFromSeed(n) {
  if (cache.has(n)) return cache.get(n);
  const r = seeded(n);
  const older = r() < 0.22;
  // It is winter, so most people outside are in a coat.
  const top = r() < 0.45 ? 'coat' : pick(ordinary(TOP), r);
  const legs = top === 'dress' ? 'leggings' : pick(Object.keys(LEG), r);
  const look = {
    skin: pick(Object.keys(SKIN), r),
    hair: older ? pick(['grey', 'white'], r) : r() < 0.08 ? pick(BRIGHT_HAIR, r) : pick(NATURAL_HAIR, r),
    hairStyle: pick(Object.keys(HAIR_STYLE), r),
    top,
    topColour: top === 'coat' ? pick(COATS, r) : pick(Object.keys(CLOTH), r),
    trimColour: pick(['white', 'cream', 'grey', 'black'], r),
    legs,
    legColour: pick(['denim', 'charcoal', 'black', 'navy', 'brown', 'olive', 'grey'], r),
    shoes: pick(ordinary(SHOE_PART), r),
    shoeColour: pick(Object.keys(SHOE), r),
    height: 0.9 + r() * 0.16,
    build: 0.94 + r() * 0.18,
    extras: [
      ...(r() < 0.15 ? ['glasses'] : []),
      ...(older && r() < 0.4 ? ['beard'] : []),
      ...(r() < 0.12 ? ['scarf'] : []),
      ...(r() < 0.1 ? ['cap'] : []),
    ],
    extraColour: pick(['black', 'burgundy', 'navy', 'red', 'mustard'], r),
    // Last, so that giving people moods (D149) did not change who anybody is.
    mood: pick(CROWD_MOODS, r),
  };
  cache.set(n, look);
  return look;
}
