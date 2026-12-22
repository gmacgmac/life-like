import test from 'node:test';
import assert from 'node:assert/strict';
import { FURNITURE, ROOMS, furnitureOf } from '../data/furniture.js';
import { noDecor, statusOf, buyFurniture, deliver, keepInRoom, startSpot, putOut, putAway, thingsOut, funNear,
  cosyPoints, cosyStars, restFactor, toNextStar, decorFrom, POINTS_PER_STAR } from '../src/engine/decor.js';
import { tireMinutes, HOMES, HOME_IDS, FOR_SALE, roomWidth } from '../src/engine/homes.js';
import { HOME_SPOTS, spotAt } from '../src/engine/home.js';

const have = (...ids) => deliver({ owned: [], coming: ids }).decor;
const allOut = (ids) => ids.reduce((d, id) => putOut(d, id, 480, 470), have(...ids));

test('the shop sells twelve things from £5 to £80, four comfy, four fun and four pretty', () => {
  assert.equal(FURNITURE.length, 12);
  const prices = FURNITURE.map((f) => f.price);
  assert.deepEqual([Math.min(...prices), Math.max(...prices)], [5, 80]);
  for (const room of ROOMS) assert.equal(FURNITURE.filter((f) => f.room === room.id).length, 4, room.name);
  assert.equal(new Set(FURNITURE.map((f) => f.id)).size, 12);
});

test('buying takes the price and the van brings it next morning, into the box', () => {
  const out = buyFurniture(20, noDecor(), 'beanbag');
  assert.equal(out.ok, true);
  assert.equal(out.purse, 5);
  assert.equal(statusOf(out.decor, 'beanbag'), 'coming');
  const morning = deliver(out.decor);
  assert.deepEqual(morning.arrived, ['beanbag']);
  assert.equal(statusOf(morning.decor, 'beanbag'), 'box');
  assert.deepEqual(deliver(morning.decor).arrived, [], 'it only comes once');
});

test('you cannot buy what you have, what is on its way, or what you cannot afford', () => {
  assert.equal(buyFurniture(100, have('tv'), 'tv').why, 'yours');
  assert.equal(buyFurniture(100, { owned: [], coming: ['tv'] }, 'tv').why, 'yours');
  assert.deepEqual(buyFurniture(12.5, noDecor(), 'beanbag'), { ok: false, why: 'short', short: 2.5 });
  assert.equal(buyFurniture(100, noDecor(), 'spaceship').ok, false);
});

test('a wall thing stays on the wall and a floor thing on the floor, wherever you push them', () => {
  for (const home of HOME_IDS) for (const item of FURNITURE.filter((f) => f.place !== 'bed')) {
    for (const [x, y] of [[-900, -900], [5000, 5000], [480, 300], [0, 400], [900, 0]]) {
      const at = keepInRoom(item, x, y, home);
      assert.ok(at.x - item.w / 2 >= 0 && at.x + item.w / 2 <= roomWidth(home), `${item.id} is in the room`);
      if (item.place === 'wall') {
        assert.ok(at.y - item.h / 2 >= 0 && at.y + item.h / 2 < 330, `${item.id} is on the wall`);
        assert.ok(at.x - item.w / 2 >= 266 || at.y - item.h / 2 >= 119, `${item.id} is not under the card in the corner`);
      } else assert.ok(at.y >= 440 && at.y <= 505, `${item.id} is on the floor`);
    }
    assert.deepEqual(keepInRoom(item, startSpot(item, 100).x, startSpot(item, 100).y), startSpot(item, 100));
  }
});

test('things can be put out, moved and put away, and nearer ones are drawn last, over the rug', () => {
  let d = putOut(have('beanbag', 'rug', 'tv'), 'beanbag', 300, 490);
  d = putOut(putOut(d, 'rug', 300, 495), 'tv', 500, 450);
  assert.deepEqual(thingsOut(d).map((o) => o.id), ['rug', 'tv', 'beanbag']);
  d = putOut(d, 'beanbag', 700, 445);
  assert.deepEqual([d.owned[0].x, d.owned[0].y], [700, 445]);
  d = putAway(d, 'beanbag');
  assert.equal(statusOf(d, 'beanbag'), 'box');
  assert.equal(thingsOut(d).length, 2);
});

