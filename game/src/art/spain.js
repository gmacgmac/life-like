// Spain (D128), painted soft and following the seasons in its own way (D151): a long beach with a
// little airport, a churros stall, palm trees, places to build sandcastles and to swim, then
// through an arch a white town square with a café, a postcard stand, flamenco dancers and a hotel.
// Its winter is `mild`: fairy lights and a campfire, and never any snow. The coast is in
// spaincoast.js and the town's buildings in spainhouses.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront, hotelWindows } from './hotel.js';
import { signBoard, BLUE, CREAM, RED } from './sign.js';
import { lampPost } from './street.js';
import { drawSea, drawSand, HORIZON } from './coast.js';
import { beachBall, bonfire, bonfireGlow, kite, parasol, picnic, sandcastle, windbreak } from './beach.js';
import { gulls } from './seaside.js';
import { drawSky, drawTree, drawWeather, halo, lampsLit, leafBall } from './scenery.js';
import { drawSpanishHills, drawSurf, nearSand, palm, palmLights, plaza, sparkle } from './spaincoast.js';
import { arch, cafe, cafeTables, cafeWindows, casa, casaWindows } from './spainhouses.js';
import { aeroporto, pot, airportWindows } from './italyhouses.js';
import { BULBS, cardStand, speech, twinkles } from './abroad.js';
import { drawGroundShadow } from './effects.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';

export const SPAIN = {
  groundY: 452,
  width: 4720,
  gateX: 200,        // the airport: the flight home
  churrosX: 640,
  castles: [{ id: 'castle1', x: 980 }, { id: 'castle2', x: 1330 }, { id: 'castle3', x: 1790 }],
  swimX: 1620,
  beachEnd: 2460,    // where the sand gives way to the town's paving, under the arch
  cafeX: 2900,
  cardsX: 3120,      // the postcard stand (D151)
  flamencoX: 3560,
  hotelX: 4010,      // Hotel Sol (D130)
  oranges: [{ id: 'orange1', x: 2680 }, { id: 'orange2', x: 3280 }, { id: 'orange3', x: 3820 }, { id: 'orange4', x: 4210 }, { id: 'orange5', x: 4400 }],
};

// The mobile home (homes.js) has the beach from 2010 to 2370 to itself.
const PALMS = [385, 800, 1212, 1752], LIFEGUARD = 1465, CAMPFIRE = 1105, BEACH = 436;
const HOUSES = [
  { x: 2596, w: 166, floors: 2, i: 0 }, { x: 3038, w: 164, floors: 3, i: 1 }, { x: 3206, w: 152, floors: 2, i: 2 }, { x: 3362, w: 170, floors: 3, i: 3 },
  { x: 3536, w: 160, floors: 2, i: 4 }, { x: 3700, w: 174, floors: 3, i: 5 }, { x: 4150, w: 164, floors: 2, i: 6 }, { x: 4318, w: 152, floors: 3, i: 7 },
];
const LAMPS = [345, 735, 1550, 2384, 2764, 3036, 3206, 3884, 4142, 4312, 4484], STAGE = { l: SPAIN.flamencoX - 214, r: SPAIN.flamencoX + 214, h: 236 };
const AIRPORT = { id: 'spain', name: 'AEROPUERTO', gate: 'GATE 1 → HOME', roof: '#F0B45E', colour: RED, sock: '#F6C445' };
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };

// What stands in front of the houses: [left, right, how high it goes, how low]. A window behind one
// of these stays dark, or its light would shine straight through.
const FRONT = [...SPAIN.oranges.map(({ x }) => [x - 54, x + 54, 202, 88]), [SPAIN.cardsX - 54, SPAIN.cardsX + 54, 174, 0]];
const hidden = ({ x, y, w, h }) => FRONT.some(([a, b, up, low]) => x < b && x + w > a && y < SPAIN.groundY - low && y + h > SPAIN.groundY - up);

export const spainLamps = (view) => LAMPS.map((x) => x - view.camera);
export function spainWindows(view, { vanOpen }) {
  const g = SPAIN.groundY, cam = view.camera;
  return [
    ...airportWindows(SPAIN.gateX, g), ...hotelWindows(SPAIN.hotelX - 120, g),
    ...[...HOUSES.flatMap((h) => casaWindows(h, g)), ...cafeWindows(SPAIN.cafeX, g).slice(vanOpen ? 0 : 2)].filter((w) => !hidden(w)),
  ].map((w) => ({ ...w, x: w.x - cam })).filter((w) => w.x > -260 && w.x < view.width + 100);
}

