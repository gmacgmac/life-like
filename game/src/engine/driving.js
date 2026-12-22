// Your own car (D141): the post office gives you one after five van rounds, and you drive it
// anywhere there is a road. The drive is a road seen from above with three lanes: keep the
// car balanced in its lane, keep to the speed limit, stop at red lights, and be in the right
// lane at the junction, or you end up somewhere else. Speeding and red lights are £10 fines.
// Pure, so every rule the designer set is pinned by a test.

import { shuffled } from './office.js';
import { rng } from './list.js';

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
  // Petrol and new tyres (D142); a breakdown truck brings you here too.
  { id: 'garage', name: 'The petrol station' },
];
export const stopName = (id) => CAR_STOPS.find((s) => s.id === id)?.name ?? id;

export const ROUTE_LENGTH = 1800;   // metres; a bit over half a minute at 50 mph (D147)
export const MAX_MPH = 70;
const ACCEL = 28, BRAKE = 44, COAST = 3;   // mph a second
const METRES = 1.1;                // metres a second for each mph: a game road, not a real one
const STEER = 1;                   // lanes a second; any quicker and a tap swerves too far to catch
const WOBBLE = 1.2, SETTLE = 0.8;  // how the car drifts, and how fast a drift dies away
// Going too fast is a warning first, and a fine only if you carry on (D147), so slowing for a
// lower limit is fair to a young driver.
const SPEEDING_GRACE = 3;
export const SPEEDING_SECONDS = 4.5;
// Off the road only once the car is past the pavement, not just touching it.
const GRASS = 0.45, GRASS_MPH = 20;
// How far ahead you are told about a traffic light: time enough to stop from any speed.
export const LIGHT_WARNING = 280;
// A traffic light's cycle in seconds.
export const LIGHT = { green: 6, amber: 2, red: 3.5 };

export const gotCar = (vanRounds) => vanRounds >= VAN_ROUNDS_FOR_CAR;

// Looking after the car (D142). A full tank lasts four drives and is £15 at the petrol station;
// tyres last ten drives, then they are worn: the brakes grip less, so you can slide through a
// red light, and a tyre can go flat. Run out of petrol or get a flat and you are stuck: the
// breakdown truck takes you to the petrol station, for £20 and an hour of your day.
export const NEW_CAR = { fuel: 1, tyres: 1, electric: false, pluggedAt: null };
export const PETROL_PRICE = 15;
export const TRUCK_PRICE = 20;
export const TRUCK_MINUTES = 60;
export const WORN = 0.3;
const FUEL_A_METRE = 1 / (ROUTE_LENGTH * 4);
const WEAR_A_METRE = (1 - WORN) / 10 / ROUTE_LENGTH;   // worn after ten drives
const WORN_GRIP = 0.3;              // how much of the brakes worn tyres leave

// The electric engine (D143), from the petrol station. `fuel` is then the battery: a full one goes
// twice as far as a tank. Plugged in outside your home it is cheap but takes time; the fast
// charger at the petrol station is dearer and done at once.
export const ENGINE_PRICE = 300;
export const HOME_CHARGE_PRICE = 3;
export const FAST_CHARGE_PRICE = 10;
export const CHARGE_MINUTES = 120;  // from empty to full
const BATTERY_REACH = 2;            // how many tanks of petrol a full battery is worth

export const goElectric = (car) => ({ ...car, electric: true, fuel: 1, pluggedAt: null });
// Minutes since the first day began, so a charge carries on through the night.
export const gameMinutes = (day, time) => day * 24 * 60 + time;
export const plugIn = (car, now) => ({ ...car, pluggedAt: now });
// The car as it is now: what has gone into the battery since it was plugged in counts.
export const chargedBy = (car, now) => (car.pluggedAt == null ? car
  : { ...car, fuel: Math.min(1, car.fuel + Math.max(0, now - car.pluggedAt) / CHARGE_MINUTES) });
export const unplug = (car, now) => ({ ...chargedBy(car, now), pluggedAt: null });
// What the petrol station can do for this car.
export const garageChoices = (car) => (car.electric ? ['charge', 'tyres', 'drive'] : ['petrol', 'tyres', 'engine', 'drive']);

export const tyresWorn = (car) => car.tyres < WORN;
// Tyres cost more on a day when lots of people are buying them. Each day is one or the other,
// the same all day.
export const busyDay = (day) => rng(day * 7919 + 13)() < 0.5;
export const tyrePrice = (day) => (busyDay(day) ? 25 : 20);
// The more worn the tyres, the likelier a flat; good tyres never go flat.
export const flatChance = (car) => (tyresWorn(car) ? 0.25 + (WORN - car.tyres) * 2 : 0);

