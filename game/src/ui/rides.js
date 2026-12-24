// Every ride, seen from the side (D153): the bus, the train, the plane, the Uber and the long walk
// home. Each goes through the season and the time of day it really is, past what lies between the
// two places. Drawing only: the rules are in engine/travel.js and engine/spotting.js. `s` is how
// many seconds the ride has been going, `t` the game's clock, `spot` what is going past to spot.

import { STREET, pavement, lampPost, drawStreetFront, LAMP_HEAD } from '../art/street.js';
import { parkPath } from '../art/parkland.js';
import { plane } from '../art/airfield.js';
import { drawSunset, drawPlains, sunsetLight, SUNSET } from '../art/sunset.js';
import { drawSky, drawFar, drawHills, drawWeather, drawLayer, drawFaded, lightStreet, lightLamps, lightAtTime, lampsLit, halo, LOOK } from '../art/scenery.js';
import { bus, train, taxi, rails, vehicleGlow } from '../art/vehicles.js';
import { rideJourney, walkJourney, along, house, wayside, verge, drawLand, ease } from '../art/ridescape.js';
import { drawSighting, drawShining } from '../art/sightings.js';
import { mix, dot, rr, fade, strip, scatter, alpha } from '../art/paint.js';
import { mildSeason } from '../engine/seasons.js';
import { BUS, TRAIN, PLANE, TAXI_SECS } from '../engine/travel.js';
import { drawWalker } from './travel.js';
import { panel } from './hud.js';
import { text } from './office.js';

const G = STREET.groundY;
// The words at the top of a ride.
export function rideSign(ctx, view, words, { sub = null, w = 380, y = 18, progress = null, bar = '#6FB4CF' } = {}) {
  const h = 46 + (sub ? 20 : 0) + (progress === null ? 0 : 20), x = view.width / 2 - w / 2;
  panel(ctx, x, y, w, h);
  text(ctx, words, view.width / 2, y + 30, { size: 18, weight: 700, align: 'center' });
  if (sub) text(ctx, sub, view.width / 2, y + 50, { size: 13, colour: '#6E6382', align: 'center' });
  if (progress !== null) { rr(ctx, x + 28, y + h - 19, w - 56, 9, 4.5, '#EFE3E6'); if (progress > 0.02) rr(ctx, x + 28, y + h - 19, (w - 56) * Math.min(1, progress), 9, 4.5, bar); }
}
const coming = (ctx, view, words) => rideSign(ctx, view, words, { w: 320 });

// Pulling in at the stop, the platform or the gate from the right, slowing as it comes.
const pullIn = (view, come, room) => (1 - come) ** 3 * (view.width + room);
export function drawBusComing(ctx, { view, stopX, come, t, season, time }) {
  let lit = null;
  drawLayer(ctx, view, time, (pen) => { lit = bus(pen, stopX + 80 + pullIn(view, come, 200) - view.camera, STREET.kerbY + 42, { t, moving: come < 0.98, season }); });
  vehicleGlow(ctx, lit, lampsLit(time));
  coming(ctx, view, come < 0.98 ? 'Here comes the bus...' : 'Hop on!');
}
export function drawTrainComing(ctx, { view, stopX, come, t, season, time, ground = G }) {
  let lit = null;
  drawLayer(ctx, view, time, (pen) => { rails(pen, view, ground + 48, season); lit = train(pen, stopX + 130 + pullIn(view, come, 500) - view.camera, ground + 50, { t, moving: come < 0.98, season }); });
  vehicleGlow(ctx, lit, lampsLit(time));
  coming(ctx, view, come < 0.98 ? 'Here comes the train...' : 'All aboard!');
}
export function drawPlaneComing(ctx, { view, stopX, come, time }) {
  drawLayer(ctx, view, time, (pen) => plane(pen, stopX + 140 + pullIn(view, come, 400) - view.camera, G + 34, 0.8, 0, { wheels: true }));
  coming(ctx, view, come < 0.98 ? 'Here comes your plane...' : 'Boarding now!');
}

