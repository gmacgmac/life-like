// Saving a run so a refresh puts you back where you were: in the shop or on the street,
// with the same money, stock, list and trolley.
//
// The shop is not stored object by object. It is rebuilt from the seed it was made from,
// then what has changed since (stock levels, the shoppers, the trolley) is laid over it.
// Someone half way through reaching for a shelf will not resume mid-reach; everything that
// matters to the game does.

import { NEW_CAR } from './driving.js';
import { PLACE_IDS, PLACE_OF_STOP, ABROAD, RIVER } from './travel.js';
import { WAKE, MIDNIGHT, FULL_ENERGY } from './daytime.js';
import { listForShop } from './lists.js';
import { HOTELS, roomOf } from './hotels.js';
import { HOMES, homeOf } from './homes.js';
import { abroadJob } from './workabroad.js';
import { decorFrom, noDecor } from './decor.js';
import { bookFrom } from './spotting.js';
import { newStory, storyFrom } from './story.js';
import { bookFrom as recipesFrom, newBook } from './recipebook.js';
import { clothesFrom, newClothes } from './clothes.js';
import { isStamp, MAX_STAMPS } from './stamps.js';

export const SAVE_KEY = 'life.save.v1';
const VERSION = 1;

// Missing entries are skipped rather than trusted: one bad item must not stop a save.
const ids = (list) => (list ?? []).filter(Boolean).map((p) => p.id);
// A cut birthday cake keeps how many slices are left (D115).
const carried = (list) => (list ?? []).filter(Boolean).map((p) => ({ id: p.id, paid: p.paid, slices: p.slices }));
const PLACE = { shop: 'shop', info: 'shop', putback: 'shop', scan: 'shop', receipt: 'shop',
  street: 'street', bus: 'street', walk: 'street', trade: 'street', secondhand: 'street', office: 'street', work: 'street', post: 'street',
  park: 'park', home: 'park', boat: 'seaside', estate: 'street', stampsell: 'street', homeshop: 'street', toyshop: 'street', moneyshop: 'airport', ...Object.fromEntries(PLACE_IDS.map((id) => [id, id])) };

const hotelDoorX = (g) => g.hotel.outside.x ?? g.street?.fronts.find((f) => f.kind === 'hotel')?.doorX ?? 400;

// A gauge from 0 (empty, worn) to 1 (full, new); anything else reads as full.
const unit = (n) => (Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1);