// `built` and `picked` are the ids of today's sandcastles and picked orange trees.
export function drawSpain(ctx, view, t, { open = true, built = [], picked = [], season = 'summer', time = 12 * 60, shower = 0, card = null } = {}) {
  const cam = view.camera, g = SPAIN.groundY, air = { season, time, shower, t }, on = (x, w) => x - cam + w > -40 && x - cam - w < view.width + 40;
  drawSky(ctx, view, HORIZON + 40, air);
  drawSea(ctx, view, air, drawSpanishHills);
  if (season === 'summer') sparkle(ctx, view, t);
  if (season === 'autumn') drawSurf(ctx, view, t, time > 7 * 60 && time < 20 * 60);
  drawSand(ctx, view, g, air);
  gulls(ctx, view, t);
  // The beach stops and the square starts under the arch.
  const edge = Math.max(0, Math.min(view.width, SPAIN.beachEnd - cam));
  if (edge > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, edge, view.height); ctx.clip(); nearSand(ctx, view, g, season); ctx.restore(); }
  if (edge < view.width) { ctx.save(); ctx.beginPath(); ctx.rect(edge, 0, view.width - edge, view.height); ctx.clip(); plaza(ctx, view, g, season); ctx.restore(); }
  ctx.save();
  ctx.translate(-cam, 0);
  if (on(SPAIN.beachEnd, 60)) step(ctx, SPAIN.beachEnd, g, view.height);
  if (on(SPAIN.gateX, 170)) aeroporto(ctx, SPAIN.gateX, g, t, season, AIRPORT);
  for (const x of PALMS) if (on(x, 130)) palm(ctx, x, BEACH + 8, t);
  if (on(486, 80)) boat(ctx, 486, BEACH + 8);
  if (on(LIFEGUARD, 60)) lifeguard(ctx, LIFEGUARD, BEACH + 10, season);
  beach(ctx, season, t, on);
  if (on(SPAIN.churrosX, 110)) churros(ctx, SPAIN.churrosX, t, season, open);
  if (on(SPAIN.swimX + 60, 70)) swimFlag(ctx, SPAIN.swimX + 60, t);   // beside you, not through you, as you swim
  for (const c of SPAIN.castles) if (on(c.x, 60)) { if (built.includes(c.id)) sandcastle(ctx, c.x, g + 42, season, t); else bucket(ctx, c.x, g + 42); }
  town(ctx, view, t, { on, season, open, picked, card });
  ctx.restore();
  // Autumn's low golden sun, gone by the time the lamps come on.
  const gold = season === 'autumn' ? 1 - lampsLit(time) : 0;
  if (gold > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = fade(ctx, 0, 0, view.width * 0.4, view.height, alpha('#FFC45E', 0.5 * gold), alpha('#FF9E4A', 0.24 * gold)); ctx.fillRect(0, 0, view.width, view.height); ctx.restore(); }
}

function town(ctx, view, t, { on, season, open, picked, card }) {
  const g = SPAIN.groundY;
  for (let x = 4470; x < SPAIN.width + 700; x += 120) if (on(x + 60, 70)) balustrade(ctx, x, g);
  if (on(4612, 120)) drawTree(ctx, 4612, g + 2, season, 1, t, 0.94);
  for (const h of HOUSES) if (on(h.x + h.w / 2, h.w / 2 + 20)) casa(ctx, h, g, season);
  if (on(SPAIN.cafeX, 170)) { cafe(ctx, SPAIN.cafeX, g, season, open); cafeTables(ctx, SPAIN.cafeX, g + 4, t, open); }
  if (on(SPAIN.hotelX, 160)) hotelFront(ctx, SPAIN.hotelX, g, 'Hotel Sol', '#EFA64C', '#FFFBF2');
  if (on(SPAIN.beachEnd + 42, 110)) arch(ctx, SPAIN.beachEnd + 42, g, season);
  for (const [x, lemon] of [[2752, false], [3052, false], [3872, false], [4156, true], [4478, false], [4700, true]]) if (on(x, 40)) pot(ctx, x, g, season, lemon);
  if (on(SPAIN.flamencoX, 240)) stage(ctx, t, season);
  for (const o of SPAIN.oranges) if (on(o.x, 80)) orangeTree(ctx, o.x, g, season, !picked.includes(o.id));
  if (on(SPAIN.cardsX, 80)) cardStand(ctx, SPAIN.cardsX, g, card);
}

// What is out on the beach. Everything stands on BEACH, just behind where you walk.
function beach(ctx, season, t, on) {
  const things = {
    summer: [[900, () => parasol(ctx, 900, BEACH, t, '#F08F7E', 2)], [1105, () => parasol(ctx, 1105, BEACH, t, '#F2BE4E', 3)], [1010, () => beachBall(ctx, 1010, BEACH + 4)], [1880, () => parasol(ctx, 1880, BEACH, t, '#74C2B4', 4)], [1840, () => beachBall(ctx, 1836, BEACH + 6)]],
    spring: [[900, () => kite(ctx, 890, BEACH, t, '#F58FA6', '#FFD36E')], [CAMPFIRE, () => picnic(ctx, CAMPFIRE, BEACH)], [1300, () => kite(ctx, 1290, BEACH, t + 6, '#8FD6B4', '#FFF0B0')], [1860, () => kite(ctx, 1860, BEACH, t + 11, '#7FC4E8', '#F7A6C2')]],
    autumn: [[900, () => boards(ctx, 900, BEACH)], [CAMPFIRE, () => windbreak(ctx, CAMPFIRE, BEACH)], [1880, () => boards(ctx, 1880, BEACH)]],
    mild: [[CAMPFIRE, () => bonfire(ctx, CAMPFIRE, BEACH, t)]],
  };
  for (const [x, draw] of things[season]) if (on(x, 130)) draw();
}

