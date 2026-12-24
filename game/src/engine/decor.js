// Decorating your home (D146): buying things for it, the van that brings them next morning,
// putting them anywhere you like, and the cosy stars they earn. Pure, so each rule the designer
// set is pinned by a test.
//
// `decor` is { owned: [{ id, out, x, y }], coming: [id] }. A thing that is not `out` is in the box
// under the bed. x and y are the foot of a floor thing and the middle of a wall thing.

import { furnitureOf } from '../../data/furniture.js';
import { postcardOf } from '../../data/postcards.js';
import { treasureOf } from '../../data/surprises.js';
import { homeOf, roomWidth } from './homes.js';

// Anything that can stand or hang in your home: from the shop, a postcard (D150) or a treasure from
// a surprise box (D155).
export const thingOf = (id) => furnitureOf(id) ?? postcardOf(id) ?? treasureOf(id);

export const noDecor = () => ({ owned: [], coming: [] });

const mine = (decor, id) => decor.owned.find((o) => o.id === id);
export const statusOf = (decor, id) => {
  const o = mine(decor, id);
  return o ? (o.out ? 'out' : 'box') : decor.coming.includes(id) ? 'coming' : 'none';
};

// The same price in the shop and on the phone, and the van brings it either way.
export function buyFurniture(purse, decor, id) {
  const item = furnitureOf(id);
  if (!item) return { ok: false, why: 'none' };
  if (statusOf(decor, id) !== 'none') return { ok: false, why: 'yours' };
  if (purse < item.price) return { ok: false, why: 'short', short: Math.round((item.price - purse) * 100) / 100 };
  return { ok: true, purse: Math.round((purse - item.price) * 100) / 100, decor: { ...decor, coming: [...decor.coming, id] } };
}

// Each new morning the van puts everything you ordered in the box.
export function deliver(decor) {
  return { arrived: decor.coming, decor: { owned: [...decor.owned, ...decor.coming.map((id) => ({ id, out: false, x: 0, y: 0 }))], coming: [] } };
}

// Where a thing can go: a wall thing anywhere on the wall, a floor thing anywhere on the floor,
// further back or nearer, from one end of the room to the other. The card covers the very start of
// the wall, where the screen can go no further left, so that corner is kept clear.
const ROOM = { side: 24, ceiling: 44, skirting: 326, back: 444, front: 500 };
const CARD = { right: 274, bottom: 124 };
const between = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export function keepInRoom(item, x, y, home = 'caravan') {
  const px = between(x, ROOM.side + item.w / 2, roomWidth(home) - ROOM.side - item.w / 2);
  if (item.place !== 'wall') return { x: px, y: between(y, ROOM.back, ROOM.front) };
  const top = px - item.w / 2 < CARD.right ? CARD.bottom : ROOM.ceiling;
  return { x: px, y: between(y, top + item.h / 2, ROOM.skirting - item.h / 2) };
}
// Where a thing starts from the first time you take it out of the box: beside you.
export const startSpot = (item, x, home) => keepInRoom(item, x, item.place === 'wall' ? 200 : 470, home);

const change = (decor, id, to) => ({ ...decor, owned: decor.owned.map((o) => (o.id === id ? { ...o, ...to } : o)) });
export const putOut = (decor, id, x, y, home) => change(decor, id, { out: true, ...keepInRoom(thingOf(id), x, y, home) });
export const putAway = (decor, id) => change(decor, id, { out: false });

// What is out, furthest away first, so nearer things are drawn in front. A rug is under it all.
export const thingsOut = (decor) => decor.owned.filter((o) => o.out)
  .map((o) => ({ ...o, item: thingOf(o.id) }))
  .sort((a, b) => (b.id === 'rug') - (a.id === 'rug') || a.y - b.y);

// Something close by that Enter can turn on.
export const funNear = (decor, x) => thingsOut(decor).filter((o) => o.item.does && Math.abs(o.x - x) < o.item.w / 2 + 30)
  .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;

// Cosy stars: three cosy points (shown as moons) each, up to as many as the home can hold. Each one means you
// slept better, so you tire a little more slowly all day.
export const POINTS_PER_STAR = 3;
export const REST_PER_STAR = 0.05;
export const cosyPoints = (decor) => thingsOut(decor).reduce((n, o) => n + o.item.cosy, 0);
export const cosyStars = (home, decor) => Math.min(homeOf(home).stars, Math.floor(cosyPoints(decor) / POINTS_PER_STAR));
export const restFactor = (stars) => 1 - stars * REST_PER_STAR;
// Points still to go for the next star, or null when the home has all it can hold.
export const toNextStar = (home, decor) => (cosyStars(home, decor) >= homeOf(home).stars ? null
  : POINTS_PER_STAR - (cosyPoints(decor) % POINTS_PER_STAR));

// From a save: a thing there is no such thing as, or a second one, is dropped, and one that is
// nowhere sensible goes back in the box.
export function decorFrom(saved, home) {
  const known = (id, i, all) => !!thingOf(id) && all.indexOf(id) === i;
  const list = (Array.isArray(saved?.owned) ? saved.owned : []).filter(Boolean);
  const ids = list.map((o) => o.id);
  const owned = list.filter((o, i) => known(o.id, i, ids)).map(({ id, out, x, y }) => (out === true && Number.isFinite(x) && Number.isFinite(y)
    ? { id, out: true, ...keepInRoom(thingOf(id), x, y, home) } : { id, out: false, x: 0, y: 0 }));
  const coming = (Array.isArray(saved?.coming) ? saved.coming : []).filter((id, i, all) => known(id, i, all) && !owned.some((o) => o.id === id));
  return { owned, coming };
}