export function snapshot(g) {
  if (!g.character || !g.world) return null;
  // A shift or an interview is not saved part-way: a refresh puts you back on the street.
  // Over the phone or in a taxi, you are saved where you were, or where the taxi was going.
  // On the bus or the train, you are saved where it was going: a street, or the seaside.
  // In a hotel (D130), you are saved just outside its door, still holding your room.
  // On the river boat (D132), you are saved back at the dock you left, with the fare back.
  // In a mobile home (D133), you are saved outside its door, like the caravan.
  // In the Big Home Shop (D146), you are saved outside its door too.
  // Trying clothes on (D158), you are saved in the shop, or at home by your wardrobe.
  const inHotel = ['lobby', 'lift', 'room', 'pool'].includes(g.state) && g.hotel;
  // A shift or an interview abroad (D136) is saved outside the place you came from.
  // In your car (D141), you are saved where you set off from: the drive starts again.
  const at = inHotel ? g.hotel.outside.state : { confirm: g.confirm?.back, phone: g.phone?.back, taxi: g.taxi?.to, drive: g.drive?.back,
    work: g.work?.back, office: g.office?.back,
    dock: g.dock?.back, river: g.river?.back, cardstand: g.cardStand?.back, foxwon: g.foxWon?.back, clothes: g.fitting?.back, scene: g.scene?.back,
    bus: PLACE_OF_STOP[g.bus?.to] ?? 'bus' }[g.state] ?? g.state;
  const outsideHome = at === 'home' ? homeOf(g.home).place ?? null : null;
  const place = g.state === 'select' ? null : outsideHome ?? PLACE[at] ?? 'street';
  if (!place) return null;
  return {
    v: VERSION,
    characterId: g.character.id,
    shopId: g.shopId,
    streetFrom: g.streetFrom ?? g.shopId,
    reputation: g.reputation,
    day: g.day ?? 1,
    hunger: g.hunger ?? 100,
    time: g.time,
    energy: g.energy,
    // Flying home is free on the return ticket (D126), so it must survive a refresh abroad.
    // On the plane out, you land holding it.
    planeTicket: g.state === 'bus' && ABROAD.includes(g.bus?.to) ? true : !!g.planeTicket,
    store: carried(g.store),
    tab: g.tab ? { owed: g.tab.owed, reputation: g.tab.reputation } : null,
    graffiti: (g.graffiti ?? []).map(({ after, at, front, word, colour }) => ({ after, at, front, word, colour })),
    job: g.job ? { id: g.job.id, shopId: g.job.shopId, mistakes: g.job.mistakes, shifts: g.job.shifts,
      rank: g.job.rank ?? 0, good: g.job.good ?? 0, lazyRun: g.job.lazyRun ?? 0,
      trainShifts: g.job.trainShifts ?? 0, trainee: g.job.trainee ?? 0, helpers: g.job.helpers ?? 0, helperDay: g.job.helperDay ?? 0 } : null,
    letters: (g.letters ?? []).map(({ id, x, distance, address, pay, look, carried, stamped }) =>
      ({ id, x, distance, address, pay, look, carried, stamped })),
    requests: (g.requests ?? []).map(({ id, productId, reward, look, x, street }) => ({ id, productId, reward, look, x, street })),
    purse: g.state === 'river' ? g.purse + RIVER.fare : g.purse,
    budget: g.budget,
    budgetAtStart: g.budgetAtStart,
    shopSeed: g.shopSeed,
    lists: g.lists ?? [null, null],
    ownList: g.ownList ?? null,
    stock: carried(g.stock),
    bag: carried(g.bag),
    counts: g.world.slots.map((s) => s.count),
    shoppers: g.world.shoppers.map((s) => ({
      x: s.x, side: s.side, wants: ids(s.wants), got: ids(s.got), gaveUpOn: [...(s.gaveUpOn ?? [])],
    })),
    place,
    home: g.home ?? 'caravan',
    decor: g.decor ?? noDecor(),
    story: g.story ?? newStory(),
    sightings: g.sightings ?? [],
    recipes: g.recipes ?? newBook(),
    clothes: g.clothes ?? newClothes(),
    stamps: g.stamps ?? [],
    stampSales: g.stampSales ?? null,
    euros: g.euros ?? 0,
    ecard: { owed: g.ecard?.owed ?? 0 },
    abroadJobs: Object.fromEntries(Object.values(g.abroadJobs ?? {}).map(({ id, mistakes, shifts }) => [id, { id, mistakes, shifts }])),
    vanRounds: g.vanRounds ?? 0, car: g.car ? { fuel: g.car.fuel ?? 1, tyres: g.car.tyres ?? 1, electric: !!g.car.electric, pluggedAt: g.car.pluggedAt ?? null } : null, fines: (g.fines ?? []).map(({ day, reason }) => ({ day, reason })),
    outsideHome,
    player: { x: inHotel ? hotelDoorX(g) : outsideHome && outsideHome !== 'street' ? homeOf(g.home).x : at === 'homeshop' ? g.homeShop.doorX : g.player.x, side: g.player.side, level: g.player.level, facing: g.player.facing },
    booking: g.booking ? { hotel: g.booking.hotel, room: g.booking.room, day: g.booking.day, nights: g.booking.nights ?? 1,
      price: g.booking.price ?? 0, paid: g.booking.paid !== false, key: !!g.booking.key, flowers: g.booking.flowers ?? 0, flowerDay: g.booking.flowerDay ?? null,
      ate: g.booking.ate ?? null, dives: g.booking.dives ?? null, free: g.booking.free ?? 0, freeDay: g.booking.freeDay ?? null } : null,
    card: { owed: g.card?.owed ?? 0 },
    streetSeed: g.streetSeed ?? null,
    // Walking home, you are saved home: on your own street.
    streetId: g.state === 'bus' ? g.bus.to : g.state === 'walk' || outsideHome === 'street' ? 'home' : inHotel && at === 'street' ? 'high' : g.street?.id ?? 'home',
    // Whoever is waiting with a mission is rebuilt from your story, and requesters from `requests`, so only the ordinary crowd is stored here.
    // Off the bus you meet that street's own crowd, not the one you left.
    people: place === 'street' && g.street && !['bus', 'walk'].includes(g.state) ? g.street.people.filter((p) => !p.request && !p.story).map((p) => ({
      look: p.look, x: p.x, home: p.home, facing: p.facing, speed: p.speed,
      missing: ids(p.missing), wants: ids(p.wants), bought: ids(p.bought),
      eagerness: p.eagerness, money: p.money, patience: p.patience,
    })) : null,
  };
}

// A list from the desk (D114) is a shop and the things on it; anything else is dropped.
const ownListOk = (l) => !!l && typeof l.shopId === 'string' && Array.isArray(l.ids)
  && l.ids.every((id) => typeof id === 'string');

