// Your own car (D141): the post office gives you one after five van rounds, and you drive it
// anywhere there is a road. The drive is a road seen from above with three lanes: keep the
// car balanced in its lane, keep to the speed limit, stop at red lights, and be in the right
// lane at the junction, or you end up somewhere else. Speeding and red lights are £10 fines.
// Pure, so every rule the designer set is pinned by a test.

import { shuffled } from './office.js';

export const VAN_ROUNDS_FOR_CAR = 5;
export const FINE = 10;
export const LANES = 3;
// Where the car can go: anywhere you need not cross the sea for.
export const CAR_STOPS = [
  { id: 'street', name: 'Your street' },
  { id: 'high', name: 'The High Street' },
  { id: 'sea', name: 'The seaside' },
  { id: 'airport', name: 'The airport' },
  { id: 'home', name: 'Home' },
];
export const stopName = (id) => CAR_STOPS.find((s) => s.id === id)?.name ?? id;

export const ROUTE_LENGTH = 450;    // metres; about half a minute at 30 mph
export const MAX_MPH = 50;
const ACCEL = 16, BRAKE = 40, COAST = 3;   // mph a second
const METRES = 0.45;               // metres a second for each mph: a game road, not a real one
const STEER = 2.2;                 // lanes a second
const WOBBLE = 2.4, SETTLE = 0.8;  // how the car drifts, and how fast a drift dies away
// A little over for a moment is forgiven, so slowing for a lower limit is fair to a young driver.
const SPEEDING_GRACE = 3, SPEEDING_SECONDS = 1.5;
const GRASS = 0.35, GRASS_MPH = 12;
// A traffic light's cycle in seconds.
export const LIGHT = { green: 5, amber: 1.5, red: 4 };

export const gotCar = (vanRounds) => vanRounds >= VAN_ROUNDS_FOR_CAR;

// One drive: two traffic lights, three speed limit zones, and a junction where each lane goes
// somewhere different, one of them where you want to go.
export function makeRoute(from, to, random, stops = CAR_STOPS.map((s) => s.id)) {
  const others = shuffled(stops.filter((id) => id !== to && id !== from), random);
  const limits = [30, 20 + 20 * Math.floor(random() * 2), 30];
  return {
    from, to,
    zones: [{ at: 0, limit: limits[0] }, { at: 150, limit: limits[1] }, { at: 290, limit: limits[2] }],
    lights: [110 + random() * 30, 240 + random() * 30].map((at) => ({ at, offset: random() * 10 })),
    junction: { at: 400, lanes: shuffled([to, others[0], others[1]], random) },
  };
}

export function lightAt(light, t) {
  const p = (t + light.offset) % (LIGHT.green + LIGHT.amber + LIGHT.red);
  return p < LIGHT.green ? 'green' : p < LIGHT.green + LIGHT.amber ? 'amber' : 'red';
}

export const limitAt = (route, d) => [...route.zones].reverse().find((z) => d >= z.at).limit;

export const startDrive = (route) => ({ route, x: 1, drift: 0, mph: 0, d: 0, t: 0, over: 0, finedZones: [], fines: [], done: null });

// One moment of driving. controls: { left, right, up, down } held. Returns the drive and any
// new fines, each with its reason.
export function driveStep(drive, controls, dt, random) {
  const s = { ...drive, finedZones: [...drive.finedZones] };
  const fines = [];
  s.t += dt;
  s.mph = Math.max(0, Math.min(MAX_MPH, s.mph + (controls.up ? ACCEL : controls.down ? -BRAKE : -COAST) * dt));
  // The car never runs dead straight: it wanders, faster the faster you go, and you steer it back.
  const moving = Math.min(1, s.mph / 30);
  s.drift = s.drift * Math.max(0, 1 - SETTLE * dt) + (random() - 0.5) * WOBBLE * dt * moving;
  s.x += (s.drift + ((controls.right ? 1 : 0) - (controls.left ? 1 : 0)) * STEER) * dt * moving;
  s.x = Math.max(-GRASS - 0.1, Math.min(LANES - 1 + GRASS + 0.1, s.x));
  if (offRoad(s.x)) s.mph = Math.min(s.mph, GRASS_MPH);
  const before = s.d;
  s.d += s.mph * METRES * dt;

  const zone = [...s.route.zones].reverse().find((z) => s.d >= z.at);
  s.over = s.mph > zone.limit + SPEEDING_GRACE ? s.over + dt : 0;
  if (s.over >= SPEEDING_SECONDS && !s.finedZones.includes(zone.at)) {
    s.finedZones.push(zone.at);
    fines.push(`speeding: ${Math.round(s.mph)} in a ${zone.limit}`);
  }
  for (const light of s.route.lights) {
    if (before < light.at && s.d >= light.at && lightAt(light, s.t) === 'red') fines.push('going through a red light');
  }
  if (s.d >= ROUTE_LENGTH) s.done = s.route.junction.lanes[laneOf(s.x)];
  s.fines = [...s.fines, ...fines];
  return { drive: s, fines };
}

export const offRoad = (x) => x < -GRASS || x > LANES - 1 + GRASS;
export const laneOf = (x) => Math.max(0, Math.min(LANES - 1, Math.round(x)));
