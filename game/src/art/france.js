// France (D127, D129), painted soft in four seasons (D152): the road into Paris, where it is always
// sunset. The little airport, then grassy plains with a bench and a picnic stall, a lavender field,
// a river with a boat home to England under a stone bridge, and then Paris itself: the Christmas market,
// a merry-go-round, a café, a bakery, a hotel and, at the very end, the Eiffel Tower to go up.
// The sky is in sunset.js, the countryside in franceland.js and the city in parishouses.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront, hotelWindows } from './hotel.js';
import { signBoard, BLUE, CREAM } from './sign.js';
import { lampPost } from './street.js';
import { parkPath } from './parkland.js';
import { balloon } from './airfield.js';
import { gulls } from './seaside.js';
import { drawTree, drawWeather, halo, snowCap } from './scenery.js';
import { drawFarParis, drawPlains, drawSunset, parisTwinkles } from './sunset.js';
import { bees, bench, bridge, bridgeWall, cobbles, dock, hedge, lavender, river, stall } from './franceland.js';
import { eiffel, eiffelLights, maison, maisonWindows, marketHut, parisShop, parisShopWindows, TOWER_AT } from './parishouses.js';
import { carousel } from './carousel.js';
import { aeroporto, airportWindows, pot } from './italyhouses.js';
import { BULBS, cardStand, speech, twinkles } from './abroad.js';
import { drawGroundShadow } from './effects.js';
import { dot, rr } from './paint.js';

export const FRANCE = {
  groundY: 452,
  width: 5040,
  gateX: 200,        // the airport: the flight home
  benchX: 820,
  stallX: 1240,
  field: [1540, 2260],   // the lavender, from one end to the other
  fieldX: 1900,
  river: [2420, 2880],   // the river, crossed by a bridge
  dockX: 2540,           // where the boat waits
  parisX: 2930,          // where the city starts
  carouselX: 3380,
  cafeX: 3710,
  bakeryX: 4010,
  hotelX: 4290,      // Hôtel Lumière (D130)
  cardsX: 4500,      // the postcard stand (D152)
  towerX: 4790,
};

const HOUSES = [{ x: 2966, w: 158, floors: 3, i: 0 }, { x: 3128, w: 146, floors: 2, i: 1 }, { x: 3278, w: 150, floors: 3, i: 2 }, { x: 3432, w: 146, floors: 2, i: 3 }];
const TREES = [[486, 1, 0.9], [1060, 2, 0.86], [1424, 3, 0.8], [2316, 2, 0.98], [2378, 4, 0.72], [2912, 6, 0.9]];
const LAMPS = [345, 962, 1476, 2290, 2946, 3562, 3862, 4154, 4416, 4594], HUTS = [[3034, 0], [3166, 1]];
const AIRPORT = { id: 'france', name: 'AÉROPORT', gate: 'GATE 1 → HOME', roof: '#8D9DC8', colour: BLUE, sock: '#F08A7E' };

// Windows behind the merry-go-round and the market stay dark, or their light would shine through.
const FRONT = [[FRANCE.carouselX - 172, FRANCE.carouselX + 172, 300]], MARKET = HUTS.map(([x]) => [x - 62, x + 62, 138]);
const hidden = ({ x, y, w, h }, front) => front.some(([a, b, up]) => x < b && x + w > a && y + h > FRANCE.groundY - up);

export const franceLamps = (view) => LAMPS.map((x) => x - view.camera);
export function franceWindows(view, { season }) {
  const g = FRANCE.groundY, front = season === 'winter' ? [...FRONT, ...MARKET] : FRONT;
  return [
    ...airportWindows(FRANCE.gateX, g), ...hotelWindows(FRANCE.hotelX - 120, g),
    ...HOUSES.flatMap((h) => maisonWindows(h, g)).filter((w) => !hidden(w, front)),
    ...parisShopWindows('cafe', FRANCE.cafeX, g), ...parisShopWindows('bakery', FRANCE.bakeryX, g),
  ].map((w) => ({ ...w, x: w.x - view.camera })).filter((w) => w.x > -260 && w.x < view.width + 100);
}

// People out for a walk, each up and down their own stretch. Each can buy a bunch of lavender.
const WALKERS = [[7, 540], [19, 1450], [31, 1800], [37, 2150], [43, 2350], [53, 3100], [59, 3860], [67, 4290]];
export function walkersAt(t) {
  return WALKERS.map(([seed, home], i) => ({
    id: `walker${i}`, seed,
    x: home + Math.sin(t * 0.2 + i * 2.3) * 110,
    facing: Math.cos(t * 0.2 + i * 2.3) > 0 ? 1 : -1,
    hello: Math.min(1, Math.max(0, (Math.sin(t * 0.45 + i * 1.9) - 0.8) * 12)),
  }));
}

