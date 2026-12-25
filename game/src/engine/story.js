// A character's story (D159): missions that put right what they did, one after another. A mission
// starts when people trust you enough, so kind things bring it closer and bad things push it away.
// `story` is { done: [ids], on: null or the mission you are doing, photos: what each photo shows }. Pure, so every rule is pinned
// by a test; what people say is in data/story.js.

import { STORY, REPUTATION_FOR_MISSION } from '../../data/story.js';
import { SEASONS } from './seasons.js';
import { TOYS, TOY_PRICE, TOY_CLUES, TOY_WRONG } from '../../data/toys.js';

export const LETTERS_TO_POST = 5;
export const SCOOTER_PRICE = 40;

const round2 = (n) => Math.round(n * 100) / 100;
export const newStory = () => ({ done: [], on: null, photos: {} });
export const missionsOf = (characterId) => STORY[characterId] ?? [];
export const missionOf = (characterId, id) => missionsOf(characterId).find((m) => m.id === id) ?? null;
export const nextMission = (story, characterId) => missionsOf(characterId)[story.done.length] ?? null;

// The mission somebody is waiting to tell you about.
export function offered(story, characterId, reputation) {
  const next = story.on ? null : nextMission(story, characterId);
  return next && reputation >= next.needs ? next : null;
}

// What each mission keeps track of from the start.
const FROM = {
  present: (random) => ({ toy: TOYS[Math.floor(random() * TOYS.length)].id, held: null }),
  freepost: () => ({ sent: 0 }),
  scooter: () => ({ scooter: false }),
};
export const begin = (story, id, random) => ({ ...story, on: { id, ...FROM[id](random) } });

// The photo remembers the season it was taken in, and the toy.
export const finish = (story, reputation, season = 'summer') => ({
  story: { done: [...story.done, story.on.id], on: null, photos: { ...story.photos, [story.on.id]: { season, toy: story.on.held ?? null } } },
  reputation: Math.min(100, reputation + REPUTATION_FOR_MISSION),
});

// Whether you have done what they asked, so talking to them ends it.
const READY = {
  present: (on) => on.held === on.toy,
  freepost: (on) => on.sent >= LETTERS_TO_POST,
  scooter: (on) => on.scooter,
};
export const isReady = (on) => !!on && READY[on.id](on);

// The present: three clues, a toy at one price, and wrong ones swapped for nothing.
export const toyOf = (id) => TOYS.find((t) => t.id === id) ?? null;
const PARTS = ['kind', 'colour', 'pattern'];
export const cluesFor = (toy) => PARTS.map((p) => TOY_CLUES[toyOf(toy)[p]]);
export function wrongAbout(on) {
  const part = PARTS.find((p) => toyOf(on.toy)[p] !== toyOf(on.held)?.[p]);
  return part && on.held ? TOY_WRONG[toyOf(on.toy)[part]] : null;
}
export function takeToy(purse, on, id) {
  if (on.held === id) return { ok: false, why: 'yours' };
  const price = on.held ? 0 : TOY_PRICE;
  if (purse < price) return { ok: false, why: 'short', short: round2(price - purse) };
  return { ok: true, price, purse: round2(purse - price), on: { ...on, held: id } };
}

// Free post: a letter kept is a promise broken, so the count starts again.
export const postedFree = (on) => ({ ...on, sent: Math.min(LETTERS_TO_POST, on.sent + 1) });
export const keptOne = (on) => ({ ...on, sent: 0 });

export function buyScooter(purse, on) {
  if (purse < SCOOTER_PRICE) return { ok: false, short: round2(SCOOTER_PRICE - purse) };
  return { ok: true, purse: round2(purse - SCOOTER_PRICE), on: { ...on, scooter: true } };
}

// How far along you are, in a few words, for the slip on the street and the memory book.
export function progressWords(on) {
  if (!on) return null;
  if (on.id === 'present') return on.held ? 'Take the present to her, by the café' : 'Find her present in the toy shop on the High Street';
  if (on.id === 'freepost') return on.sent >= LETTERS_TO_POST ? 'Tell the postmaster you have done it!' : `Free letters posted: ${on.sent} of ${LETTERS_TO_POST}`;
  return on.scooter ? 'Ride the scooter to your old boss, by the station' : `Buy your old scooter at the second-hand shop: £${SCOOTER_PRICE}`;
}

// Progress out of a save, or null to have them ask you again.
const KEPT = {
  present: ({ id, toy, held }) => (toyOf(toy) ? { id, toy, held: toyOf(held)?.id ?? null } : null),
  freepost: ({ id, sent }) => ({ id, sent: Number.isInteger(sent) ? Math.max(0, Math.min(LETTERS_TO_POST, sent)) : 0 }),
  scooter: ({ id, scooter }) => ({ id, scooter: scooter === true }),
};
// A story out of a save: only this character's missions, in order, and progress that makes sense.
export function storyFrom(saved, characterId) {
  const all = missionsOf(characterId).map((m) => m.id), told = Array.isArray(saved?.done) ? saved.done : [];
  let n = 0;
  while (n < all.length && told[n] === all[n]) n += 1;
  const done = all.slice(0, n), on = saved?.on, id = all[n];
  const photos = Object.fromEntries(done.map((m) => [m, { season: SEASONS.includes(saved.photos?.[m]?.season) ? saved.photos[m].season : 'summer', toy: toyOf(saved.photos?.[m]?.toy)?.id ?? null }]));
  return { done, on: id && on?.id === id ? KEPT[id](on) : null, photos };
}
