import test from 'node:test';
import assert from 'node:assert/strict';
import {
  interestIn, reservePrice, offerOutcome, profitOn, suggestedAsk, priceStep, sellTo, streetBase,
  wantedItem, wantLine, buyableFrom, secondhandOffer,
  MISSED_PREMIUM, STILL_WANTS_PREMIUM, HAGGLE_TRIES,
} from '../src/engine/trade.js';
import { getShop } from '../data/shops.js';
import { catalogueFor, shelfPrice } from '../src/engine/catalogue.js';

const bathbomb = { id: 'bathbomb|Vanilla||1', paid: 2.4 };
const shampoo = { id: 'shampoo|Coconut|250ml|1', paid: 3.2 };
const person = (over = {}) => ({
  missing: [], wants: [], money: 100, eagerness: 1, patience: HAGGLE_TRIES, ...over,
});

test('someone who missed out wants it most; someone who never wanted it is not interested', () => {
  assert.equal(interestIn(person({ missing: [bathbomb] }), bathbomb), 'missed');
  assert.equal(interestIn(person({ wants: [bathbomb] }), bathbomb), 'wants');
  assert.equal(interestIn(person(), bathbomb), 'none');
});

test('a buyer who missed out pays more than one who is merely still looking', () => {
  const desperate = reservePrice(person({ missing: [bathbomb] }), bathbomb, 2.4);
  const casual = reservePrice(person({ wants: [bathbomb] }), bathbomb, 2.4);
  assert.ok(desperate > casual);
  assert.equal(desperate, Math.round(2.4 * (1 + MISSED_PREMIUM) * 100) / 100);
  assert.equal(casual, Math.round(2.4 * (1 + STILL_WANTS_PREMIUM) * 100) / 100);
});

test('nobody pays more than they have, however badly they want it', () => {
  const skint = person({ missing: [bathbomb], money: 1.5 });
  assert.equal(reservePrice(skint, bathbomb, 2.4), 1.5);
});

test('an offer at or under what they will pay is taken', () => {
  const buyer = person({ missing: [bathbomb] });
  const reserve = reservePrice(buyer, bathbomb, 2.4);
  assert.deepEqual(offerOutcome(buyer, bathbomb, 2.4, reserve), { result: 'sold', paid: reserve });
  assert.equal(offerOutcome(buyer, bathbomb, 2.4, reserve - 0.5).result, 'sold');
});

test('asking too much is refused and costs patience', () => {
  const buyer = person({ missing: [bathbomb] });
  const reserve = reservePrice(buyer, bathbomb, 2.4);
  const out = offerOutcome(buyer, bathbomb, 2.4, reserve + 0.01);
  assert.equal(out.result, 'too much');
  assert.equal(out.patienceLeft, HAGGLE_TRIES - 1);
});

test('offering something nobody wants is refused at any price', () => {
  const buyer = person({ missing: [bathbomb] });
  assert.equal(offerOutcome(buyer, shampoo, 3.2, 0.01).result, 'not interested');
});

test('profit is measured against what the shop charged, not the usual price', () => {
  assert.equal(profitOn({ paid: 2.4 }, 3.6), 1.2);
  assert.equal(profitOn({ paid: 3.84 }, 3.6), -0.24, 'overpaying in the shop can lose money');
});

// Coming down one step per offer, does this buyer say yes before they run out of patience?
function soldWithinTries(buyer, item, base) {
  let asking = suggestedAsk(base);
  const step = priceStep(base);
  for (let i = 0; i < HAGGLE_TRIES; i++) {
    if (offerOutcome(buyer, item, base, asking).result === 'sold') return true;
    asking = Math.round((asking - step) * 100) / 100;
  }
  return false;
}

test('anyone who missed out says yes within three tries, coming down a step at a time', () => {
  // The price used to start so high that buyers walked off before you reached it.
  for (const base of [0.8, 1.5, 2.4, 3.6, 5, 7.2, 9, 13, 24]) {
    for (let e = 0.7; e <= 1.3001; e += 0.05) {
      const buyer = person({ missing: [bathbomb], eagerness: e, money: 999 });
      assert.ok(soldWithinTries(buyer, bathbomb, base),
        `a buyer with eagerness ${e.toFixed(2)} never agreed on a ${base} item`);
    }
  }
});

test('the opening price is more than someone only browsing will ever pay', () => {
  for (const base of [1, 2.4, 9]) {
    const keenest = person({ wants: [bathbomb], eagerness: 1.3, money: 999 });
    assert.ok(suggestedAsk(base) > reservePrice(keenest, bathbomb, base));
  }
});

test('a price step is a small part of the price, never less than 10p', () => {
  assert.equal(priceStep(0.5), 0.1);
  assert.ok(priceStep(9) >= 0.4 && priceStep(9) <= 0.5);
});

test('the street prices against the thing’s normal price, so overpaying can lose money', () => {
  const shop = getShop('superdrug-easy');
  const product = catalogueFor(shop).find((p) => p.familyId === 'bathbomb');
  const normal = shelfPrice(product, shop);
  assert.equal(streetBase({ ...product, paid: normal * 1.6 }), normal);

  // Bought as the last one on the shelf, at the scarce price.
  const overpaid = { ...product, paid: Math.round(normal * 1.6 * 100) / 100 };
  const lukewarm = person({ missing: [overpaid], eagerness: 0.7, money: 999 });
  const best = reservePrice(lukewarm, overpaid, normal);
  assert.equal(sellTo(lukewarm, overpaid, best).result, 'sold');
  assert.ok(profitOn(overpaid, best) < 0, 'selling at their very best price should still lose');
});

test('something bought cheap in the corner shop is worth its normal price on the street', () => {
  const corner = getShop('corner-shop');
  const product = catalogueFor(corner)[0];
  const paidThere = shelfPrice(product, corner);
  assert.ok(paidThere < product.price, 'the corner shop should be cheaper');
  assert.equal(streetBase({ ...product, paid: paidThere }), product.price);
});

test('the second-hand shop buys anything, for something but less than a keen buyer', () => {
  for (const item of catalogueFor(getShop('superdrug-easy'))) {
    const offer = secondhandOffer(item);
    assert.ok(offer > 0, `${item.id} would sell for nothing`);
    const keenest = person({ wants: [item], eagerness: 0.7, money: 999 });
    assert.ok(offer < reservePrice(keenest, item, streetBase(item)),
      'finding someone who wants it must always beat the second-hand shop');
  }
});

test('what a person most wants is what they missed out on, before what they are still after', () => {
  const both = person({ missing: [bathbomb], wants: [shampoo] });
  assert.equal(wantedItem(both).id, bathbomb.id);
  assert.equal(wantedItem(person({ wants: [shampoo] })).id, shampoo.id);
  assert.equal(wantedItem(person()), null);
});

test('a person says what they want, and someone who wants nothing says so', () => {
  const name = (p) => p.id.split('|')[0];
  assert.equal(wantLine(person({ missing: [bathbomb] }), name), 'I really want bathbomb!');
  assert.equal(wantLine(person({ wants: [shampoo] }), name), "I'm looking for shampoo.");
  assert.equal(wantLine(person(), name), 'Just looking, thanks!');
});

test('the selling box knows which of your stock this person would buy', () => {
  const buyer = person({ wants: [shampoo] });
  const stock = [bathbomb, shampoo, bathbomb];
  assert.deepEqual(buyableFrom(buyer, stock), [1]);
  assert.deepEqual(buyableFrom(person(), stock), []);
});