// What shines once the evening is laid over everything: winter's fairy lights and campfire,
// autumn's paper lanterns over the square, and the churros stall and the arch all year.
// There is no string between the lamps at 3036 and 3206: it would hang across the postcard sign.
const STRINGS = [[2590, 236, 2764, 180], [3206, 178, STAGE.l, STAGE.h], [STAGE.l, STAGE.h, SPAIN.flamencoX, STAGE.h - 4], [SPAIN.flamencoX, STAGE.h - 4, STAGE.r, STAGE.h], [STAGE.r, STAGE.h, 3884, 180], [4142, 180, 4312, 178], [4312, 178, 4484, 180]];
export function spainGlow(ctx, view, t, { season, time }) {
  const g = SPAIN.groundY, cam = view.camera, lit = lampsLit(time), seen = (x, r) => x - cam > -r && x - cam < view.width + r;
  ctx.save();
  for (const [a, up, b, up2] of STRINGS) if (b > cam - 40 && a < cam + view.width + 40) {
    if (season === 'mild') twinkles(ctx, a - cam, g - up, b - cam, g - up2, t, lit);
    else if (season === 'autumn') lanterns(ctx, a - cam, g - up, b - cam, g - up2, t, lit);
  }
  if (season === 'mild') {
    for (const x of PALMS) if (seen(x, 160)) palmLights(ctx, x - cam, BEACH + 8, t, lit, BULBS);
    if (seen(CAMPFIRE, 260)) bonfireGlow(ctx, CAMPFIRE - cam, BEACH, t, time);
  }
  if (lit > 0) {
    ctx.globalCompositeOperation = 'screen';
    if (seen(SPAIN.beachEnd + 42, 130)) halo(ctx, SPAIN.beachEnd + 42 - cam, g - 120, 110, '#FFC77E', 0.5 * lit);
    if (seen(SPAIN.flamencoX, 460)) for (const s of [-1, 1]) halo(ctx, SPAIN.flamencoX + s * 110 - cam, g - 40, 170, '#FFB878', 0.34 * lit);
  }
  ctx.restore();
}

// Paper lanterns: round ones and long ones, swinging a little on their string.
const PAPER = ['#F7A08E', '#FFD66E', '#9BD8B8', '#F6A6C4', '#A9BDF2'];
function lanterns(ctx, a, y, b, y2, t, lit) {
  line(ctx, 'rgba(120,104,130,0.7)', 1.6, (p) => { p.moveTo(a, y); p.quadraticCurveTo((a + b) / 2, (y + y2) / 2 + 40, b, y2); });
  const n = Math.max(3, Math.round((b - a) / 44));
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, x = a + (b - a) * f, top = y + (y2 - y) * f + f * (1 - f) * 80, colour = PAPER[i % 5], long = i % 2, wide = long ? 9 : 12, tall = long ? 15 : 12;
    if (lit > 0) { ctx.globalCompositeOperation = 'screen'; halo(ctx, x, top + 6 + tall, 46, colour, 0.75 * lit); ctx.globalCompositeOperation = 'source-over'; }
    ctx.save(); ctx.translate(x, top); ctx.rotate(Math.sin(t * 1.3 + i * 1.4) * 0.09);
    ctx.fillStyle = fade(ctx, 0, 4, 0, 6 + tall * 2, lighter(colour, 0.35 + 0.3 * lit), lighter(colour, 0.55 * lit)); ctx.beginPath(); ctx.ellipse(0, 6 + tall, wide, tall, 0, 0, Math.PI * 2); ctx.fill();
    for (const k of [-0.5, 0, 0.5]) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 6 + tall, Math.abs(k) * wide * 1.1 + 0.4, tall, 0, 0, Math.PI * 2); ctx.stroke(); }
    rr(ctx, -4.5, 3, 9, 4, 1.6, '#E9A27E'); rr(ctx, -4.5, 5 + tall * 2, 9, 3.4, 1.6, '#E9A27E'); line(ctx, '#E9A27E', 1.3, (p) => { p.moveTo(0, 8 + tall * 2); p.lineTo(0, 15 + tall * 2); });
    ctx.restore();
  }
}