// Rebuilds a run from a snapshot. Everything that knows how to build a shop or a street is
// passed in, so this module never has to import the drawing code.
export function restore(saved, deps) {
  if (!saved || saved.v !== VERSION) return null;
  const {
    characters, getShop, catalogueFor, allProducts,
    generateList, buildWorld, buildStreet, placeRequesters, rng,
  } = deps;
  const character = characters.find((c) => c.id === saved.characterId);
  if (!character) return null;
  const shop = getShop(saved.shopId);
  const catalogue = catalogueFor(shop);

  // Stock and requests can come from any shop, so look products up across all of them.
  const byId = new Map(allProducts.map((p) => [p.id, p]));
  const product = (id) => byId.get(id);
  const products = (list) => (list ?? []).map(product).filter(Boolean);
  const withPaid = (list) => (list ?? [])
    .filter((c) => byId.has(c.id))
    .map((c) => ({ ...byId.get(c.id), paid: c.paid, ...(Number.isInteger(c.slices) && c.slices > 0 ? { slices: c.slices } : {}) }));

  const random = rng(saved.shopSeed);
  const ownList = ownListOk(saved.ownList) ? saved.ownList : null;
  // A trip on your own list draws the random list too and drops it, as the trip did.
  const drawn = generateList(shop, catalogue, saved.budgetAtStart, random);
  const list = ownList ? listForShop(ownList, catalogue).list : drawn;
  const world = buildWorld(shop, catalogue, list, random);
  if (saved.counts?.length === world.slots.length) {
    world.slots.forEach((s, i) => { s.count = saved.counts[i]; });
  }
  (saved.shoppers ?? []).forEach((d, i) => {
    const s = world.shoppers[i];
    if (!s) return;
    Object.assign(s, {
      x: d.x, side: d.side, wants: products(d.wants), got: products(d.got),
      gaveUpOn: new Set(d.gaveUpOn ?? []), reach: null,
    });
  });

  const requests = (saved.requests ?? []).filter((r) => byId.has(r.productId));
  let street = null;
  if (saved.place === 'street' && saved.streetSeed !== null) {
    street = buildStreet(world, rng(saved.streetSeed), saved.streetFrom ?? shop.id, saved.streetId === 'high' ? 'high' : 'home');
    if (saved.people) {
      // Anything that moves a person must come back as a number: a missing speed made every
      // position NaN after a reload, and a NaN position saves as null and vanishes.
      street.people = saved.people.map((d) => ({
        ...d,
        x: Number.isFinite(d.x) ? d.x : d.home,
        facing: d.facing === 1 || d.facing === -1 ? d.facing : 1,
        speed: Number.isFinite(d.speed) ? d.speed : 24,
        missing: products(d.missing), wants: products(d.wants), bought: products(d.bought),
        phase: 0, walk: 0, breath: 0, mood: null, moodT: 0, target: undefined,
      }));
    }
    placeRequesters(street, requests, product);
  }
  const homeDoor = saved.outsideHome === 'street' ? street?.fronts.find((f) => f.kind === 'mobile')?.doorX : null;

  return {
    character, list, world, street, shop, catalogue, requests,
    reputation: Number.isFinite(saved.reputation) ? saved.reputation : character.reputation,
    day: Number.isInteger(saved.day) && saved.day > 0 ? saved.day : 1,
    hunger: Number.isFinite(saved.hunger) ? Math.max(0, Math.min(100, saved.hunger)) : 100,
    // A save from before there was a clock starts the morning, rested.
    time: Number.isFinite(saved.time) ? Math.max(WAKE, Math.min(MIDNIGHT, saved.time)) : WAKE,
    energy: Number.isFinite(saved.energy) ? Math.max(0, Math.min(FULL_ENERGY, saved.energy)) : FULL_ENERGY,
    store: withPaid(saved.store),
    // A debt with nothing owed is kept while it still carries reputation: Oz swapped a label
    // and has not bought the thing yet.
    tab: saved.tab && Number.isFinite(saved.tab.owed) && Number.isFinite(saved.tab.reputation)
      && (saved.tab.owed > 0 || saved.tab.reputation > 0)
      ? { owed: Math.max(0, saved.tab.owed), reputation: Math.max(0, saved.tab.reputation) } : null,
    // A tag that does not say which wall it is on, or where, cannot be drawn, so it is dropped.
    // A tag is on a wall (after a shop, and how far along) or on a shop front (by its name).
    graffiti: (saved.graffiti ?? []).filter((t) => t && typeof t.word === 'string' && typeof t.colour === 'string'
      && ((typeof t.after === 'string' && Number.isFinite(t.at)) || typeof t.front === 'string')),
    // A letter without an address or pay cannot be posted, so it is dropped.
    letters: (saved.letters ?? []).filter((l) => l && typeof l.address === 'string' && Number.isFinite(l.pay)),
    streetFrom: saved.streetFrom ?? shop.id,
    purse: saved.purse,
    budget: saved.budget,
    budgetAtStart: saved.budgetAtStart,
    shopSeed: saved.shopSeed,
    streetSeed: saved.streetSeed,
    stock: withPaid(saved.stock),
    bag: withPaid(saved.bag),
    lists: [0, 1].map((i) => (ownListOk(saved.lists?.[i]) ? saved.lists[i] : null)),
    ownList,
    place: saved.place,
    planeTicket: saved.planeTicket === true,
    // A room you cannot find again is dropped.
    booking: HOTELS[saved.booking?.hotel] && roomOf(saved.booking.room) && Number.isInteger(saved.booking.day)
      ? { hotel: saved.booking.hotel, room: saved.booking.room, day: saved.booking.day,
        nights: Number.isInteger(saved.booking.nights) && saved.booking.nights > 0 ? saved.booking.nights : 1,
        price: Number.isFinite(saved.booking.price) ? saved.booking.price : 0,
        // A stay from before the card was paid when it was booked.
        paid: saved.booking.paid !== false, key: saved.booking.key === true,
        flowers: Number.isInteger(saved.booking.flowers) ? saved.booking.flowers : 0, flowerDay: saved.booking.flowerDay ?? null,
        ate: Array.isArray(saved.booking.ate?.ids) ? saved.booking.ate : null,
        dives: Number.isInteger(saved.booking.dives?.count) ? saved.booking.dives : null,
        free: Number.isInteger(saved.booking.free) ? saved.booking.free : 0, freeDay: saved.booking.freeDay ?? null } : null,
    card: { owed: Number.isFinite(saved.card?.owed) && saved.card.owed > 0 ? saved.card.owed : 0 },
    player: homeDoor ? { ...saved.player, x: homeDoor + 60 } : saved.player,
    home: HOMES[saved.home] ? saved.home : 'caravan',
    decor: decorFrom(saved.decor, saved.home),
    story: storyFrom(saved.story, character.id),
    sightings: bookFrom(saved.sightings),
    recipes: recipesFrom(saved.recipes),
    clothes: clothesFrom(saved.clothes),
    // A stamp that is not one the table can make is dropped.
    stamps: (saved.stamps ?? []).filter(isStamp).slice(0, MAX_STAMPS),
    stampSales: Number.isInteger(saved.stampSales?.day) ? saved.stampSales : null,
    euros: Number.isFinite(saved.euros) && saved.euros > 0 ? saved.euros : 0,
    ecard: { owed: Number.isFinite(saved.ecard?.owed) && saved.ecard.owed > 0 ? saved.ecard.owed : 0 },
    abroadJobs: Object.fromEntries(Object.values(saved.abroadJobs ?? {})
      .filter((j) => abroadJob(j?.id) && Number.isInteger(j.mistakes) && Number.isInteger(j.shifts))
      .map(({ id, mistakes, shifts }) => [id, { id, mistakes, shifts }])),
    vanRounds: Number.isInteger(saved.vanRounds) && saved.vanRounds > 0 ? saved.vanRounds : 0,
    // A car from before petrol and tyres (D142) comes back full and on new tyres.
    car: saved.car === true ? { ...NEW_CAR } : saved.car && typeof saved.car === 'object'
      ? { fuel: unit(saved.car.fuel), tyres: unit(saved.car.tyres), electric: saved.car.electric === true,
        pluggedAt: saved.car.electric === true && Number.isFinite(saved.car.pluggedAt) ? saved.car.pluggedAt : null } : null,
    fines: (Array.isArray(saved.fines) ? saved.fines : [])
      .filter((f) => Number.isInteger(f?.day) && typeof f.reason === 'string').slice(-20).map(({ day, reason }) => ({ day, reason })),
  };
}

// Browser storage can be missing or refuse writes (a private window, cleared site data).
// Saving is a convenience, so both directions fail quietly and the game carries on.
export function writeSave(data, storage = globalThis.localStorage) {
  try { if (data) storage?.setItem(SAVE_KEY, JSON.stringify(data)); } catch { /* not saved */ }
}

export function readSave(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(SAVE_KEY) ?? 'null'); } catch { return null; }
}

export function clearSave(storage = globalThis.localStorage) {
  try { storage?.removeItem(SAVE_KEY); } catch { /* nothing to clear */ }
}
