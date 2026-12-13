// Posting letters for people. Someone on the street hands you a letter with the address
// already on its sticker; at the post office you buy a stamp, stick it on, and copy the
// address for the counter to type in. Pure, so each rule is pinned by a test.

export const STAMP_PRICE = 0.5;
export const MAX_LETTERS = 2;               // people waiting with a letter at once
export const REPUTATION_FOR_LETTER = 5;
export const TRIES = 2;                     // a second wrong address loses the letter (D84)
export const LETTER_SPOTS = [1060, 1960];   // clear of the request spots and the doors
export const REPUTATION_FOR_KEEPING = 10;   // keeping a letter is a bad thing, and costs this
// Below this nobody trusts you with a letter. It sits under every character's starting
// reputation, so only doing more bad things loses people's trust.
export const TRUST_BELOW = -75;

// How far it goes decides what you are paid (D83).
export const DISTANCES = {
  near: { label: 'Nearby: the postie walks it round', pay: () => 2 },
  van: { label: 'Further away: the van drives it', pay: (random) => (random() < 0.5 ? 6 : 7) },
  abroad: { label: 'Another country: it goes on a plane', pay: () => 10 },
};

// Short names, so a ten-year-old can copy an address without a typing marathon.
export const STREETS = ['Rose', 'Mill', 'Oak', 'Park', 'Church', 'Station', 'Bell', 'Apple', 'Fox', 'River'];
export const ROADS = ['Street', 'Lane', 'Road', 'Close', 'Way'];
export const TOWNS = ['Leeds', 'York', 'Bath', 'Hull', 'Derby', 'Ely', 'Wells', 'Ripon'];
const COUNTRIES = ['Spain', 'France', 'Italy', 'Japan', 'Peru', 'Kenya', 'Canada', 'Greece'];
const pick = (list, random) => list[Math.floor(random() * list.length)];

export function makeAddress(distance, random) {
  const first = `${1 + Math.floor(random() * 40)} ${pick(STREETS, random)} ${pick(ROADS, random)}`;
  if (distance === 'van') return `${first}, ${pick(TOWNS, random)}`;
  if (distance === 'abroad') return `${first}, ${pick(COUNTRIES, random)}`;
  return first;
}

export function makeLetter(random, id, x) {
  const roll = random();
  const distance = roll < 0.45 ? 'near' : roll < 0.8 ? 'van' : 'abroad';
  return {
    id, x, distance,
    address: makeAddress(distance, random),
    pay: DISTANCES[distance].pay(random),
    look: Math.floor(random() * 1e6),
    carried: false, stamped: false,
  };
}

// Someone with a letter stands at each free spot. Letters you are carrying keep their place.
export function topUpLetters(letters, random, makeId) {
  const out = [...letters];
  for (const x of LETTER_SPOTS) {
    if (out.filter((l) => !l.carried).length >= MAX_LETTERS) break;
    if (!out.some((l) => !l.carried && l.x === x)) out.push(makeLetter(random, makeId(), x));
  }
  return out;
}

// Capitals, commas and extra spaces do not matter; the words and the number do.
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
export const sameAddress = (typed, address) => plain(typed) === plain(address);

// One go at the counter: sent, try again, or lost on the last try.
export function attempt(letter, typed, triesSoFar) {
  if (sameAddress(typed, letter.address)) return 'sent';
  return triesSoFar + 1 >= TRIES ? 'lost' : 'retry';
}

export const canBuyStamp = (purse, letter) => letter.stamped || purse >= STAMP_PRICE;

// What sending pays: the money, and reputation (capped like everywhere else).
export function sent({ purse, reputation, letters }, letterId) {
  const letter = letters.find((l) => l.id === letterId);
  return {
    purse: Math.round((purse + letter.pay) * 100) / 100,
    reputation: Math.min(100, reputation + REPUTATION_FOR_LETTER),
    letters: letters.filter((l) => l.id !== letterId),
  };
}

export const trustsYou = (reputation) => reputation >= TRUST_BELOW;

// What can be inside a letter you open instead of posting. Sometimes nothing worth having.
export const LETTER_INSIDES = [
  { text: 'A birthday card with £5 inside', money: 5 },
  { text: 'A gift voucher worth £4', money: 4 },
  { text: 'A thank-you card and £2', money: 2 },
  { text: 'Just a boring bill. Nothing for you!', money: 0 },
  { text: 'A drawing of a cat. Nothing for you!', money: 0 },
];

// Keeping a letter instead of posting it: what is inside is yours, the letter is gone, and
// reputation drops (never below -100). Paid for a stamp already? That money is gone too.
export function keepLetter({ purse, reputation, letters }, letterId, random) {
  const inside = LETTER_INSIDES[Math.floor(random() * LETTER_INSIDES.length)];
  return {
    inside,
    purse: Math.round((purse + inside.money) * 100) / 100,
    reputation: Math.max(-100, reputation - REPUTATION_FOR_KEEPING),
    letters: letters.filter((l) => l.id !== letterId),
  };
}

// Sorting at the post office (D100): every letter goes in one of four sacks, and the guide on
// the wall says which places go where. Every town in TOWNS is in exactly one sack.
export const SORT_SACKS = [
  { id: 'local', name: 'Round here', places: [] },
  { id: 'yorkshire', name: 'Yorkshire', places: ['Leeds', 'York', 'Hull', 'Ripon'] },
  { id: 'england', name: 'Rest of England', places: ['Bath', 'Derby', 'Ely', 'Wells'] },
  { id: 'abroad', name: 'Abroad', places: COUNTRIES },
];

// Which sack an address belongs in: no town means round here, otherwise the place after the
// last comma decides.
export function sackFor(address) {
  const parts = address.split(',');
  if (parts.length < 2) return 'local';
  const place = parts.at(-1).trim();
  return SORT_SACKS.find((s) => s.places.includes(place))?.id ?? null;
}

// A letter in the sorting pile. Each sack is equally likely, so all four get used.
export function makeSortLetter(random) {
  const sack = SORT_SACKS[Math.floor(random() * SORT_SACKS.length)];
  const street = makeAddress('near', random);
  return { address: sack.places.length ? `${street}, ${pick(sack.places, random)}` : street, sack: sack.id };
}