// Nearer than the buildings: the lamps, the weather, the flamenco, and people out for a walk who
// call hello the Spanish way. There are fewer of them late at night.
export function drawSpainPeople(ctx, view, t, { season, time, shower }) {
  const g = SPAIN.groundY, cam = view.camera;
  for (const x of LAMPS) if (x - cam > -60 && x - cam < view.width + 60) lampPost(ctx, x - cam, season);
  drawWeather(ctx, view, { season, shower, t });
  if (Math.abs(SPAIN.flamencoX - cam - view.width / 2) < view.width / 2 + 260) flamenco(ctx, SPAIN.flamencoX - cam, t);
  for (const [i, [seed, home]] of [[5, 560], [41, 2650], [29, 2060], [67, 4260], [17, 1230], [53, 3060]].slice(0, time > 21 * 60 ? 3 : 6).entries()) {
    const x = home + Math.sin(t * 0.22 + i * 2.1) * 130 - cam;
    if (x < -90 || x > view.width + 90) continue;
    drawGroundShadow(ctx, x, g + 10, 24, 0.2);
    drawCharacter(ctx, lookFromSeed(seed), { x, y: g + 10, height: 180, facing: Math.cos(t * 0.22 + i * 2.1) > 0 ? 1 : -1, pose: { phase: t * 6, walk: 0.8, breath: t } });
    const say = Math.sin(t * 0.5 + i * 1.7);
    if (say > 0.8) speech(ctx, x + 36, g - 196, '¡Hola!', Math.min(1, (say - 0.8) * 12));
  }
}

// The stage in the square: low boards, a pole at each end, and flags along the front in the warm
// months. In autumn and winter lanterns or lights hang from the poles instead (`STRINGS`).
function stage(ctx, t, season) {
  const g = SPAIN.groundY, { l, r, h } = STAGE, w = r - l;
  sprite(ctx, `spain-stage-${season}`, l - 16, g - h - 14, w + 32, h + 34, (c) => {
    c.translate(16, h + 14);
    dot(c, w / 2, 14, w * 0.52, alpha(SHADOW, 0.26), 5);
    for (const x of [0, w]) { rr(c, x - 3.5, -h, 7, h + 2, 3, fade(c, x - 3.5, 0, x + 3.5, 0, '#F2D2AE', '#B98F7E')); ball(c, x, -h - 3, 6, '#F6CE66'); }
    rr(c, -8, -5, w + 16, 19, 6, fade(c, 0, -5, 0, 14, '#E9A988', '#C27F72')); rr(c, -10, -8, w + 20, 8, 4, fade(c, 0, -8, 0, 0, '#F9D3B0', '#E2AC8A'));
    for (let x = 16; x < w; x += 30) rr(c, x, -7, 1.3, 6, 0.6, alpha(SHADOW, 0.2));
    for (let k = 0; k * 22 < w; k++) { c.fillStyle = ['#FFF6EA', '#F8CD6C', '#F6A294'][k % 3]; c.beginPath(); c.arc(k * 22 + 8, 3, 7.4, 0, Math.PI); c.fill(); }
  });
  if (season === 'spring' || season === 'summer') for (const half of [0, 1]) {
    const a = l + half * (w / 2), b = a + w / 2, y = (f) => g - h + Math.sin(f * Math.PI) * 26;
    line(ctx, '#C9A892', 1.5, (p) => { p.moveTo(a, g - h); p.quadraticCurveTo((a + b) / 2, g - h + 52, b, g - h); });
    for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, x = a + (b - a) * f; ctx.fillStyle = ['#F6A294', '#FBD679', '#FFFAF0', '#9BD3BE', '#A9C8EE'][(i + half) % 5]; ctx.beginPath(); ctx.moveTo(x - 9, y(f) - 1); ctx.lineTo(x + 9, y(f) - 1); ctx.quadraticCurveTo(x + 4, y(f) + 10, x + Math.sin(t * 3 + i) * 2.6, y(f) + 19); ctx.quadraticCurveTo(x - 4, y(f) + 10, x - 9, y(f) - 1); ctx.fill(); }
  }
}

