// Stay Away (D130): a hotel in every place you can go, booked on your phone or at the front
// desk. Every room has a bed and a kitchen; a TV room adds a television; the suite is posher
// than your house. Cheaper at home than abroad, and a pound more when the hotel is busy.

import { E_CARD_LIMIT, euro } from './currency.js';
import { money } from './catalogue.js';

export const HOTELS = {
  seaside: { name: 'Seaview Hotel', place: 'The seaside', abroad: false, seed: 3 },
  high: { name: 'Town Hotel', place: 'The High Street', abroad: false, seed: 5 },
  italy: { name: 'Hotel Roma', place: 'Italy', abroad: true, seed: 7 },
  france: { name: 'Hôtel Lumière', place: 'Paris, France', abroad: true, seed: 11 },
  spain: { name: 'Hotel Sol', place: 'Spain', abroad: true, seed: 13 },
};
export const HOTEL_IDS = Object.keys(HOTELS);

export const ROOMS = [
  { id: 'simple', name: 'Simple room', short: 'simple room', has: 'A bed and a kitchen', price: { home: 1, abroad: 2 } },
  { id: 'tv', name: 'TV room', short: 'TV room', has: 'A bed, a kitchen and a TV', price: { home: 2, abroad: 3 } },
  { id: 'suite', name: 'Suite', short: 'suite', has: 'TV, kitchen, garden, chandelier', price: { home: 4, abroad: 6 } },
];
export const roomOf = (id) => ROOMS.find((r) => r.id === id);

// How many guests are in: the same all day for a hotel, so the app and the lobby agree, and
// more once the evening comes. Busy from four.
export const BUSY_FROM = 4;
export const EVENING = 17 * 60;
export function guestsAt(hotelId, day, time) {
  const n = (day * 7 + HOTELS[hotelId].seed * 13) % 5;
  return n + (time >= EVENING ? 2 : 0);
}
export const isBusy = (guests) => guests >= BUSY_FROM;
export const guestsText = (n) => `${n} guest${n === 1 ? '' : 's'}`;

export function roomPrice(hotelId, roomId, busy) {
  return roomOf(roomId).price[HOTELS[hotelId].abroad ? 'abroad' : 'home'] + (busy ? 1 : 0);
}

// A stay is one night or more, from the day you book it. On your Loyds card it is paid at
// the end, when you check out; with the card stopped, you pay it all from your purse first.
// One stay at a time: a second is refused until the first is checked out.
export const MAX_NIGHTS = 7;
export function bookRoom({ purse, booking, card, limit = CARD_LIMIT }, hotelId, roomId, day, time, nights = 1) {
  if (booking) return { why: 'booked' };
  const price = roomPrice(hotelId, roomId, isBusy(guestsAt(hotelId, day, time)));
  const total = price * nights;
  const stay = { hotel: hotelId, room: roomId, day, nights, price };
  if (cardWorks(card, limit)) return { purse, booking: { ...stay, paid: false }, total, onCard: true };
  if (purse < total) return { why: 'money', price: total };
  return { purse: round2(purse - total), booking: { ...stay, paid: true }, total, onCard: false };
}
// The morning after the last night: time to check out.
export const stayEnd = (b) => b.day + (b.nights ?? 1);
export const bookedHere = (booking, hotelId, day) => booking?.hotel === hotelId && day >= booking.day && day < stayEnd(booking);
export const stayOver = (booking, day) => !!booking && day >= stayEnd(booking);
// `free` is how many nights a perfect dive has won (D154).
export const bill = (b) => (b.paid || !Number.isFinite(b.price) ? 0 : b.price * Math.max(0, (b.nights ?? 1) - (b.free ?? 0)));
export function checkOut({ booking, card }) {
  const due = bill(booking);
  return { booking: null, card: { owed: round2((card?.owed ?? 0) + due) }, due };
}

// Loyds (D131): your bank and credit card. Pay back whenever you like; owe more than £20 and the
// card stops working until you pay some back.
export const CARD_LIMIT = 20;
export const cardWorks = (card, limit = CARD_LIMIT) => (card?.owed ?? 0) <= limit;

// A hotel abroad is paid in euros, from the E-purse or on E-Loyds (D135); at home in pounds.
// `walletFor` hands the rules below the right purse and card; `fromWallet` puts them back.
export const payKeys = (hotelId) => (HOTELS[hotelId]?.abroad
  ? { purse: 'euros', card: 'ecard', limit: E_CARD_LIMIT } : { purse: 'purse', card: 'card', limit: CARD_LIMIT });
export const cardName = (hotelId) => (HOTELS[hotelId]?.abroad ? 'E-Loyds' : 'Loyds');
export const hotelMoney = (hotelId, n) => (HOTELS[hotelId]?.abroad ? euro(n) : money(n));
export function walletFor(g, hotelId) {
  const k = payKeys(hotelId);
  return { purse: g[k.purse] ?? 0, card: g[k.card] ?? { owed: 0 }, booking: g.booking ?? null, limit: k.limit };
}
export function fromWallet(hotelId, { purse, card }) {
  const k = payKeys(hotelId);
  return { ...(purse !== undefined && { [k.purse]: purse }), ...(card && { [k.card]: card }) };
}
export function payBack({ purse, card }, amount) {
  const pay = round2(Math.min(amount, purse, card?.owed ?? 0));
  return { purse: round2(purse - pay), card: { owed: round2((card?.owed ?? 0) - pay) }, pay };
}
// Something paid for by card if it works, otherwise from your purse; null if neither can.
export function payCardOrPurse({ purse, card, limit = CARD_LIMIT }, price) {
  if (cardWorks(card, limit)) return { purse, card: { owed: round2((card?.owed ?? 0) + price) }, onCard: true };
  if (purse < price) return null;
  return { purse: round2(purse - price), card: card ?? { owed: 0 }, onCard: false };
}
const round2 = (n) => Math.round(n * 100) / 100;

// The fridge: food from that country, full again every morning. The suite's has more.
export const FRIDGE = {
  seaside: [{ id: 'fishChips', name: 'fish and chips', fill: 50 }, { id: 'trifle', name: 'a strawberry trifle', fill: 25, suite: true }],
  high: [{ id: 'beansToast', name: 'beans on toast', fill: 50 }, { id: 'roast', name: 'a roast dinner', fill: 75, suite: true }],
  italy: [{ id: 'pasta', name: 'a bowl of pasta', fill: 50 }, { id: 'pizza', name: 'a pizza', fill: 50, suite: true }, { id: 'tiramisu', name: 'a tiramisu', fill: 25, suite: true }],
  france: [{ id: 'croissant', name: 'a croissant', fill: 25 }, { id: 'crepe', name: 'a crêpe', fill: 25, suite: true }, { id: 'cake', name: 'a little cake', fill: 25, suite: true }],
  spain: [{ id: 'tortilla', name: 'a tortilla', fill: 50 }, { id: 'paella', name: 'a paella', fill: 75, suite: true }, { id: 'churros', name: 'churros', fill: 25, suite: true }],
};
export const fridgeFor = (hotelId, roomId) => FRIDGE[hotelId].filter((f) => !f.suite || roomId === 'suite');

// The suite: eating sat at the posh table fills you more; room service is a posh meal that
// fills you right up.
export const POSH_TABLE_BONUS = 15;
export const ROOM_SERVICE = { price: 5, fill: 100 };
// Watching TV calms you down: the Awake bar goes down while it is on, ready for bed.
export const TV_CALM_PER_SECOND = 4;
export const CHANNELS = ['Cartoons', 'The news', 'Nature'];