export function drawFrance(ctx, view, t, { season = 'summer', shower = 0, card = null } = {}) {
  const cam = view.camera, g = FRANCE.groundY, on = (x, w) => x - cam + w > -40 && x - cam - w < view.width + 40;
  drawSunset(ctx, view, { season, t });
  if (season === 'summer') for (const [i, [x, y, size]] of [[250, 150, 0.62], [560, 96, 0.44], [900, 176, 0.74]].entries()) { ctx.save(); ctx.translate(x - cam * 0.05 + 60 + Math.sin(t * 0.17 + i) * 26, y + Math.sin(t * 0.5 + i * 2) * 8); ctx.scale(size, size); balloon(ctx, i); ctx.restore(); }
  gulls(ctx, view, t);
  // Far-off Paris fades as you get close and the real city takes over.
  const paris = 420 - cam * 0.08, seen = Math.max(0, Math.min(1, (2300 - cam) / 700));
  drawPlains(ctx, view, g, season, () => { if (seen > 0) { ctx.save(); ctx.globalAlpha = seen; drawFarParis(ctx, paris, season); ctx.restore(); parisTwinkles(ctx, paris, t, seen); } });
  const edge = Math.max(0, Math.min(view.width, FRANCE.parisX - cam));
  if (edge > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, edge, view.height); ctx.clip(); parkPath(ctx, view, g, { season, shower, t }); ctx.restore(); }
  if (edge < view.width) { ctx.save(); ctx.beginPath(); ctx.rect(edge, 0, view.width - edge, view.height); ctx.clip(); cobbles(ctx, view, g, season); ctx.restore(); }
  ctx.save();
  ctx.translate(-cam, 0);
  countryside(ctx, view, t, season, on);
  city(ctx, t, season, on, card);
  ctx.restore();
}

function countryside(ctx, view, t, season, on) {
  const g = FRANCE.groundY, [from, to] = FRANCE.river, mid = (from + to) / 2;
  if (on(FRANCE.gateX, 170)) {
    aeroporto(ctx, FRANCE.gateX, g, t, season, AIRPORT);
    if (season === 'winter') snowCap(ctx, FRANCE.gateX - 142, g - 172, 284, 7, 21);
    flag(ctx, FRANCE.gateX - 116, g - 172, t);
  }
  if (on(mid, 260)) {
    river(ctx, FRANCE.river, g, view.height, t, season);
    for (const [x, seed, size] of [[from + 22, 8, 0.66], [from + 112, 10, 0.5], [to - 98, 12, 0.52], [to - 20, 14, 0.7]]) drawTree(ctx, x, g - 26, season, seed, t, size);
    bridgeWall(ctx, FRANCE.river, g, season); bridge(ctx, FRANCE.river, g, view.height, season);
  }
  for (const [x, seed, size] of TREES) if (on(x, 100)) drawTree(ctx, x, g - 4, season, seed, t, size);
  if (on(FRANCE.dockX, 120)) dock(ctx, FRANCE.dockX, g, t);
  if (on(FRANCE.benchX, 70)) bench(ctx, FRANCE.benchX, g, season);
  if (on(FRANCE.stallX, 130)) stall(ctx, FRANCE.stallX, g, season);
  if (on(FRANCE.fieldX, 380)) { lavender(ctx, FRANCE.field, g, t, season, view); if (season === 'spring' || season === 'summer') bees(ctx, FRANCE.field, g, t); signBoard(ctx, FRANCE.fieldX, g - 150, 'LAVANDE · PICK ME', { h: 27, colour: CREAM, ink: '#7A5AA8', post: 63 }); }
}

function city(ctx, t, season, on, card) {
  const g = FRANCE.groundY, winter = season === 'winter';
  // The garden under the tower, with trees along the back of it.
  for (const [x, seed, size] of [[4566, 1, 0.9], [4640, 4, 0.62], [4934, 6, 0.64], [5020, 3, 0.94], [5110, 8, 0.8]]) if (on(x, 100)) drawTree(ctx, x, g - 4, season, seed, t, size);
  for (const h of HOUSES) if (on(h.x + h.w / 2, h.w / 2 + 20)) maison(ctx, h, g, season);
  if (winter) for (const [x, kind] of HUTS) if (on(x, 70)) marketHut(ctx, x, g, kind);
  if (on(FRANCE.carouselX, 190)) carousel(ctx, FRANCE.carouselX, g, t, season);
  if (on(FRANCE.cafeX, 190)) parisShop(ctx, 'cafe', FRANCE.cafeX, g, season);
  if (on(FRANCE.bakeryX, 150)) parisShop(ctx, 'bakery', FRANCE.bakeryX, g, season);
  if (on(FRANCE.hotelX, 160)) { hotelFront(ctx, FRANCE.hotelX, g, 'Hôtel Lumière', '#8A86C8', '#F6E6D6'); if (winter) snowCap(ctx, FRANCE.hotelX - 130, g - 328, 260, 8, 31); }
  if (on(FRANCE.towerX, 220)) eiffel(ctx, FRANCE.towerX, g, season);
  for (const [x, w] of [[4590, 90], [4900, 90], [5000, 120], [5120, 120]]) if (on(x + w / 2, w / 2 + 10)) hedge(ctx, x, w, g, season);
  for (const [x, lemon] of [[2992, false], [4138, false]]) if (on(x, 40) && !(winter && x < 3200)) pot(ctx, x, g, season, lemon);
  if (on(FRANCE.cardsX, 80)) cardStand(ctx, FRANCE.cardsX, g, card);
}