// Two dancers in long frilly dresses and a guitarist, with room for you in the middle.
function flamenco(ctx, x, t) {
  const g = SPAIN.groundY - 6, player = x - 168;
  drawCharacter(ctx, { ...lookFromSeed(61), topColour: 'white' }, { x: player, y: g, height: 172, facing: 1, pose: { breath: t }, busy: true });
  // The guitar, strummed.
  ctx.save(); ctx.translate(player + 10, g - 78); ctx.rotate(-0.42 + Math.sin(t * 2) * 0.02);
  rr(ctx, 12, -3.4, 46, 6, 2, '#A9786A'); rr(ctx, 56, -5, 12, 9, 3, '#8E6468');
  ball(ctx, -9, 0, 16, '#EDB273'); ball(ctx, 10, 0, 12, '#EDB273'); dot(ctx, 3, 0, 5.4, '#8E6468'); for (const d of [-1.4, 0, 1.4]) line(ctx, 'rgba(255,255,255,0.75)', 0.7, (p) => { p.moveTo(-14, d); p.lineTo(56, d); });
  ctx.restore();
  ball(ctx, player + 6 + Math.sin(t * 8) * 4, g - 78 + Math.cos(t * 8) * 4, 5, '#E9B48E');
  // Notes float up from it.
  for (let i = 0; i < 3; i++) { const f = (t * 0.3 + i / 3) % 1, nx = player + 34 + i * 12 + Math.sin(f * 6 + i) * 9, ny = g - 128 - f * 74; ctx.globalAlpha = Math.sin(f * Math.PI); dot(ctx, nx, ny, 4.4, ['#F08F7E', '#8FA6E2', '#76C2AE'][i], 3.4); rr(ctx, nx + 2.8, ny - 15, 1.8, 15, 0.9, ['#F08F7E', '#8FA6E2', '#76C2AE'][i]); ctx.globalAlpha = 1; }
  for (const [i, [dx, off, dress]] of [[82, 0, '#EE7F7A'], [166, 1.5, '#8E9FE0']].entries()) {
    const at = x + dx + Math.sin(t * 2 + off) * 9, swing = Math.sin(t * 5 + off) * 7, way = Math.sin(t * 1.5 + off) > 0 ? 1 : -1;
    drawCharacter(ctx, { ...lookFromSeed(71 + i * 4), topColour: i ? 'blue' : 'red' }, { x: at, y: g, height: 180, facing: way, pose: { phase: t * 5 + off, walk: 0.3, breath: t, dance: 1 }, mood: 'glad' });
    // Three rows of frills, each wider than the last, swinging behind the dancer's hips.
    for (let row = 2; row >= 0; row--) {
      const y = g - 74 + row * 22, wide = 21 + row * 9, lean = swing * (row + 1) * 0.36;
      ctx.fillStyle = fade(ctx, at - wide, 0, at + wide, 0, lighter(dress, 0.35), dress, darker(dress, 0.18)); ctx.beginPath(); ctx.moveTo(at - 14 - row * 6 + lean * 0.5, y - 6); ctx.lineTo(at + 14 + row * 6 + lean * 0.5, y - 6); ctx.lineTo(at + wide + lean, y + 17);
      for (let k = 0; k < 5; k++) { const f = 1 - (k + 0.5) / 2.5, e = 1 - (k + 1) / 2.5; ctx.quadraticCurveTo(at + wide * f + lean, y + 26, at + wide * e + lean, y + 17); } ctx.closePath(); ctx.fill();
      for (let k = 0; k < 4 + row; k++) dot(ctx, at - wide * 0.72 + (k * wide * 1.44) / (3 + row) + lean * 0.8, y + 6 + (k % 2) * 5, 2, 'rgba(255,255,255,0.85)');
      line(ctx, 'rgba(255,255,255,0.7)', 1.8, (p) => { p.moveTo(at - wide + lean, y + 17); for (let k = 0; k < 5; k++) p.quadraticCurveTo(at + wide * ((k + 0.5) / 2.5 - 1) + lean, y + 26, at + wide * ((k + 1) / 2.5 - 1) + lean, y + 17); });
    }
  }
  const shout = Math.sin(t * 0.8);
  if (shout > 0.4) speech(ctx, x + 118, g - 224, '¡Olé!', Math.min(1, (shout - 0.4) * 6));
}

// Orange trees in tiled tubs. In spring white blossom comes out among the fruit, as it really does.
function orangeTree(ctx, x, g, season, ripe) {
  sprite(ctx, `spain-orange-${season}-${ripe}`, x - 70, g - 212, 140, 220, (c) => {
    c.translate(70, 212);
    dot(c, 0, 1, 40, alpha(SHADOW, 0.28), 5);
    rr(c, -5.5, -104, 11, 86, 4, fade(c, -5, 0, 6, 0, '#C9A088', '#8E6C66'));
    const next = scatter(203), leaf = season === 'autumn' ? ['#6FA06C', '#98BE7C', '#D3DD94'] : ['#63A578', '#8AC68A', '#C6E6A4'];
    for (const [dx, dy, r] of [[-22, -128, 31], [23, -130, 32], [0, -120, 30], [-12, -162, 32], [16, -164, 31], [2, -146, 34]]) leafBall(c, dx, dy, r, leaf, next, 40);
    if (season === 'spring') for (let i = 0; i < 34; i++) { const a = next() * 6.3, d = Math.sqrt(next()) * 48, bx = Math.cos(a) * d, by = -144 + Math.sin(a) * d * 0.94; for (let k = 0; k < 5; k++) dot(c, bx + Math.cos(k * 1.257) * 2.6, by + Math.sin(k * 1.257) * 2.6, 2.1, '#FFFFFF'); dot(c, bx, by, 1.4, '#FFE08A'); }
    for (const [dx, dy] of ripe ? [[-31, -128], [20, -158], [28, -120], [-8, -176], [0, -128], [-26, -158], [36, -146]] : [[28, -120]]) { ball(c, dx, dy, 7.4, '#F7A04A'); dot(c, dx + 1, dy - 7, 2.6, '#7DB97A', 1.6); }
    c.fillStyle = fade(c, -30, 0, 30, 0, '#FFFFFF', '#F4ECF2', '#D9CEDC'); c.beginPath(); c.moveTo(-30, -26); c.lineTo(30, -26); c.lineTo(25, 1); c.lineTo(-25, 1); c.closePath(); c.fill();
    for (let k = 0; k < 5; k++) { const mx = -20 + k * 10; c.fillStyle = k % 2 ? '#F4C66E' : '#7FB4DE'; c.beginPath(); c.moveTo(mx, -20); c.lineTo(mx + 5, -13); c.lineTo(mx, -6); c.lineTo(mx - 5, -13); c.closePath(); c.fill(); }
    rr(c, -33, -30, 66, 7, 3.5, fade(c, -33, 0, 33, 0, '#A5CFEE', '#6FA8D8'));
  });
}