// One drive: two traffic lights, three speed limit zones, and a junction where each lane goes
// somewhere different, one of them where you want to go.
export function makeRoute(from, to, random, stops = CAR_STOPS.map((s) => s.id), car = NEW_CAR) {
  const others = shuffled(stops.filter((id) => id !== to && id !== from), random);
  const limits = [50, 40 + 20 * Math.floor(random() * 2), 50];
  return {
    from, to,
    zones: [{ at: 0, limit: limits[0] }, { at: 600, limit: limits[1] }, { at: 1160, limit: limits[2] }],
    lights: [420 + random() * 120, 940 + random() * 120].map((at) => ({ at, offset: random() * 10 })),
    junction: { at: 1600, lanes: shuffled([to, others[0], others[1]], random) },
    // Where a worn tyre goes flat on this drive, if it does.
    flatAt: random() < flatChance(car) ? 240 + random() * 1280 : null,
  };
}

export function lightAt(light, t) {
  const p = (t + light.offset) % (LIGHT.green + LIGHT.amber + LIGHT.red);
  return p < LIGHT.green ? 'green' : p < LIGHT.green + LIGHT.amber ? 'amber' : 'red';
}

// The traffic light you are coming up to, once it is near enough to matter.
export const lightAhead = (route, d) => route.lights.find((l) => l.at > d && l.at - d <= LIGHT_WARNING) ?? null;

export const limitAt = (route, d) => [...route.zones].reverse().find((z) => d >= z.at).limit;

// While you are going too fast: how much of the time to slow down is left, 1 to 0. Otherwise null.
export const slowDown = (drive) => (drive.over > 0 ? Math.max(0, 1 - drive.over / SPEEDING_SECONDS) : null);

export const startDrive = (route, car = NEW_CAR) =>
  ({ route, car: { ...car }, x: 1, drift: 0, mph: 0, d: 0, t: 0, over: 0, speedFined: false, fines: [], done: null, stuck: null });

// One moment of driving. controls: { left, right, up, down } held. Returns the drive and any
// new fines, each with its reason.
export function driveStep(drive, controls, dt, random) {
  const s = { ...drive, car: { ...drive.car } };
  if (s.stuck || s.done) return { drive: s, fines: [] };
  const grip = tyresWorn(s.car) ? WORN_GRIP : 1;
  const fines = [];
  s.t += dt;
  s.mph = Math.max(0, Math.min(MAX_MPH, s.mph + (controls.up ? ACCEL : controls.down ? -BRAKE * grip : -COAST) * dt));
  // The car never runs dead straight: it wanders, faster the faster you go, and you steer it back.
  const moving = Math.min(1, s.mph / 30);
  s.drift = s.drift * Math.max(0, 1 - SETTLE * dt) + (random() - 0.5) * WOBBLE * dt * moving;
  s.x += (s.drift + ((controls.right ? 1 : 0) - (controls.left ? 1 : 0)) * STEER) * dt * moving;
  s.x = Math.max(-GRASS - 0.1, Math.min(LANES - 1 + GRASS + 0.1, s.x));
  if (offRoad(s.x)) s.mph = Math.min(s.mph, GRASS_MPH);
  const before = s.d;
  s.d += s.mph * METRES * dt;
  s.car.fuel = Math.max(0, s.car.fuel - (s.d - before) * FUEL_A_METRE / (s.car.electric ? BATTERY_REACH : 1));
  s.car.tyres = Math.max(0, s.car.tyres - (s.d - before) * WEAR_A_METRE);

  const zone = [...s.route.zones].reverse().find((z) => s.d >= z.at);
  s.over = s.mph > zone.limit + SPEEDING_GRACE ? s.over + dt : 0;
  if (s.over >= SPEEDING_SECONDS && !s.speedFined) {
    s.speedFined = true;
    fines.push(`speeding: ${Math.round(s.mph)} in a ${zone.limit}`);
  }
  for (const light of s.route.lights) {
    if (before < light.at && s.d >= light.at && lightAt(light, s.t) === 'red') fines.push(grip < 1 ? 'sliding through a red light on worn tyres' : 'going through a red light');
  }
  if (s.car.fuel <= 0) { s.stuck = s.car.electric ? 'battery' : 'petrol'; s.mph = 0; }
  else if (s.route.flatAt !== null && s.route.flatAt !== undefined && s.d >= s.route.flatAt) { s.stuck = 'tyre'; s.mph = 0; }
  else if (s.d >= ROUTE_LENGTH) s.done = s.route.junction.lanes[laneOf(s.x)];
  s.fines = [...s.fines, ...fines];
  return { drive: s, fines };
}

export const offRoad = (x) => x < -GRASS || x > LANES - 1 + GRASS;
export const laneOf = (x) => Math.max(0, Math.min(LANES - 1, Math.round(x)));