function flag(ctx, x, y, t) {
  rr(ctx, x - 1.6, y - 56, 3.2, 58, 1.6, '#8C82A8'); dot(ctx, x, y - 57, 3.4, '#F6CE66');
  const wave = (q) => Math.sin(t * 3.4 - q * 0.12) * (q / 16);
  for (const [k, colour] of ['#6E93D6', '#FFFDF8', '#EE8080'].entries()) { ctx.fillStyle = colour; ctx.beginPath(); for (let q = k * 15; q <= k * 15 + 15; q += 5) ctx.lineTo(x + 2 + q, y - 53 + wave(q)); for (let q = k * 15 + 15; q >= k * 15; q -= 5) ctx.lineTo(x + 2 + q, y - 25 + wave(q)); ctx.closePath(); ctx.fill(); }
}

// What shines over everything: the tower's lights, the lanterns of the market, and in winter
// lights strung from lamp to lamp. No string crosses the postcard sign.
const STRINGS = [[2946, 178, 3100, 226], [3100, 226, 3208, 224], [3562, 178, 3862, 178], [3862, 178, 4154, 178], [4154, 178, 4416, 178]];
export function franceGlow(ctx, view, t, { season }) {
  const g = FRANCE.groundY, cam = view.camera, seen = (x, r) => x - cam > -r && x - cam < view.width + r;
  ctx.save();
  if (season === 'winter') {
    for (const [a, up, b, up2] of STRINGS) if (b > cam - 40 && a < cam + view.width + 40) twinkles(ctx, a - cam, g - up, b - cam, g - up2, t, 0.85);
    ctx.globalCompositeOperation = 'screen';
    for (const [x] of HUTS) if (seen(x, 160)) { halo(ctx, x - cam, g - 58, 92, '#FFBE70', 0.8); for (let k = 0; k < 6; k++) halo(ctx, x - cam - 52 + k * 21, g - 86 - Math.sin((k / 5) * Math.PI) * 40, 13, BULBS[k % 5], 0.55 + 0.4 * Math.sin(t * 3 + k * 2)); }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (seen(FRANCE.towerX, 260)) eiffelLights(ctx, FRANCE.towerX - cam, g, t, season);
  if (seen(FRANCE.carouselX, 260)) { ctx.globalCompositeOperation = 'screen'; halo(ctx, FRANCE.carouselX - cam, g - 110, 210, '#FFCB84', 0.42); }
  // Fireflies over the plains on the warm evenings.
  if (season !== 'winter' && cam < FRANCE.parisX) {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 14; i++) { const span = view.width + 160, x = (((i * 131 + Math.sin(t * 0.4 + i) * 60 - cam) % span) + span) % span - 80; if (x + cam < FRANCE.river[0]) halo(ctx, x, g - 36 + Math.sin(t * 0.7 + i * 2) * 34, 9, '#FFF0A0', 0.5 + 0.45 * Math.sin(t * 2.6 + i * 1.9)); }
  }
  ctx.restore();
}

// Nearer than the buildings: the lamps, the weather, and everyone out for an evening walk.
export function drawFrancePeople(ctx, view, t, { season, shower }) {
  const g = FRANCE.groundY, cam = view.camera;
  for (const x of LAMPS) if (x - cam > -60 && x - cam < view.width + 60) lampPost(ctx, x - cam, season);
  drawWeather(ctx, view, { season, shower, t });
  if (season === 'autumn' && Math.abs(FRANCE.towerX - cam - view.width / 2) < view.width) driftingLeaves(ctx, FRANCE.towerX - cam, g, t);
  for (const w of walkersAt(t)) {
    const x = w.x - cam; if (x < -90 || x > view.width + 90) continue;
    drawGroundShadow(ctx, x, g + 10, 24, 0.2);
    drawCharacter(ctx, lookFromSeed(w.seed), { x, y: g + 10, height: 180, facing: w.facing, pose: { phase: t * 6, walk: 0.8, breath: t } });
    if (w.hello > 0) speech(ctx, x + 42, g - 196, 'Bonjour!', w.hello, 84);
  }
}
// A long ribbon of leaves blowing round the tower.
function driftingLeaves(ctx, x, g, t) {
  for (let i = 0; i < 44; i++) {
    const f = (t * 0.045 + i * 0.0618 * 3.7) % 1, a = f * 9 + i * 0.3, wide = 70 + TOWER_AT(1 - f) * 0.9;
    ctx.save(); ctx.globalAlpha = Math.sin(f * Math.PI) * 0.95; ctx.translate(x + Math.sin(a) * wide + (f - 0.5) * 120, g - 430 + f * 420 + Math.cos(a * 1.4) * 16); ctx.rotate(t * 1.4 + i); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.9 + i)));
    ctx.fillStyle = ['#E77F45', '#F6A94E', '#FCD072', '#D9604A'][i % 4]; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-1, -7, 8, 0); ctx.quadraticCurveTo(-1, 7, -8, 0); ctx.fill(); ctx.restore();
  }
}