// The churros stall: striped roof, a tall churro on top, and the seller behind the counter. At
// night the shutter is down.
function churros(ctx, x, t, season, open) {
  const g = SPAIN.groundY;
  if (open) {
    rr(ctx, x - 70, g - 152, 140, 80, 4, fade(ctx, 0, g - 152, 0, g - 72, '#B98F9E', '#D9B0A6'));
    ctx.save(); ctx.beginPath(); ctx.rect(x - 68, g - 152, 136, 78); ctx.clip(); drawCharacter(ctx, { ...lookFromSeed(47), topColour: 'mustard' }, { x: x - 20, y: g + 32, height: 176, facing: 1, pose: { breath: t }, busy: true }); ctx.restore();
  }
  sprite(ctx, `spain-churros-${open}-${season}`, x - 110, g - 232, 220, 242, (c) => {
    c.translate(110, 232);
    dot(c, 0, 0, 86, alpha(SHADOW, 0.3), 6);
    for (const s of [-1, 1]) rr(c, s * 71 - 3.5, -156, 7, 90, 3, fade(c, s * 71 - 3, 0, s * 71 + 3, 0, '#FFF6E8', '#D3AE98'));
    if (!open) { rr(c, -68, -150, 136, 76, 5, fade(c, 0, -150, 0, -74, '#FFF6EA', '#E9D3CC')); for (let k = 1; k < 9; k++) rr(c, -64, -150 + k * 8, 128, 1.6, 0.8, alpha(SHADOW, 0.17)); }
    rr(c, -78, -76, 156, 64, 13, fade(c, -78, 0, 78, 0, '#FFFFFF', '#FFF3DF', '#EFD9D2'));
    c.save(); rr(c, -78, -76, 156, 64, 13); c.clip(); for (let k = 0; k < 12; k++) dot(c, -72 + k * 14, -12, 7.6, k % 2 ? '#F6C75A' : '#F08F7E', 11); c.restore();
    for (const wx of [-48, 48]) { ball(c, wx, -12, 14, '#A9786A'); dot(c, wx, -12, 7, '#FFF3DF'); dot(c, wx, -12, 2.6, '#F08F7E'); }
    rr(c, -84, -83, 168, 10, 5, fade(c, 0, -83, 0, -73, '#F7CFA6', '#DDA284'));
    if (open) {
      // A pot of chocolate, and paper cones full of churros.
      rr(c, 44, -99, 20, 17, [3, 3, 7, 7], '#8FC3DC'); dot(c, 54, -99, 10, '#7E5348', 3);
      for (const px of [14, 32]) { for (const d of [-4, 0, 4]) line(c, d ? '#E2A561' : '#EDB878', 4, (p) => { p.moveTo(px + d * 0.5, -88); p.lineTo(px + d, -110 - (d ? 0 : 4)); }); c.fillStyle = '#FFFDF6'; c.beginPath(); c.moveTo(px - 8, -101); c.lineTo(px + 8, -101); c.lineTo(px + 3, -82); c.lineTo(px - 3, -82); c.closePath(); c.fill(); }
    }
    for (let k = 0; k < 8; k++) { const stripe = k % 2 ? '#FFFBF2' : k % 4 ? '#F6C75A' : '#F08F7E', a = -92 + k * 23; c.fillStyle = fade(c, 0, -184, 0, -146, lighter(stripe, 0.3), stripe); c.beginPath(); c.moveTo(a * 0.86, -184); c.lineTo((a + 23) * 0.86, -184); c.lineTo(a + 23, -154); c.arc(a + 11.5, -154, 11.5, 0, Math.PI); c.closePath(); c.fill(); }
    rr(c, -82, -188, 164, 7, 3.5, '#E9A27E');
    // The churro on the roof, bent round like a horseshoe.
    for (const [colour, width] of [['#C98A5C', 13], ['#EDB878', 10], ['rgba(255,240,206,0.7)', 2.4]]) line(c, colour, width, (p) => { p.moveTo(-15, -192); p.bezierCurveTo(-24, -232, 24, -232, 15, -192); });
  });
  signBoard(ctx, x, g - 64, open ? 'CHURROS €2' : 'CERRADO', { h: 24, size: 13, colour: CREAM, ink: RED });
}

