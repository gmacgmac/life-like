// A character's story (D159): missions that put right what they did, one after another. A mission
// starts when people trust you enough, so kind things bring it closer and bad things push it away.
// `story` is { done: [ids], on: null or the mission you are doing, photos: what each photo shows }. Pure, so every rule is pinned
// by a test; what people say is in data/story.js.

import { CAST, STORY, REPUTATION_FOR_MISSION } from '../../data/story.js';
import { SEASONS } from './seasons.js';
import { TOYS, TOY_PRICE, TOY_CLUES, TOY_WRONG } from '../../data/toys.js';
import { FUSSY } from '../../data/fussy.js';
import { RECIPES } from '../../data/recipes.js';
import { SHOP_PRICE } from './parcels.js';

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

const pickOne = (list, random) => list[Math.floor(random() * list.length)];
// Everyone Rae let down, and the food worth a party: a real meal, not something out of a packet.
export const GUESTS = ['girl', 'postmaster', 'neighbour', 'boss'];
export const PARTY_FOOD = RECIPES.filter((r) => r.meal !== 'breakfast' && r.needs.length > 1);

// What each mission keeps track of from the start.
const FROM = {
  present: (random) => ({ toy: TOYS[Math.floor(random() * TOYS.length)].id, held: null }),
  freepost: () => ({ sent: 0 }),
  scooter: () => ({ scooter: false }),
  grumble: (random) => ({ wants: ['bakery', 'food', 'chemist'].map((group) => pickOne(FUSSY.filter((f) => f.group === group), random).family), given: [] }),
  party: (random) => {
    const left = PARTY_FOOD.map((r) => r.id);
    return { likes: Object.fromEntries(GUESTS.map((who) => [who, left.splice(Math.floor(random() * left.length), 1)[0]])), asked: ['girl'], cooked: [] };
  },
  shop: () => ({ bought: false }),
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
  grumble: (on) => on.given.length === on.wants.length,
  party: (on) => on.asked.length === GUESTS.length && on.cooked.length === GUESTS.length,
  shop: (on) => on.bought,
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

// Mr Grumble: only the exact thing will do. He takes what is right and pays you what it cost; anything
// of the right sort but the wrong kind he hands straight back.
export const fussyOf = (family) => FUSSY.find((f) => f.family === family);
export const stillWants = (on) => on.wants.filter((f) => !on.given.includes(f)).map(fussyOf);
export function giveFussy(on, stock, purse) {
  const out = { on, stock, purse, took: [], wrong: null };
  for (const want of stillWants(on)) {
    const i = out.stock.findIndex((p) => p.familyId === want.family && p.variant === want.variant);
    if (i < 0) { if (stock.some((p) => p.familyId === want.family)) out.wrong ??= want; continue; }
    out.purse = round2(out.purse + (out.stock[i].price ?? 0));
    out.stock = out.stock.filter((_, j) => j !== i);
    out.took.push(want);
    out.on = { ...out.on, given: [...out.on.given, want.family] };
  }
  return out;
}

// The sorry party: ask everybody, then cook what each of them likes.
export const askGuest = (on, who) => (on.asked.includes(who) ? on : { ...on, asked: [...on.asked, who] });
export const favouriteOf = (on, who) => RECIPES.find((r) => r.id === on.likes[who]);
// Whose dish this would be: somebody who told you, and has none yet.
export const dishFor = (on, recipeId) => (on?.id === 'party' ? on.asked.find((who) => on.likes[who] === recipeId && !on.cooked.includes(who)) ?? null : null);
export const cookFor = (on, who) => ({ ...on, cooked: [...on.cooked, who] });

const buy = (price, what) => (purse, on) => (purse < price ? { ok: false, short: round2(price - purse) } : { ok: true, purse: round2(purse - price), on: { ...on, [what]: true } });
export const buyScooter = buy(SCOOTER_PRICE, 'scooter');
export const buyShop = buy(SHOP_PRICE, 'bought');
// Hers from the moment she has paid, and for good once it has opened.
export const ownsShop = (story) => !!story && (story.done.includes('shop') || (story.on?.id === 'shop' && story.on.bought));
// The scooter is a present at the opening, to keep.
export const ownsScooter = (story) => !!story?.done.includes('shop');

// How far along you are, in a few words, for the slip on the street and the memory book.
export function progressWords(on) {
  if (!on) return null;
  if (on.id === 'present') return on.held ? 'Take the present to her, by the café' : 'Find her present in the toy shop on the High Street';
  if (on.id === 'freepost') return on.sent >= LETTERS_TO_POST ? 'Tell the postmaster you have done it!' : `Free letters posted: ${on.sent} of ${LETTERS_TO_POST}`;
  if (on.id === 'grumble') { const left = stillWants(on); return left.length ? `Mr Grumble wants ${left.map((w) => w.noun).join(', ')}. EXACTLY the right kind!` : 'Talk to Mr Grumble'; }
  if (on.id === 'party') {
    const ask = GUESTS.filter((w) => !on.asked.includes(w)).map((w) => CAST[w].name), dishes = on.asked.filter((w) => !on.cooked.includes(w)).map((w) => favouriteOf(on, w).name);
    if (!ask.length && !dishes.length) return 'Everything is ready! Start the party at your front door';
    return [ask.length && `Ask to the party: ${ask.join(', ')}`, dishes.length && `Cook at home: ${dishes.join(', ')}`].filter(Boolean).join('. ');
  }
  if (on.id === 'shop') return on.bought ? 'Open your shop! Talk to your old boss outside it' : 'Save up £1,000 and buy the empty shop on the High Street';
  return on.scooter ? 'Ride the scooter to your old boss, by the station' : `Buy your old scooter at the second-hand shop: £${SCOOTER_PRICE}`;
}

// Progress out of a save, or null to have them ask you again.
const KEPT = {
  present: ({ id, toy, held }) => (toyOf(toy) ? { id, toy, held: toyOf(held)?.id ?? null } : null),
  freepost: ({ id, sent }) => ({ id, sent: Number.isInteger(sent) ? Math.max(0, Math.min(LETTERS_TO_POST, sent)) : 0 }),
  scooter: ({ id, scooter }) => ({ id, scooter: scooter === true }),
  grumble: ({ id, wants, given }) => (Array.isArray(wants) && wants.length === 3 && wants.every(fussyOf) ? { id, wants, given: wants.filter((f) => given?.includes?.(f)) } : null),
  party: ({ id, likes, asked, cooked }) => {
    if (!GUESTS.every((w) => PARTY_FOOD.some((r) => r.id === likes?.[w]))) return null;
    const some = (list) => GUESTS.filter((w) => list?.includes?.(w)), here = [...new Set(['girl', ...some(asked)])];
    return { id, likes, asked: here, cooked: some(cooked).filter((w) => here.includes(w)) };
  },
  shop: ({ id, bought }) => ({ id, bought: bought === true }),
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