test('you can turn on the TV when you stand by it, not from across the room or out of the box', () => {
  const d = putOut(have('tv', 'music', 'beanbag'), 'tv', 500, 450);
  assert.equal(funNear(d, 520).id, 'tv');
  assert.equal(funNear(d, 800), null);
  assert.equal(funNear(have('tv'), 0), null);
  assert.equal(funNear(putOut(have('beanbag'), 'beanbag', 500, 450), 500), null, 'a beanbag does nothing');
});

test('only things you put out earn cosy stars, up to three in the caravan and five in a mobile home', () => {
  const all = FURNITURE.map((f) => f.id);
  assert.equal(cosyStars('caravan', have(...all)), 0, 'in the box they earn nothing');
  assert.equal(cosyStars('caravan', allOut(all)), 3);
  assert.equal(cosyStars('mobile-sea', allOut(all)), 5);
  assert.equal(cosyPoints(allOut(['tv'])), furnitureOf('tv').cosy);
  assert.equal(cosyStars('caravan', allOut(['tv'])), 1);
  assert.equal(toNextStar('caravan', noDecor()), POINTS_PER_STAR);
  assert.equal(toNextStar('caravan', allOut(['poster', 'picture'])), 1);
  assert.equal(toNextStar('caravan', allOut(all)), null);
  for (const [id, home] of Object.entries(HOMES)) assert.equal(home.stars, id === 'caravan' ? 3 : 5);
});

test('each cosy star makes you tire a little more slowly', () => {
  assert.equal(restFactor(0), 1);
  assert.ok(restFactor(3) < restFactor(2));
  assert.ok(tireMinutes('caravan', 600, restFactor(3)) < tireMinutes('caravan', 600));
  assert.ok(restFactor(5) >= 0.7, 'a cosy home helps, but you still need to sleep');
});

test('past the door the room is empty, with space for everything you can stand on the floor', () => {
  const lastSpot = Math.max(...HOME_SPOTS.map((s) => s.x)) + 70;
  const floor = FURNITURE.filter((f) => f.place === 'floor').reduce((n, f) => n + f.w, 0);
  for (const home of HOME_IDS) {
    assert.ok(roomWidth(home) - lastSpot >= floor, `${home} fits it all side by side`);
    assert.equal(spotAt(roomWidth(home) - 300, true), null, 'nothing built in at the far end');
  }
  assert.ok(FOR_SALE.every((home) => roomWidth(home) > roomWidth('caravan')), 'a home you save up for is bigger');
});

test('a save keeps your things; strange, doubled or misplaced ones are put right', () => {
  const d = putOut(have('tv', 'poster'), 'poster', 500, 200);
  assert.deepEqual(decorFrom(JSON.parse(JSON.stringify(d))), d);
  assert.deepEqual(decorFrom(undefined), noDecor());
  const bad = decorFrom({ owned: [null, { id: 'dragon', out: true }, { id: 'tv', out: true, x: null, y: 3 }, { id: 'tv' }, { id: 'lamp', out: true, x: 9999, y: 9999 }], coming: ['tv', 'rug', 'rug', 7] });
  assert.deepEqual(bad.owned.map((o) => [o.id, o.out]), [['tv', false], ['lamp', true]]);
  assert.ok(bad.owned[1].x < roomWidth('caravan'));
  // At the far end of a mobile home, and still there after a refresh.
  const far = putOut(have('tv'), 'tv', 2700, 450, 'mobile-sea');
  assert.equal(far.owned[0].x, 2700);
  assert.deepEqual(decorFrom(far, 'mobile-sea'), far);
  assert.deepEqual(bad.coming, ['rug']);
});