// The red and yellow flag that says it is safe to swim here.
function swimFlag(ctx, x, t) {
  const g = SPAIN.groundY, y = (q) => Math.sin(t * 4 + q * 0.09) * (q / 14);
  dot(ctx, x, g, 13, alpha(SHADOW, 0.26), 3);
  rr(ctx, x - 2.5, g - 166, 5, 166, 2.5, fade(ctx, x - 2, 0, x + 3, 0, '#FFF6E8', '#C9A892')); ball(ctx, x, g - 168, 5, '#F6CE66');
  for (const [k, colour] of [[0, '#F08072'], [1, '#FBD267']]) {
    const top = g - 160 + k * 16; ctx.fillStyle = fade(ctx, x, 0, x + 56, 0, lighter(colour, 0.25), colour); ctx.beginPath(); ctx.moveTo(x + 2, top); for (let q = 0; q <= 54; q += 6) ctx.lineTo(x + 2 + q, top + y(q)); for (let q = 54; q >= 0; q -= 6) ctx.lineTo(x + 2 + q, top + 16.5 + y(q)); ctx.closePath(); ctx.fill();
  }
  signBoard(ctx, x, g - 66, 'SWIM', { w: 74, colour: CREAM, ink: BLUE });
}

// A sandcastle spot waiting for you: a bucket, a spade and a little heap of sand.
function bucket(ctx, x, y) {
  sprite(ctx, 'spain-bucket', x - 34, y - 38, 72, 46, (c) => {
    c.translate(34, 38);
    dot(c, 2, 1, 28, alpha(SHADOW, 0.24), 5); c.fillStyle = fade(c, 0, -12, 0, 3, '#FFEBC0', '#E9C48E'); c.beginPath(); c.moveTo(-28, 2); c.quadraticCurveTo(-14, -14, 2, 1); c.closePath(); c.fill();
    line(c, '#FFFBF2', 2, (p) => p.arc(4, -23, 12, Math.PI, 0));
    c.fillStyle = fade(c, -10, 0, 18, 0, '#F9B3A6', '#F08072', '#D26A66'); c.beginPath(); c.moveTo(-10, -24); c.lineTo(18, -24); c.lineTo(14, 1); c.quadraticCurveTo(4, 4, -6, 1); c.closePath(); c.fill(); rr(c, -12, -27, 32, 6, 3, '#FBC6BA');
    c.save(); c.translate(28, 0); c.rotate(0.24); rr(c, -1.8, -30, 3.6, 22, 1.8, '#F6CE66'); rr(c, -5.5, -33, 11, 5, 2.5, '#F6CE66'); rr(c, -5.5, -11, 11, 14, [2, 2, 6, 6], '#7FB9DE'); c.restore();
  });
}

function lifeguard(ctx, x, y, season) {
  sprite(ctx, 'spain-lifeguard', x - 60, y - 196, 120, 204, (c) => {
    c.translate(60, 196);
    dot(c, 0, 1, 42, alpha(SHADOW, 0.26), 5);
    for (const s of [-1, 1]) line(c, '#E9D3C4', 7, (p) => { p.moveTo(s * 34, 0); p.lineTo(s * 24, -110); }); for (const k of [0, 1, 2, 3]) rr(c, -31 + k * 1.6, -22 - k * 24, 62 - k * 3.2, 5, 2.5, '#FFF9EE');
    line(c, '#E9D3C4', 4, (p) => { p.moveTo(-30, -44); p.lineTo(27, -92); });
    rr(c, -42, -116, 84, 9, 4.5, fade(c, 0, -116, 0, -107, '#FFFBF2', '#DCC6BE'));
    rr(c, -35, -168, 70, 54, [8, 8, 2, 2], fade(c, -35, 0, 35, 0, '#F9AFA2', '#F08072', '#D86E68')); for (let k = 1; k < 5; k++) rr(c, -35 + k * 14, -166, 1.5, 50, 0.7, 'rgba(255,255,255,0.3)');
    rr(c, -5.5, -158, 11, 32, 3, '#FFFDF6'); rr(c, -16, -147.5, 32, 11, 3, '#FFFDF6');
    c.fillStyle = fade(c, 0, -190, 0, -166, '#FFFDF6', '#EBDDE6'); c.beginPath(); c.moveTo(-45, -165); c.quadraticCurveTo(0, -200, 45, -165); c.closePath(); c.fill();
    c.strokeStyle = '#F6CE66'; c.lineWidth = 6; c.beginPath(); c.arc(33, -92, 10, 0, Math.PI * 2); c.stroke();
  });
}

