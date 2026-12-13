// Each character's own bad habit, from their story (D106). B does it wherever it applies.
// Every habit costs reputation; the risky ones can be caught, which costs more. Rae's habit
// (keeping letters) lives in post.js with the letters it spoils. Pure, so each rule is
// pinned by a test.

import { loseReputation, CAUGHT_CHANCE } from './reputation.js';
import { frontAt } from './street.js';

export const REPUTATION_FOR_HABIT = 10;
export const REPUTATION_FOR_CAUGHT = 5;   // on top, for being caught at it
export const TAB_LIMIT = 10;              // the most Baz can put on his tab at once
export const TAB_SHOP = 'corner-shop';
export const FLOAT = 10;                  // what Yemi slips out of the till
export const BOX_PAY = 15;                // what Tev is paid for a box, no questions
export const VITAMIN_PRICE = 4;           // Marla's "magic vitamins"

// What each habit is, in the words the game shows.
export const HABITS = {
  keepLetters: 'keep a letter instead of posting it',
  fakes: 'sell a fake',
  skipFares: 'ride without paying',
  tab: 'put it on your tab',
  tillFloat: 'take money from the till',
  tagFronts: 'tag the shop front',
  sugarPills: 'sell "magic vitamins"',
  noQuestions: 'drop off a secret box',
  grabOffers: 'grab every one on offer',
  swapLabels: 'swap the price label',
};

const RISKY = new Set(['tillFloat', 'swapLabels']);

// Doing it: reputation drops, and a risky habit is caught one time in three.
export function doHabit(habit, reputation, random) {
  const caught = RISKY.has(habit) && random() < CAUGHT_CHANCE;
  return {
    caught,
    reputation: loseReputation(reputation, REPUTATION_FOR_HABIT + (caught ? REPUTATION_FOR_CAUGHT : 0)),
  };
}

// Oz: a swapped label rings up at a fifth of the price, to the nearest 5p.
export const swappedPrice = (price) => Math.max(0.05, Math.round(price / 5 * 20) / 20);

// Baz: only at the corner shop, where the notebook is, and only a small shop at a time.
export const canPutOnTab = (shopId, total) => shopId === TAB_SHOP && total > 0 && total <= TAB_LIMIT;

// Prim: only something on offer, and only when there is more than one left to grab.
export const canGrabAll = (slot, isOffer) => !!slot && isOffer && slot.count >= 2;

// Dom: a fake of what they want, at its normal price. Marla: vitamins for anyone, once each.
export const fakeFor = (person, wanted) =>
  person && !person.request && !person.letter && !person.fooled && wanted ? wanted.price : 0;
export const canSellVitamins = (person) => !!person && !person.request && !person.letter && !person.fooled;

// Kit: one tag per shop front, kept by the shop's name because the street is rebuilt.
export function canTagFront(street, tags, x) {
  const front = frontAt(street, x);
  return !!front && front.kind !== 'park' && !tags.some((t) => t.front === front.name);
}

export function tagFront(street, tags, x, word, colour) {
  return [...tags, { front: frontAt(street, x).name, word, colour }];
}

// What you owe the shops (`g.tab`): Baz's notebook behind the corner shop till, or the
// difference Oz's swapped labels saved him. It keeps what is owed and the reputation paying
// all of it back wins. A new debt is worth exactly the reputation it cost, so paying it back
// cannot farm reputation; the old debt from a story is worth a pound of reputation a pound.
export const newTab = (owed = 0) => ({ owed, reputation: owed });

export const addToTab = (tab, total, reputation = REPUTATION_FOR_HABIT) => ({
  owed: Math.round(((tab?.owed ?? 0) + total) * 100) / 100,
  reputation: (tab?.reputation ?? 0) + reputation,
});

// What each debt is called, and what paying the last of it back says.
export const DEBTS = {
  tab: { name: 'your tab', done: 'The notebook is clear!' },
  swapLabels: { name: 'the difference', done: 'Every penny of the difference is paid back!' },
  tillFloat: { name: 'the till money', done: 'Every penny of the till money is paid back!' },
  skipFares: { name: 'your bills', done: 'Every bill is paid!' },
  sugarPills: { name: 'the vitamin money', done: 'Everyone has their vitamin money back!' },
};

// Baz pays back where the notebook is; anyone else who owes, at any shop.
export const payBackHere = (habit, shopId) => habit !== 'tab' || shopId === TAB_SHOP;

// What a paid receipt adds to Oz's debt: the real price of each swapped-label thing, less what
// he paid for it.
export const differenceOwed = (scanned) => Math.round(scanned
  .reduce((n, { product, price }) => n + (product.full ? product.full - price : 0), 0) * 100) / 100;

// Paying back as much as you can afford: the reputation comes back in proportion.
export function payTab(tab, purse) {
  const paid = Math.round(Math.min(Math.max(0, purse), tab?.owed ?? 0) * 100) / 100;
  if (paid <= 0) return { paid: 0, gained: 0, tab };
  const gained = Math.round(tab.reputation * paid / tab.owed);
  const owed = Math.round((tab.owed - paid) * 100) / 100;
  return { paid, gained, tab: owed > 0 ? { owed, reputation: tab.reputation - gained } : null };
}
