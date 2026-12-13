// Bad things anyone can do, and what they cost in reputation (D103). Each character's own
// habit lives with the thing it spoils (Rae keeping letters is in post.js). Pure, so each
// rule is pinned by a test.

import { wallGaps } from '../art/street.js';

export const REPUTATION_FOR_GRAFFITI = 5;
export const REPUTATION_FOR_STEALING = 15;
export const CAUGHT_CHANCE = 1 / 3;   // staff stop one theft in three and take it all back
const EDGE = 30;                      // keep a tag off the very ends of a wall

export const loseReputation = (reputation, n) => Math.max(-100, reputation - n);

export const SPRAY_COLOURS = ['#E0457B', '#3FA7D6', '#59C36A', '#F2A93B', '#9B5DE5'];

// The wall you are standing at, if any: the low walls between the shops.
export function wallAt(street, x) {
  return wallGaps(street).find((w) => x >= w.left + EDGE && x <= w.right - EDGE) ?? null;
}

// One tag per wall, so the street fills up as you go rather than piling up in one place.
export function canSpray(street, tags, x) {
  const wall = wallAt(street, x);
  return !!wall && !tags.some((t) => t.after === wall.after);
}

// A tag is kept against the wall it is on (`after` the shop to its left, and how far along),
// because the gaps between shops change each time the street is built.
export function spray(street, tags, x, word, random) {
  const wall = wallAt(street, x);
  const colour = SPRAY_COLOURS[Math.floor(random() * SPRAY_COLOURS.length)];
  return [...tags, { after: wall.after, at: (x - wall.left) / (wall.right - wall.left), word, colour }];
}

// Sneaking out of a shop without paying. Caught: staff take it all back. Not caught: it is
// all yours, as stock that cost nothing. Reputation drops either way.
export function steal({ stock, reputation, bag }, random) {
  const caught = random() < CAUGHT_CHANCE;
  return {
    caught,
    stock: caught ? [...stock] : [...stock, ...bag.map((p) => ({ ...p, paid: 0 }))],
    reputation: loseReputation(reputation, REPUTATION_FOR_STEALING),
  };
}