// A little fishing boat pulled up on the sand.
function boat(ctx, x, y) {
  sprite(ctx, 'spain-boat', x - 74, y - 60, 148, 68, (c) => {
    c.translate(74, 60);
    dot(c, 0, 1, 62, alpha(SHADOW, 0.28), 5);
    line(c, '#D9A98A', 4, (p) => { p.moveTo(-34, -36); p.lineTo(30, -54); }); dot(c, 32, -54, 7, '#E9BE9A', 3.4);
    c.fillStyle = fade(c, 0, -38, 0, 2, '#8CC6E8', '#5A9CCB'); c.beginPath(); c.moveTo(-66, -40); c.quadraticCurveTo(0, -22, 66, -40); c.quadraticCurveTo(54, -4, 36, 0); c.lineTo(-36, 0); c.quadraticCurveTo(-54, -4, -66, -40); c.closePath(); c.fill();
    line(c, '#FFFBF2', 5, (p) => { p.moveTo(-65, -38); p.quadraticCurveTo(0, -20, 65, -38); }); line(c, '#F4A08E', 4, (p) => { p.moveTo(-58, -26); p.quadraticCurveTo(0, -10, 58, -26); });
    for (const s of [-1, 1]) { dot(c, s * 47, -22, 5, '#FFFFFF'); dot(c, s * 47 + 1, -21.6, 2.4, '#5A5276'); }
  });
}

// Surfboards stood up in the sand while their owners have a rest.
function boards(ctx, x, y) {
  sprite(ctx, 'spain-boards', x - 50, y - 122, 100, 128, (c) => {
    c.translate(50, 122);
    dot(c, 0, 1, 40, alpha(SHADOW, 0.24), 4);
    for (const [dx, tilt, colour, band] of [[-25, -0.09, '#F6A294', '#FFFBF2'], [1, 0.02, '#FFE08A', '#76C2AE'], [27, 0.1, '#9BD3E8', '#F58FA6']]) {
      c.save(); c.translate(dx, 0); c.rotate(tilt); c.beginPath(); c.moveTo(0, -112); c.bezierCurveTo(17, -84, 14, -20, 8, 0); c.lineTo(-8, 0); c.bezierCurveTo(-14, -20, -17, -84, 0, -112); c.closePath(); c.fillStyle = fade(c, -13, 0, 13, 0, lighter(colour, 0.4), colour, darker(colour, 0.12)); c.fill(); c.clip();
      rr(c, -16, -72, 32, 9, 0, band); rr(c, -16, -58, 32, 4, 0, band); rr(c, -0.8, -112, 1.6, 112, 0.8, 'rgba(255,255,255,0.6)'); c.restore();
    }
    dot(c, 0, 1, 42, '#F3D9AC', 4.5);
  });
}

// The step up from the sand to the square, with sand blown over it.
function step(ctx, x, g, bottom) {
  ctx.fillStyle = fade(ctx, x - 8, 0, x + 10, 0, '#FFFBF2', '#DCC6BE'); ctx.beginPath(); ctx.roundRect(x - 7, g - 6, 15, bottom - g + 12, 4); ctx.fill();
  for (const [dx, dy, w] of [[14, 20, 26], [8, 48, 20], [18, 74, 30]]) dot(ctx, x + dx, g + dy, w, 'rgba(255,238,204,0.75)', 5);
}

// White stone railings where the square looks out to sea.
function balustrade(ctx, x, g) {
  sprite(ctx, 'spain-balustrade', x - 2, g - 58, 124, 62, (c) => {
    c.translate(2, 58);
    rr(c, 0, -10, 120, 12, 2, fade(c, 0, -10, 0, 2, '#FFFFFF', '#E3D6DE'));
    for (let k = 0; k < 6; k++) { const px = 22 + k * 17; c.fillStyle = fade(c, px - 6, 0, px + 6, 0, '#FFFFFF', '#F2E9EE', '#D3C6D6'); c.beginPath(); c.moveTo(px - 4, -42); c.bezierCurveTo(px - 2, -32, px - 8, -26, px - 6, -18); c.quadraticCurveTo(px - 5, -12, px - 4, -10); c.lineTo(px + 4, -10); c.quadraticCurveTo(px + 5, -12, px + 6, -18); c.bezierCurveTo(px + 8, -26, px + 2, -32, px + 4, -42); c.closePath(); c.fill(); }
    rr(c, -1, -50, 122, 9, 4, fade(c, 0, -50, 0, -41, '#FFFFFF', '#E9DDE6')); rr(c, -1, -54, 15, 56, 3, fade(c, 0, 0, 15, 0, '#FFFFFF', '#E3D6E0')); ball(c, 6.5, -54, 5, '#FFFBF6');
  });
}