// By road: the land, the houses and trees along it, the thing to spot, the evening, then the bus
// or the Uber on top. `scene` says what stands beside the road at each point of the way.
function drawRoad(ctx, { view: size, s, seconds, t, air, spot, land, scene, vehicle }) {
  const journey = rideJourney(size, s, seconds), view = { ...size, camera: journey.camera }, { season, time } = air, windows = [], lamps = [];
  drawLand(ctx, view, G, { ...air, t, ...land });
  const beside = (paint, town) => along(view, journey, 212, (i, x, w) => { const kind = scene(w); if (town === (kind !== 'trees')) paint(i, x, kind); });
  beside((i, x) => wayside(ctx, i, x, G, season, t), false);
  // A tree in the gap between one house and the next, a step behind them.
  beside((i, x, kind) => { if (i % 2 && kind === 'village') wayside(ctx, i * 5, x + 106, G - 2, season, t); }, true);
  beside((i, x, kind) => windows.push(...house(ctx, i, x, G, season, kind === 'town')), true);
  const where = { t, y: G, season };
  if (spot?.id !== 'band') windows.push(...(drawSighting(ctx, view, spot, where) ?? []));
  pavement(ctx, view, air, t);
  lightStreet(ctx, view, time, windows);
  let lit = null;
  drawLayer(ctx, view, time, (pen) => {
    along(view, journey, 330, (i, x) => { lampPost(pen, x + 40, season); lamps.push(x + 40); });
    if (spot?.id === 'band') drawSighting(pen, view, spot, where);
    drawWeather(pen, view, { ...air, t });
    lit = vehicle(pen);
  });
  lightLamps(ctx, time, lamps, LAMP_HEAD);
  drawShining(ctx, view, spot, where);
  vehicleGlow(ctx, lit, lampsLit(time));
  drawWeather(ctx, view, { ...air, t }, true);
}

// Across town: from the little houses to the tall shops, or back.
export function drawBusRide(ctx, { view, s, t, air, look, spot, to, name }) {
  const seconds = BUS.there - BUS.arrives;
  drawRoad(ctx, { view, s, seconds, t, air, spot, land: { town: 1 },
    scene: (w) => { const f = to === 'high' ? w : 1 - w; return f < 0.12 ? 'trees' : f < 0.5 ? 'village' : 'town'; },
    vehicle: (pen) => bus(pen, view.width / 2, 528, { t, moving: true, season: air.season, look }) });
  rideSign(ctx, view, `\u{1F68C}  Off to ${name}!`);
}
// The Uber: to the shops through the houses, home past the trees, or out to the airport's fields.
export function drawTaxiRide(ctx, { view, s, t, air, look, spot, to }) {
  const far = Math.min(1, s / TAXI_SECS);
  drawRoad(ctx, { view, s, seconds: TAXI_SECS, t, air, spot,
    land: { town: to === 'street' ? ease(far, 0.1, 0.5) : 1 - ease(far, 0.35, 0.75) },
    scene: (w) => (to === 'street' ? (w < 0.2 ? 'trees' : w < 0.55 ? 'village' : 'town') : w < 0.3 && to === 'airport' ? 'town' : w < (to === 'airport' ? 0.52 : 0.62) ? 'village' : 'trees'),
    vehicle: (pen) => taxi(pen, view.width / 2, 524, { t, moving: true, season: air.season, look }) });
  rideSign(ctx, view, `\u{1F697}  Off we go ${{ park: 'home', street: 'to the shops', airport: 'to the airport' }[to]}!`);
}

// By rail: town at the High Street's end, fields all the way along, and the sea or the airport's
// flat fields at the other.
export function drawTrainRide(ctx, { view: size, s, t, air, look, spot, from, to, name }) {
  const seconds = TRAIN.there - TRAIN.arrives, journey = rideJourney(size, s, seconds), view = { ...size, camera: journey.camera }, { season, time } = air;
  const out = to !== 'high', far = out ? s / seconds : 1 - s / seconds, seaside = to === 'sea' || from === 'sea', sea = seaside ? ease(far, 0.6, 0.92) : 0, windows = [];
  drawLand(ctx, view, G, { ...air, t, town: 1 - ease(far, 0.1, 0.36), sea });
  const kinds = (w) => { const f = out ? w : 1 - w; return f < 0.2 ? 'town' : f < 0.34 ? 'village' : f < (seaside ? 0.7 : 2) ? 'trees' : null; };
  along(view, journey, 224, (i, x, w) => { if (kinds(w) === 'trees') wayside(ctx, i, x, G + 4, season, t); });
  along(view, journey, 224, (i, x, w) => { const k = kinds(w); if (k === 'town' || k === 'village') windows.push(...house(ctx, i, x, G, season, k === 'town')); });
  const where = { t, y: G + 6, season };
  if (spot?.id === 'steam') { ctx.fillStyle = alpha('#8478A4', 0.5); ctx.fillRect(0, G - 5, size.width, 4); }
  drawSighting(ctx, view, spot, where);
  verge(ctx, view, G + 4, season, sea);
  rails(ctx, view, 512, season);
  lightStreet(ctx, view, time, windows);
  let lit = null;
  drawLayer(ctx, view, time, (pen) => { drawWeather(pen, view, { ...air, t }); lit = train(pen, size.width / 2 + 40, 515, { t, moving: true, season, look }); });
  vehicleGlow(ctx, lit, lampsLit(time));
  drawWeather(ctx, view, { ...air, t }, true);
  rideSign(ctx, size, `\u{1F686}  Off to ${name}!`);
}

