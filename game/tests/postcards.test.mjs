import test from 'node:test';
import assert from 'node:assert/strict';
import { POSTCARDS, COUNTRIES, POSTCARD_PRICE } from '../data/postcards.js';
import { FURNITURE } from '../data/furniture.js';
import { cardOnSale, collectCard, collection, countCards, isGold, cardTotal, hasGoldenTicket } from '../src/engine/postcards.js';
import { noDecor, statusOf, putOut, putAway, cosyPoints, decorFrom, keepInRoom, thingOf } from '../src/engine/decor.js';
import { SEASONS, SEASON_DAYS, seasonOn, mildSeason } from '../src/engine/seasons.js';
import { roomWidth } from '../src/engine/homes.js';
import { flightFare, ABROAD } from '../src/engine/travel.js';

const have = (...ids) => ids.reduce((d, id) => collectCard(d, id).decor, noDecor());
const cardsOf = (country) => POSTCARDS.filter((c) => c.country === country).map((c) => c.id);
const italy = cardsOf('italy'), spain = cardsOf('spain'), france = cardsOf('france');

test('every country has one card for each season, for €1, and no card shares a name with a thing from the shop', () => {
  assert.equal(POSTCARD_PRICE, 1);
  for (const country of Object.keys(COUNTRIES)) assert.deepEqual(POSTCARDS.filter((c) => c.country === country).map((c) => c.season).sort(), [...SEASONS].sort());
  assert.equal(new Set([...POSTCARDS, ...FURNITURE].map((c) => c.id)).size, POSTCARDS.length + FURNITURE.length);
});

test('the stand sells only the card for the season it is, so a full set takes the whole year', () => {
  for (const season of SEASONS) assert.equal(cardOnSale('italy', season).season, season);
  const year = Array.from({ length: SEASONS.length * SEASON_DAYS }, (_, i) => cardOnSale('italy', seasonOn(i + 1)).id);
  assert.deepEqual([...new Set(year)], italy);
  assert.equal(cardOnSale('italy', seasonOn(17)).id, year[0], 'a card you missed comes round again');
});

test('a card you buy is waiting in the box at home, and you only need one of each', () => {
  const out = collectCard(noDecor(), italy[0]);
  assert.equal(out.ok, true);
  assert.equal(statusOf(out.decor, italy[0]), 'box');
  assert.equal(collectCard(out.decor, italy[0]).why, 'yours');
  assert.equal(collectCard(noDecor(), 'card-moon-winter').ok, false);
});

test('a card hangs anywhere on the wall and makes home a bit cosier', () => {
  const up = putOut(have(italy[1]), italy[1], 1500, 180, 'caravan');
  assert.equal(statusOf(up, italy[1]), 'out');
  assert.ok(cosyPoints(up) > cosyPoints(putAway(up, italy[1])));
  for (const [x, y] of [[-900, -900], [9999, 9999]]) {
    const card = thingOf(italy[1]), at = keepInRoom(card, x, y, 'caravan');
    assert.ok(at.x - card.w / 2 >= 0 && at.x + card.w / 2 <= roomWidth('caravan') && at.y - card.h / 2 >= 0 && at.y + card.h / 2 < 330);
  }
});

test('the frames turn gold when you have all four, wherever they are, and not before', () => {
  const three = have(...italy.slice(0, 3)), four = collectCard(three, italy[3]).decor;
  assert.equal(countCards(three, 'italy'), 3);
  assert.equal(isGold(three, italy[0]), false);
  assert.deepEqual(collection(three, 'italy').map((c) => c.status), ['box', 'box', 'box', 'none']);
  for (const id of italy) assert.equal(isGold(putOut(four, italy[0], 700, 200, 'caravan'), id), true);
  assert.equal(isGold(four, 'poster'), false, 'only postcards have a gold frame');
});

test('each country is a set of its own: four from Italy are gold while Spain still has some to find', () => {
  const d = have(...italy, spain[0]);
  assert.equal(isGold(d, italy[0]), true);
  assert.equal(isGold(d, spain[0]), false);
  assert.deepEqual([countCards(d, 'italy'), countCards(d, 'spain')], [4, 1]);
  const both = have(...italy, ...spain);
  for (const id of [...italy, ...spain]) assert.equal(isGold(both, id), true);
});

test('each stand sells its own country in every season', () => {
  for (const season of SEASONS) assert.deepEqual(Object.keys(COUNTRIES).map((c) => cardOnSale(c, season).id), Object.keys(COUNTRIES).map((c) => `card-${c}-${season}`));
});

test('a refresh keeps your cards where you hung them', () => {
  const d = putOut(have(...italy), italy[2], 800, 150, 'mobile-italy');
  assert.deepEqual(decorFrom(JSON.parse(JSON.stringify(d)), 'mobile-italy'), d);
});

test('all twelve postcards win the golden ticket, in any order, and one short does not', () => {
  const all = [...france, ...italy, ...spain];
  assert.equal(all.length, 12);
  for (const last of all) {
    const eleven = have(...all.filter((id) => id !== last));
    assert.deepEqual([hasGoldenTicket(eleven), cardTotal(eleven).have], [false, 11]);
    assert.equal(hasGoldenTicket(collectCard(eleven, last).decor), true);
  }
  assert.equal(hasGoldenTicket(noDecor()), false);
});

test('the golden ticket is still yours after a refresh, and with your cards hung up or put away', () => {
  const d = putOut(have(...italy, ...spain, ...france), france[0], 700, 150, 'caravan');
  assert.equal(hasGoldenTicket(decorFrom(JSON.parse(JSON.stringify(d)), 'caravan')), true);
  assert.equal(hasGoldenTicket(putAway(d, france[0])), true);
});

test('with the golden ticket every flight is free, there and back; without it they cost what they did', () => {
  for (const from of ['airport', ...ABROAD]) for (const ticket of [true, false]) assert.equal(flightFare(from, ticket, true), 0);
  assert.equal(flightFare('airport', false, false), 30);
});

test('abroad the winter is mild and every other season is itself', () => {
  assert.deepEqual(SEASONS.map(mildSeason), ['mild', 'spring', 'summer', 'autumn']);
});
