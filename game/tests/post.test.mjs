import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/engine/list.js';
import {
  makeLetter, makeSortLetter, sackFor, SORT_SACKS, TOWNS, topUpLetters, sameAddress, attempt, canBuyStamp, sent, keepLetter, trustsYou,
  MAX_LETTERS, REPUTATION_FOR_LETTER, REPUTATION_FOR_KEEPING, STAMP_PRICE, TRUST_BELOW, LETTER_INSIDES,
} from '../src/engine/post.js';
import { CHARACTERS } from '../data/characters.js';

let n = 0;
const makeId = () => `l${++n}`;

test('a letter pays £2 nearby, £6 or £7 by van, £10 to another country', () => {
  const seen = { near: new Set(), van: new Set(), abroad: new Set() };
  for (let seed = 1; seed <= 300; seed++) {
    const l = makeLetter(rng(seed), 'x', 0);
    seen[l.distance].add(l.pay);
  }
  assert.deepEqual([...seen.near], [2]);
  assert.deepEqual([...seen.van].sort(), [6, 7]);
  assert.deepEqual([...seen.abroad], [10]);
});

test('every letter already has an address, and far ones name a town or country', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const l = makeLetter(rng(seed), 'x', 0);
    assert.match(l.address, /^\d+ \w+ \w+/);
    assert.equal(l.address.includes(','), l.distance !== 'near', l.address);
  }
});

test('copying the address ignores capitals, commas and extra spaces, but not the words', () => {
  assert.ok(sameAddress('7 mill lane  leeds', '7 Mill Lane, Leeds'));
  assert.ok(!sameAddress('7 Mill Lane', '7 Mill Lane, Leeds'));
  assert.ok(!sameAddress('8 Mill Lane, Leeds', '7 Mill Lane, Leeds'));
});

test('a wrong address gets one more try, and the second wrong one loses the letter', () => {
  const letter = { address: '3 Oak Road' };
  assert.equal(attempt(letter, '3 oak road', 0), 'sent');
  assert.equal(attempt(letter, '3 oak rod', 0), 'retry');
  assert.equal(attempt(letter, '3 oak rod', 1), 'lost');
});

test('a stamp needs 50p, unless the letter already has one', () => {
  assert.equal(canBuyStamp(STAMP_PRICE - 0.01, { stamped: false }), false);
  assert.equal(canBuyStamp(STAMP_PRICE, { stamped: false }), true);
  assert.equal(canBuyStamp(0, { stamped: true }), true);
});

test('sending pays and raises reputation; the letter is gone', () => {
  const letters = [{ id: 'a', pay: 6 }, { id: 'b', pay: 2 }];
  const out = sent({ purse: 1.5, reputation: -40, letters }, 'a');
  assert.equal(out.purse, 7.5);
  assert.equal(out.reputation, -40 + REPUTATION_FOR_LETTER);
  assert.deepEqual(out.letters.map((l) => l.id), ['b']);
  assert.equal(sent({ purse: 0, reputation: 98, letters }, 'b').reputation, 100);
});

test('there are never more people waiting with letters than the limit, and carried ones stay', () => {
  let letters = topUpLetters([], rng(1), makeId);
  assert.equal(letters.length, MAX_LETTERS);
  assert.equal(new Set(letters.map((l) => l.x)).size, MAX_LETTERS);
  letters[0] = { ...letters[0], carried: true };
  letters = topUpLetters(letters, rng(2), makeId);
  assert.equal(letters.filter((l) => !l.carried).length, MAX_LETTERS);
  assert.equal(letters.filter((l) => l.carried).length, 1);
});

test('keeping a letter: the letter goes, what is inside is yours, reputation drops', () => {
  const letters = [makeLetter(rng(1), 'a', 0), makeLetter(rng(2), 'b', 0)];
  for (let seed = 1; seed <= 30; seed++) {
    const out = keepLetter({ purse: 10, reputation: -40, letters }, 'a', rng(seed));
    assert.ok(LETTER_INSIDES.includes(out.inside));
    assert.equal(out.purse, 10 + out.inside.money);
    assert.equal(out.reputation, -40 - REPUTATION_FOR_KEEPING);
    assert.deepEqual(out.letters.map((l) => l.id), ['b']);
  }
  assert.equal(keepLetter({ purse: 0, reputation: -95, letters }, 'a', rng(1)).reputation, -100);
});

test('people trust you with letters at every starting reputation, but not below -75', () => {
  for (const c of CHARACTERS) assert.ok(trustsYou(c.reputation), c.id);
  assert.equal(trustsYou(TRUST_BELOW), true);
  assert.equal(trustsYou(TRUST_BELOW - 1), false);
});

test('only Rae has the habit of keeping letters', () => {
  assert.deepEqual(CHARACTERS.filter((c) => c.habit === 'keepLetters').map((c) => c.id), ['rae']);
});

test('every town is in exactly one sack, and every country goes abroad', () => {
  for (const town of TOWNS) {
    assert.equal(SORT_SACKS.filter((s) => s.places.includes(town)).length, 1, town);
  }
  assert.equal(sackFor('12 Oak Lane'), 'local');
  assert.equal(sackFor('3 Mill Road, Leeds'), 'yorkshire');
  assert.equal(sackFor('3 Mill Road, Bath'), 'england');
  assert.equal(sackFor('3 Mill Road, Japan'), 'abroad');
});

test('a letter to sort always says where it goes, and all four sacks get letters', () => {
  const random = rng(5);
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const l = makeSortLetter(random);
    assert.equal(sackFor(l.address), l.sack, l.address);
    seen.add(l.sack);
  }
  assert.deepEqual([...seen].sort(), ['abroad', 'england', 'local', 'yorkshire']);
});

test('letters people hand you on the street also fit a sack', () => {
  const random = rng(8);
  for (let i = 0; i < 100; i++) assert.ok(sackFor(makeLetter(random, `x${i}`, 0).address), 'no sack');
});
