// Stay Away (D130): a hotel in every place you can go, booked on your phone or at the front
// desk. Every room has a bed and a kitchen; a TV room adds a television; the suite is posher
// than your house. Cheaper at home than abroad, and a pound more when the hotel is busy.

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

// A room is for tonight, the day you book it. One room a night: a second is refused.
export function bookRoom({ purse, booking }, hotelId, roomId, day, time) {
  if (booking?.day === day) return { why: 'booked' };
  const price = roomPrice(hotelId, roomId, isBusy(guestsAt(hotelId, day, time)));
  if (purse < price) return { why: 'money', price };
  return { purse: Math.round((purse - price) * 100) / 100, booking: { hotel: hotelId, room: roomId, day }, price };
}
export const bookedHere = (booking, hotelId, day) => booking?.hotel === hotelId && booking.day === day;