// The walk home (D125): you, walking along while the world goes by. From the seaside the coast
// comes first, then fields, then town; from the airport fields then town; from the High Street it
// is town all the way.
export function drawWalkHome(ctx, { view: size, s, t, walk, from, look, player, stock, now, air, spot }) {
  const far = Math.min(1, s / walk.seconds), journey = walkJourney(size, s, walk.seconds), view = { ...size, camera: journey.camera }, { season, time } = air;
  const [starts, ends] = { sea: [0.68, 0.84], airport: [0.5, 0.7], high: [-1, -0.5] }[from], town = ease(far, starts, ends);
  const sea = from === 'sea' ? 1 - ease(far, 0.22, 0.44) : 0, windows = [], lamps = [];
  drawLand(ctx, view, G, { ...air, t, town, sea });
  const kind = (w) => (w > ends ? (from === 'high' && w < 0.45 ? 'town' : 'village') : from === 'sea' && w < 0.36 ? null : 'trees');
  along(view, journey, 236, (i, x, w) => { if (kind(w) === 'trees') wayside(ctx, i, x, G + 2, season, t); else if (kind(w) === 'village' && i % 2) wayside(ctx, i * 5, x + 118, G - 2, season, t); });
  along(view, journey, 236, (i, x, w) => { const k = kind(w); if (k === 'town' || k === 'village') windows.push(...house(ctx, i, x, G, season, k === 'town')); });
  parkPath(ctx, view, G, { ...air, t });
  drawFaded(ctx, view, town, (pen) => pavement(pen, view, air, t));
  lightStreet(ctx, view, time, windows);
  drawLayer(ctx, view, time, (pen) => {
    along(view, journey, 330, (i, x, w) => { if (w > starts) { lampPost(pen, x + 40, season); lamps.push(x + 40); } });
    drawWeather(pen, view, { ...air, t });
    if (spot?.id === 'fox') drawSighting(pen, view, spot, { t, y: G, season });
    drawWalker(pen, look, player, stock, size.width * 0.42, G);
    if (spot?.id === 'hedgehog') drawSighting(pen, view, spot, { t, y: G, season });
  });
  lightLamps(ctx, time, lamps, LAMP_HEAD);
  drawStreetFront(ctx, view, t, air);
  rideSign(ctx, size, far > 0.85 ? '\u{1F6B6}  Nearly home!' : '\u{1F6B6}  Walking home... it takes ages!', { sub: `It's ${now}.`, w: 400, progress: far, bar: '#8CCB9C' });
}

// A floor of cloud to fly over, in three rows, the nearest going by the fastest.
function cloudDeck(ctx, view, much) {
  if (much <= 0) return;
  ctx.save(); ctx.globalAlpha = much; ctx.translate(0, (1 - much) * 130);
  for (const [row, [depth, top, size]] of [[0.12, 372, 0.62], [0.3, 410, 0.85], [0.62, 452, 1.15]].entries()) {
    strip(ctx, `ride-deck-${row}`, view, { depth, period: 1200, top: top - 60 * size, height: 240 }, (c) => {
      const next = scatter(row + 401), puffs = [];
      for (const [n, down] of [[22, 0], [18, 40], [16, 88]]) for (let i = 0; i < n; i++) puffs.push([((i + next() * 0.6) / n) * 1200, (74 + down) * size + next() * 22 - 11, (34 + next() ** 2 * 40) * size, down]);
      // The ends are painted twice, once off each side, so the strips join up.
      const each = (paint) => { for (const [x, y, r, down] of puffs) for (const off of [-1200, 0, 1200]) if (x + off > -100 && x + off < 1300) paint(x + off, y, r, down); };
      c.fillStyle = '#EDE7F8'; c.fillRect(0, 84 * size, 1200, 240);
      for (const line of [0, 40, 88]) {
        each((x, y, r, down) => { if (down === line) dot(c, x, y + 5, r * 1.04, '#DDD5F0', r * 0.66); });
        each((x, y, r, down) => { if (down === line) dot(c, x, y, r, fade(c, 0, y - r * 0.6, 0, y + r * 0.6, '#FFFFFF', '#FBF8FE', '#EDE7F8'), r * 0.62); });
      }
    });
  }
  ctx.restore();
}

