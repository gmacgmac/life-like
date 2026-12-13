// The post van round (D100): one street of little houses, a pile of deliveries, and a van you
// drive along it. Pure, so each rule is pinned by a test.

import { STREETS, ROADS } from './post.js';
import { pick } from './list.js';

export const HOUSES = 12;
export const HOUSE_GAP = 190;       // from one front door to the next
export const FIRST_DOOR = 420;      // room to start the van before house 1
export const DROP_RANGE = 55;       // how near the door the van must stop to deliver
export const VAN_SPEED = 280;       // pixels a second with the key held
export const ROAD_END = FIRST_DOOR + (HOUSES - 1) * HOUSE_GAP + 300;

const DOOR_COLOURS = ['#C0392B', '#2E6DA4', '#2F8F5B', '#E2AE3A', '#7A4FA0', '#D9733B'];
const WALLS = ['#F2E3C9', '#E8D2C0', '#DCE6EA', '#F0DCDC', '#E4E9D3', '#EADFF0'];

// A round: the street, its houses, and which numbers get a delivery, in the order given.
export function makeRound(random, drops = 6) {
  const street = `${pick(STREETS, random)} ${pick(ROADS, random)}`;
  const houses = Array.from({ length: HOUSES }, (_, i) => ({
    number: i + 1,
    x: FIRST_DOOR + i * HOUSE_GAP,
    door: DOOR_COLOURS[Math.floor(random() * DOOR_COLOURS.length)],
    wall: WALLS[Math.floor(random() * WALLS.length)],
  }));
  const numbers = houses.map((h) => h.number);
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  return { street, houses, drops: numbers.slice(0, drops) };
}

// The house whose door the van is stopped at, if any.
export const houseAt = (round, x) =>
  round.houses.find((h) => Math.abs(h.x - x) <= DROP_RANGE) ?? null;

// Delivering here: the right house, the wrong one, or nowhere near a door.
export function deliver(round, x, number) {
  const house = houseAt(round, x);
  if (!house) return 'none';
  return house.number === number ? 'right' : 'wrong';
}

// Driving: dir is -1, 0 or 1; the van stays on the road.
export const drive = (x, dir, dt) =>
  Math.max(120, Math.min(ROAD_END - 120, x + dir * VAN_SPEED * dt));