// The flight (D126): up from the land you are leaving, over the clouds, and down to the one you are
// going to; into France's sunset, or out of it. The plane's nose points left, so the world slides
// right, and on take-off the nose tips up (a positive tilt).
export function drawFlight(ctx, { view: size, s, ride, t, air, spot, from, to, name }) {
  const seconds = PLANE.there - PLANE.arrives, view = { ...size, camera: rideJourney(size, s, seconds).camera }, { time } = air;
  const place = ride < 0.5 ? from : to, season = ['italy', 'spain'].includes(place) ? mildSeason(air.season) : air.season;
  const high = ease(ride, 0, 0.26) - ease(ride, 0.76, 1), dusk = from === 'france' ? 1 - ease(ride, 0.42, 0.58) : to === 'france' ? ease(ride, 0.42, 0.58) : 0;
  drawSky(ctx, view, size.height, { season, time, t });
  drawFaded(ctx, view, dusk, (pen) => { drawSunset(pen, view, { season: air.season, t }); pen.fillStyle = SUNSET[air.season].sky[2]; pen.fillRect(0, 379, size.width, 200); });
  if (high < 0.98) {
    ctx.save(); ctx.translate(0, high * 330);
    if (place === 'france') drawPlains(ctx, view, G, season); else if (place === 'airport') drawFar(ctx, view, G, season); else drawHills(ctx, view, G, season);
    ctx.fillStyle = fade(ctx, 0, G - 10, 0, size.height, LOOK[season].grass, mix(LOOK[season].grass, '#5FA36E', LOOK[season].snow ? 0 : 0.3)); ctx.fillRect(0, G - 10, size.width, 400);
    ctx.restore();
  }
  cloudDeck(ctx, view, ease(high, 0.35, 0.95));
  if (spot?.id === 'heart') drawSighting(ctx, view, spot, { t, y: 226 });
  const day = lightAtTime(time).light, light = mix(day, sunsetLight(air.season), dusk);
  lightStreet(ctx, view, dusk > 0.5 ? 12 * 60 : time, [], light);
  drawShining(ctx, view, spot, { t });
  const px = size.width / 2 + 10, py = 318 + Math.sin(t * 1.4) * 7 - (1 - high) * 14, tilt = ride < 0.26 ? 0.13 * Math.sin((ride / 0.26) * Math.PI) : ride > 0.76 ? -0.08 * Math.sin(((ride - 0.76) / 0.24) * Math.PI) : 0;
  drawLayer(ctx, view, time, (pen) => plane(pen, px, py, 0.9, tilt, { wheels: high < 0.3 }), light);
  const lit = lampsLit(time) * (1 - dusk);
  if (lit > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(px, py); ctx.rotate(tilt); ctx.scale(0.9, 0.9);
    for (let i = 0; i < 12; i++) if (i !== 3 && i !== 10) rr(ctx, -150.5 + i * 27, -41.5, 10, 13, 5, `rgba(255,200,116,${0.8 * lit})`);
    halo(ctx, 100, 26, 24, '#FF8FA0', lit * (Math.sin(t * 5) > 0 ? 1 : 0.15)); halo(ctx, 256, -124, 20, '#FFFFFF', lit * (Math.sin(t * 5 + 2) > 0 ? 1 : 0.15));
    ctx.restore();
  }
  // Wisps close by, streaming past the wing.
  for (let i = 0; i < 4; i++) {
    const span = size.width + 520, x = ((i * 390 + s * (340 + i * 60)) % span) - 260, y = [470, 150, 395, 520][i];
    ctx.globalAlpha = 0.5; for (const [dx, r, ry] of [[-70, 60, 9], [0, 90, 15], [76, 56, 8]]) dot(ctx, x + dx, y, r, mix('#FFFFFF', light, 0.6), ry); ctx.globalAlpha = 1;
  }
  if (high < 0.5) drawWeather(ctx, view, { ...air, season, t }, true);
  rideSign(ctx, size, `\u2708\uFE0F  ${ride < 0.22 ? 'Taking off!' : ride > 0.78 ? 'Coming in to land...' : `Flying to ${name}!`}`);
}
