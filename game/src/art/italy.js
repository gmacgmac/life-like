// Italy (D126), painted soft and following the seasons in its own way (D150): a square with a
// little airport, painted houses, a gelato cart, a postcard stand, a pizzeria, a fountain and a
// church. Its winter is `mild`: green and twinkly, with no snow in the square. The buildings are
// in italyhouses.js and the hills behind in italyhills.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront, hotelWindows } from './hotel.js';
import { signBoard, CREAM, RED } from './sign.js';
import { lampPost } from './street.js';
import { LOOK, drawSky, drawTree, drawWeather, halo, lampsLit } from './scenery.js';
import { drawItalianHills, cypress } from './italyhills.js';
import { aeroporto, church, churchWindows, house, houseWindows, pergola, pizzeria, pizzeriaWindows, pot, spill, AIR } from './italyhouses.js';
import { drawGroundShadow } from './effects.js';
import { pumpkin, star } from './decorations.js';
import { drawPostcard } from './postcards.js';
import { SHADOW, ROUNDED, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';

export const ITALY = {
  groundY: 452,
  width: 2960,
  gateX: 200,        // the airport: the flight home
  hotelX: 480,       // Hotel Roma (D130)
  gelatoX: 770,
  cardsX: 1000,      // the postcard stand (D150)
  pizzaX: 1745,
  fountainX: 2330,
  churchX: 2750,
};

// Between the two rows of houses the square is open to the hills, where the mobile home stands.
const HOUSES = [
  { x: 630, w: 164, floors: 2, i: 0 }, { x: 796, w: 170, floors: 3, i: 1 }, { x: 968, w: 160, floors: 2, i: 2 },
  { x: 2092, w: 160, floors: 3, i: 3 }, { x: 2254, w: 172, floors: 2, i: 4 }, { x: 2428, w: 158, floors: 3, i: 5 },
];
const LAMPS = [346, 616, 1158, 1584, 2160, 2610, 2930], TREE = 2490, PERGOLA = 1985;
const WALLS = [[1132, 1606], [1884, 2088], [2920, 3700]];
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };

// What stands in front of the houses: [left, right, how high it goes, how low]. A window behind
// one of these stays dark, or its light would shine straight through.
const FRONT = [[648, 806, 226, 160], [690, 852, 160, 0], [946, 1054, 174, 0], [2274, 2386, 165, 0], [2408, 2572, 130, 0], [2438, 2542, 250, 130]];
const hidden = ({ x, y, w, h }) => FRONT.some(([a, b, up, low]) => x < b && x + w > a && y < ITALY.groundY - low && y + h > ITALY.groundY - up);

export const italyLamps = (view) => LAMPS.map((x) => x - view.camera);
export function italyWindows(view, { vanOpen }) {
  const g = ITALY.groundY, cam = view.camera;
  return [
    { x: ITALY.gateX - AIR.w / 2 + 20, y: g - 108, w: AIR.w - 40, h: 58, r: 11 }, ...hotelWindows(ITALY.hotelX - 120, g),
    ...HOUSES.flatMap((h) => houseWindows(h, g)).filter((w) => !hidden(w)), ...pizzeriaWindows(ITALY.pizzaX, g).slice(vanOpen ? 0 : 2), ...churchWindows(ITALY.churchX, g),
  ].map((w) => ({ ...w, x: w.x - cam })).filter((w) => w.x > -200 && w.x < view.width + 100);
}

export function drawItaly(ctx, view, t, { vanOpen = true, season = 'summer', time = 12 * 60, shower = 0, card = null } = {}) {
  const cam = view.camera, g = ITALY.groundY, on = (x, w) => x - cam + w > -40 && x - cam - w < view.width + 40;
  drawSky(ctx, view, g, { season, time, shower, t });
  drawItalianHills(ctx, view, g, season);
  ctx.save();
  ctx.translate(-cam, 0);
  for (const [a, b] of WALLS) if (on((a + b) / 2, (b - a) / 2)) gardenWall(ctx, a, b, season, t);
  ctx.restore();
  square(ctx, view, season);
  ctx.save();
  ctx.translate(-cam, 0);
  for (const h of HOUSES) if (on(h.x + h.w / 2, h.w / 2 + 20)) house(ctx, h, g, season);
  if (on(ITALY.gateX, 170)) aeroporto(ctx, ITALY.gateX, g, t, season);
  if (on(ITALY.hotelX, 160)) hotelFront(ctx, ITALY.hotelX, g, 'Hotel Roma', '#D9785E', '#F8DDB0');
  if (on(ITALY.pizzaX, 170)) pizzeria(ctx, ITALY.pizzaX, g, season, vanOpen);
  if (on(PERGOLA, 110)) pergola(ctx, PERGOLA, g, season);
  if (on(ITALY.churchX, 180)) church(ctx, ITALY.churchX, g, t, season);
  if (season === 'summer') for (const x of [1140, 1600]) if (on(x, 10)) { rr(ctx, x - 3, g - 240, 6, 240, 3, fade(ctx, x - 3, 0, x + 3, 0, '#E3BE9C', '#B98A72')); ball(ctx, x, g - 241, 5, '#FFE3A6'); }
  if (season === 'summer') for (const [a, b, y, seed] of [[640, 790, 196, 1], [1140, 1600, 236, 2], [2264, 2420, 186, 3]]) if (on((a + b) / 2, (b - a) / 2)) washing(ctx, a, b, g - y, t, seed);
  for (const [x, lemon] of [[356, false], [588, true], [1590, true], [1650, false], [2092, false], [2622, true], [2862, true]]) if (on(x, 40)) pot(ctx, x, g, season, lemon);
  if (season === 'autumn') for (const [x, r] of [[1836, 21], [1868, 15], [676, 17], [2216, 19], [2648, 16]]) if (on(x, 40)) harvest(ctx, x, g, r);
  if (on(900, 60)) scooter(ctx, 893, g);
  if (on(ITALY.gelatoX, 110)) gelato(ctx, ITALY.gelatoX, t, season, vanOpen);
  if (on(ITALY.cardsX, 80)) cardStand(ctx, ITALY.cardsX, card);
  if (on(TREE, 120)) { if (season === 'mild') christmasTree(ctx, TREE, g); else drawTree(ctx, TREE, g, season, 2, t, 0.92); }
  if (on(ITALY.fountainX, 130)) fountain(ctx, ITALY.fountainX, t);
  if (on(ITALY.fountainX - 150, 90)) pigeons(ctx, ITALY.fountainX - 160, g, t);
  ctx.restore();
}

// What shines once the evening is laid over everything: the lights strung across the square in
// winter, the tree, and the fountain, lit from under its water.
// Each hangs from [x, height] to [x, height]: from a lamp, along the houses, to the next lamp.
const STRINGS = [[616, 180, 800, 236], [800, 236, 964, 206], [964, 206, 1158, 180], [2098, 240, 2256, 206], [2256, 206, 2430, 236], [2430, 236, 2610, 180]];
const BULBS = ['#FFD66E', '#FF9FB2', '#8FDCA8', '#8CC8F4', '#FFF0C0'];
export function italyGlow(ctx, view, t, { season, time }) {
  const g = ITALY.groundY, cam = view.camera, lit = lampsLit(time);
  ctx.save();
  if (season === 'mild') {
    for (const [a, up, b, up2] of STRINGS) if (b > cam - 40 && a < cam + view.width + 40) twinkles(ctx, a - cam, g - up, b - cam, g - up2, t, lit);
    const x = TREE - cam;
    if (x > -120 && x < view.width + 120) treeLights(ctx, x, g, t, lit);
  }
  const fx = ITALY.fountainX - cam;
  if (lit > 0 && fx > -240 && fx < view.width + 240) {
    ctx.globalCompositeOperation = 'screen';
    halo(ctx, fx, g - 60, 170, '#7FD4E8', (0.42 + 0.05 * Math.sin(t * 2)) * lit);
    halo(ctx, fx, g - 34, 96, '#FFE3A6', 0.4 * lit);
  }
  ctx.restore();
}
function twinkles(ctx, a, y, b, y2, t, lit) {
  const n = Math.round((b - a) / 19), at = (i) => { const f = i / n; return [a + (b - a) * f, y + (y2 - y) * f + f * (1 - f) * 108]; };
  line(ctx, 'rgba(110,130,120,0.75)', 1.6, (p) => { p.moveTo(a, y); p.quadraticCurveTo((a + b) / 2, (y + y2) / 2 + 54, b, y2); });
  for (let i = 1; i < n; i++) {
    const [x, by] = at(i), bright = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9), colour = BULBS[i % 5];
    ctx.globalCompositeOperation = 'screen'; halo(ctx, x, by + 5, 12 + 14 * lit, colour, (0.3 + 0.5 * lit) * bright);
    ctx.globalCompositeOperation = 'source-over'; dot(ctx, x, by + 5, 3.4, lighter(colour, 0.1 + bright * 0.55), 4.4);
  }
}

// Out in the square, nearer than the buildings: the lamps, the weather, and people going for an
// evening walk, who call out hello the Italian way.
export function drawItalyPeople(ctx, view, t, { season, time, shower }) {
  const g = ITALY.groundY, cam = view.camera;
  for (const x of LAMPS) if (x - cam > -60 && x - cam < view.width + 60) lampPost(ctx, x - cam, season);
  drawWeather(ctx, view, { season, shower, t });
  for (const [i, [seed, home]] of [[3, 640], [13, 1300], [27, 2180], [43, 2600]].slice(0, time > 21 * 60 ? 2 : 4).entries()) {
    const x = home + Math.sin(t * 0.25 + i * 2) * 140 - cam;
    if (x < -90 || x > view.width + 90) continue;
    drawGroundShadow(ctx, x, g + 10, 24, 0.2);
    drawCharacter(ctx, lookFromSeed(seed), { x, y: g + 10, height: 180, facing: Math.cos(t * 0.25 + i * 2) > 0 ? 1 : -1, pose: { phase: t * 6, walk: 0.8, breath: t } });
    const say = Math.sin(t * 0.5 + i * 1.7);
    if (say > 0.8) speech(ctx, x + 34, g - 196, 'Ciao!', Math.min(1, (say - 0.8) * 12));
  }
}
function speech(ctx, x, y, words, grown) {
  ctx.save(); ctx.translate(x, y); ctx.scale(grown, grown);
  ctx.fillStyle = '#FFFDF6'; ctx.beginPath(); ctx.roundRect(-29, -16, 58, 32, 16); ctx.moveTo(-14, 11); ctx.lineTo(-22, 27); ctx.lineTo(-1, 14); ctx.closePath(); ctx.fill();
  ctx.font = `700 14px ${ROUNDED}`; ctx.textAlign = 'center'; ctx.fillStyle = '#5A4B6C'; ctx.fillText(words, 0, 5); ctx.textAlign = 'left';
  ctx.restore();
}

// The square itself: little round-edged stones, bigger as they come nearer, with pale stone bands.
function square(ctx, view, season) {
  const g = ITALY.groundY, low = view.height - g, period = 960, L = LOOK[season], stone = mix(L.path, '#EBC9A2', 0.42);
  strip(ctx, `piazza-${season}`, view, { depth: 1, period, top: g - 4, height: low + 4 }, (c) => {
    const next = scatter(29);
    c.translate(0, 4);
    c.fillStyle = fade(c, 0, -4, 0, low, darker(stone, 0.12), stone, lighter(stone, 0.32)); c.fillRect(0, -4, period, low + 4);
    let y = 9;
    for (let row = 0; y < low; row++) {
      const h = 6.5 + row * 1.15, n = Math.round(period / (16 + row * 3)), w = period / n;
      for (let i = 0; i < n; i++) { const x = i * w + (row % 2) * w * 0.5, tint = next(); if (x + w <= period + 1) rr(c, x + 0.9, y, w - 1.8, h - 1.6, h * 0.42, tint < 0.4 ? 'rgba(255,250,238,0.42)' : tint < 0.72 ? alpha(SHADOW, 0.075) : alpha('#DB9A78', 0.17)); }
      y += h;
    }
    c.fillStyle = fade(c, 0, -4, 0, 8, '#FFF8EA', '#E2CDBE'); c.fillRect(0, -3, period, 9);
    for (let x = 0; x < period; x += 60) rr(c, x, -3, 1.4, 9, 0.7, alpha(SHADOW, 0.2));
    if (season === 'summer') for (let i = 0; i < 9; i++) dot(c, 50 + next() * 860, 20 + next() * 56, 40 + next() * 40, 'rgba(255,240,180,0.24)', 5 + next() * 5);
    const bits = { spring: 78, autumn: 96 }[season] ?? 0;
    for (let i = 0; i < bits; i++) { const big = season === 'autumn' ? 5.6 : 3.2; c.fillStyle = L.leaf[Math.floor(next() * 3)]; c.beginPath(); c.ellipse(10 + next() * 940, 6 + next() * (low - 12), big, big * 0.5, next() * 3, 0, Math.PI * 2); c.fill(); }
  });
}

// Where there are no houses, a low stone wall with something growing over it and trees behind.
function gardenWall(ctx, a, b, season, t) {
  const g = ITALY.groundY;
  for (let x = a + 40, k = 0; x < b - 10; x += 104, k++) {
    if (k % 2) { drawTree(ctx, x, g - 6, season, k + 1, t, 0.62); continue; }
    sprite(ctx, `italy-cypress-${k % 3}`, x - 24, g - 190, 48, 188, (c) => cypress(c, 24, 186, 150 + (k % 3) * 14));
  }
  for (let x = a; x < b; x += 120) {
    const w = Math.min(120, b - x);
    sprite(ctx, `italy-wall-${w}-${season}`, x - 4, g - 62, w + 8, 66, (c) => {
      c.translate(4, 62);
      const next = scatter(37);
      rr(c, -1, -40, w + 2, 42, 0, '#DDC3AE');
      for (let row = 0; row < 4; row++) for (let k = 0; k * 21 < w; k++) { const sx = k * 21 + (row % 2 ? 0 : 7), sw = Math.min(19.5, w - sx); if (sw > 4) rr(c, sx, -39 + row * 10, sw, 9, 3.5, [lighter('#E6CDB4', 0.4), '#E9D2BC', '#D3B6A6'][Math.floor(next() * 3)]); }
      rr(c, -2, -46, w + 4, 9, 3, fade(c, 0, -46, 0, -37, '#FFF6E6', '#E2C9B6'));
      spill(c, 6, -44, w * 0.52, season, 55, 1.2);
    });
  }
}

// The washing: shirts, socks and a sheet, flapping in the warm wind.
function washing(ctx, a, b, y, t, seed) {
  const next = scatter(seed + 300), sag = (f) => y + Math.sin(f * Math.PI) * (b - a) * 0.05;
  line(ctx, '#9A8FA8', 1.5, (p) => { p.moveTo(a, y); p.quadraticCurveTo((a + b) / 2, y + (b - a) * 0.1, b, y); });
  const n = Math.floor((b - a) / 34);
  for (let i = 0; i < n; i++) {
    const f = (i + 0.7) / (n + 0.4), x = a + (b - a) * f, colour = ['#FFFFFF', '#F6A9B4', '#9CCBE8', '#FFE08A', '#B5DDB0', '#CBB8EE'][Math.floor(next() * 6)], kind = Math.floor(next() * 3);
    const blow = Math.sin(t * 2.3 + i * 0.9 + seed) * 0.16 + Math.sin(t * 3.7 + i) * 0.07 + 0.1;
    ctx.save(); ctx.translate(x, sag(f)); ctx.transform(1, 0, blow, 1, 0, 0);
    ctx.fillStyle = fade(ctx, -12, 0, 12, 26, colour, darker(colour, 0.13)); ctx.beginPath();
    if (kind === 0) { ctx.moveTo(-7, 0); ctx.quadraticCurveTo(0, 5, 7, 0); ctx.lineTo(16, 7); ctx.lineTo(12, 14); ctx.lineTo(8, 11); ctx.lineTo(9, 29); ctx.quadraticCurveTo(0, 31 + blow * 9, -9, 29); ctx.lineTo(-8, 11); ctx.lineTo(-12, 14); ctx.lineTo(-16, 7); }
    else if (kind === 1) { ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(14, 32); ctx.quadraticCurveTo(7, 32 + blow * 24, 0, 32); ctx.quadraticCurveTo(-7, 32 - blow * 24, -14, 32); }
    else { for (const d of [-8, 3]) ctx.roundRect(d, 0, 6.5, 20, 3), ctx.roundRect(d, 14, 11, 6.5, 3.2); }
    ctx.closePath(); ctx.fill();
    for (const d of kind === 1 ? [-11, 11] : [-5, 5]) rr(ctx, d - 1, -3, 2, 6, 1, '#D9A982');
    ctx.restore();
  }
}

// Three bowls of pale stone, one over another, with the water running down through them.
function fountain(ctx, x, t) {
  const g = ITALY.groundY, STONE = '#EFE0D2';
  const bowl = (c, y, w, deep) => { c.fillStyle = fade(c, -w, 0, w, 0, lighter(STONE, 0.7), STONE, darker(STONE, 0.24)); c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(-w * 0.72, y + deep, -w * 0.16, y + deep); c.lineTo(w * 0.16, y + deep); c.quadraticCurveTo(w * 0.72, y + deep, w, y); c.closePath(); c.fill(); dot(c, 0, y, w, lighter(STONE, 0.55), w * 0.1 + 1.5); dot(c, 0, y, w * 0.9, '#8FD3E6', w * 0.085); };
  sprite(ctx, 'italy-fountain', x - 126, g - 190, 252, 206, (c) => {
    c.translate(126, 190);
    dot(c, 0, 8, 118, alpha(SHADOW, 0.3), 9);
    rr(c, -13, -104, 26, 76, 6, fade(c, -13, 0, 13, 0, '#FFFFFF', STONE, darker(STONE, 0.28))); rr(c, -19, -60, 38, 8, 4, lighter(STONE, 0.4));
    bowl(c, -96, 56, 24); rr(c, -7, -142, 14, 42, 4, fade(c, -7, 0, 7, 0, '#FFFFFF', STONE, darker(STONE, 0.25))); bowl(c, -138, 28, 15); ball(c, 0, -150, 7, STONE);
    // The big pool: water, then the front of it curving towards you.
    dot(c, 0, -34, 110, lighter(STONE, 0.5), 13); dot(c, 0, -34, 101, fade(c, -100, 0, 100, 0, '#A9E2EE', '#76C4DE', '#8FD0E8'), 10);
    rr(c, -13, -44, 26, 14, 3, STONE);
    c.fillStyle = fade(c, -112, 0, 112, 0, lighter(STONE, 0.7), STONE, darker(STONE, 0.25)); c.beginPath(); c.moveTo(-112, -34); c.bezierCurveTo(-90, -17, 90, -17, 112, -34); c.lineTo(104, -4); c.bezierCurveTo(70, 13, -70, 13, -104, -4); c.closePath(); c.fill();
    line(c, '#FFFDF6', 5, (p) => { p.moveTo(-111, -33); p.bezierCurveTo(-88, -15.5, 88, -15.5, 111, -33); });
    for (let k = -3; k <= 3; k++) { const px = k * 27, py = -4 - Math.abs(k) * 1.8; rr(c, px - 9, py - 7, 18, 13, 6, alpha(SHADOW, 0.1)); dot(c, px, py - 1, 3.4, 'rgba(255,255,255,0.75)'); }
  });
  ctx.save();
  const fall = (sx, sy, ex, ey, wide, k) => {
    line(ctx, 'rgba(190,232,244,0.75)', wide, (p) => { p.moveTo(sx, sy); p.quadraticCurveTo(ex, sy, ex, ey); }); line(ctx, 'rgba(255,255,255,0.75)', wide * 0.36, (p) => { p.moveTo(sx, sy); p.quadraticCurveTo(ex, sy, ex, ey); });
    for (let i = 0; i < 3; i++) { const f = (t * 1.3 + i / 3 + k * 0.21) % 1, px = (1 - f) ** 2 * sx + 2 * f * (1 - f) * ex + f * f * ex, py = (1 - f) ** 2 * sy + 2 * f * (1 - f) * sy + f * f * ey; dot(ctx, px, py, 2, 'rgba(255,255,255,0.95)', 3); }
    const r = (t * 0.9 + k * 0.3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - r)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(ex, ey, 3 + r * 13, 1 + r * 2.6, 0, 0, Math.PI * 2); ctx.stroke();
  };
  for (const s of [-1, 1]) {
    fall(x + s * 27, g - 138, x + s * 38, g - 97, 3.4, s + 2); fall(x + s * 12, g - 136, x + s * 17, g - 95, 2.6, s + 4);
    fall(x + s * 55, g - 96, x + s * 72, g - 35, 4.6, s + 5); fall(x + s * 32, g - 92, x + s * 42, g - 31, 3.6, s + 7);
  }
  for (let i = 0; i < 9; i++) { const f = (t * 0.85 + i / 9) % 1, s = (i % 3) - 1; dot(ctx, x + s * f * 15 + Math.sin(i * 5) * 2, g - 157 - Math.sin(f * Math.PI) * 27, 2.8 - f, 'rgba(226,246,252,0.95)'); }
  ctx.restore();
}

// Pigeons pecking about, bobbing as they go.
function pigeons(ctx, x, g, t) {
  for (let i = 0; i < 4; i++) {
    const px = x + i * 27 + Math.sin(t * 0.35 + i * 2.1) * 20, way = Math.cos(t * 0.35 + i * 2.1) > 0 ? 1 : -1, peck = Math.max(0, Math.sin(t * 2.4 + i * 1.9) - 0.4) * 1.5, y = g + 16 + (i % 2) * 12;
    ctx.save(); ctx.translate(px, y); ctx.scale(way, 1);
    dot(ctx, 0, 1, 10, alpha(SHADOW, 0.25), 2.4); for (const d of [-2, 3]) rr(ctx, d, -5, 1.6, 6, 0.8, '#F2A08E');
    ball(ctx, 0, -10, 9, i % 2 ? '#C9C6DE' : '#EDE8F4', 6.6); ctx.fillStyle = '#A9A4C6'; ctx.beginPath(); ctx.ellipse(-3, -10, 7, 3.6, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8E88B0'; ctx.beginPath(); ctx.moveTo(-7, -11); ctx.lineTo(-17, -9); ctx.lineTo(-7, -7); ctx.closePath(); ctx.fill();
    const hx = 8 + peck * 3, hy = -18 + peck * 13; line(ctx, '#9FBFC0', 5, (p) => { p.moveTo(5, -12); p.lineTo(hx - 1, hy + 2); }); dot(ctx, hx, hy, 4, '#B4B0D0'); dot(ctx, hx + 1.4, hy - 0.8, 0.9, '#5A4B6C'); ctx.fillStyle = '#F6C08A'; ctx.beginPath(); ctx.moveTo(hx + 3.4, hy - 1); ctx.lineTo(hx + 7.5, hy + 1.2); ctx.lineTo(hx + 3, hy + 1.6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function harvest(ctx, x, g, r) {
  sprite(ctx, `italy-pumpkin-${r}`, x - 32, g - 50, 64, 56, (c) => { c.translate(32, 50); dot(c, 0, 0, r * 1.3, alpha(SHADOW, 0.3), 4); pumpkin(c, r); });
}

// The tree by the fountain at Christmas; its lights are in `treeLights`, over the evening.
const TIERS = [[78, -30, 92], [64, -78, 84], [49, -124, 76], [33, -166, 66]];
function christmasTree(ctx, x, g) {
  sprite(ctx, 'italy-christmas-tree', x - 96, g - 254, 192, 262, (c) => {
    c.translate(96, 254);
    dot(c, 0, 0, 62, alpha(SHADOW, 0.3), 7);
    rr(c, -8, -40, 16, 26, 3, '#A97C66'); c.fillStyle = fade(c, -24, 0, 24, 0, '#F4A08E', '#D9705E'); c.beginPath(); c.moveTo(-25, -24); c.lineTo(25, -24); c.lineTo(18, 0); c.lineTo(-18, 0); c.closePath(); c.fill(); rr(c, -28, -28, 56, 8, 4, '#FFE3A6');
    const next = scatter(66);
    for (const [half, y, tall] of TIERS) {
      c.fillStyle = fade(c, -half, 0, half, 0, '#A3D6B0', '#6FB08E', '#4F9080'); c.beginPath(); c.moveTo(0, y - tall); c.quadraticCurveTo(half * 0.4, y - 26, half, y);
      for (let k = 5; k > 0; k--) c.quadraticCurveTo(half * ((k - 0.5) / 2.5 - 1), y + 12, half * ((k - 1) / 2.5 - 1), y); c.quadraticCurveTo(-half * 0.4, y - 26, 0, y - tall); c.closePath(); c.fill();
      for (let i = 0; i < 26; i++) { const f = next(), px = (next() * 2 - 1) * half * f * 0.85; c.fillStyle = alpha(px < 0 ? '#D3F0CC' : '#3F7F74', 0.4); c.beginPath(); c.ellipse(px, y - tall + tall * f * 0.95, 5, 1.8, px < 0 ? 0.6 : -0.6, 0, Math.PI * 2); c.fill(); }
      line(c, '#FFE08A', 2.6, (p) => { p.moveTo(-half * 0.68, y - 14); p.quadraticCurveTo(0, y + 8, half * 0.7, y - 15); });
    }
    TIERS.forEach(([half, y], k) => { for (let i = 0; i < 5 - k; i++) { const bx = ((i + 0.5) / (5 - k) - 0.5) * half * 1.5; ball(c, bx, y - 5 + Math.cos((bx / half) * 1.5) * 5, 5.6 - k * 0.5, ['#EE6F7E', '#FFD66E', '#8CC8F4', '#F6A6C4'][(i + k) % 4]); } });
  });
}
function treeLights(ctx, x, g, t, lit) {
  for (const [k, [half, y]] of TIERS.entries()) for (let i = 0; i < 6 - k; i++) {
    const bx = x + ((i + 0.5) / (6 - k) - 0.5) * half * 1.3, by = g + y - 22 - (i % 2) * 14, bright = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 2.3 + k), colour = BULBS[(i + k) % 5];
    ctx.globalCompositeOperation = 'screen'; halo(ctx, bx, by, 10 + 14 * lit, colour, (0.3 + 0.5 * lit) * bright); ctx.globalCompositeOperation = 'source-over'; dot(ctx, bx, by, 2.7, lighter(colour, 0.3 + bright * 0.5));
  }
  ctx.globalCompositeOperation = 'screen'; halo(ctx, x, g - 238, 30 + 26 * lit, '#FFE08A', 0.6 + 0.3 * lit); if (lit > 0) halo(ctx, x, g - 110, 150, '#FFD9A0', 0.34 * lit); ctx.globalCompositeOperation = 'source-over';
  star(ctx, x, g - 238, 12, '#FFDA6A');
}

function scooter(ctx, x, g) {
  sprite(ctx, 'italy-scooter', x - 50, g - 72, 100, 80, (c) => {
    c.translate(50, 74);
    const mint = '#9AD8C6';
    dot(c, 0, 0, 44, alpha(SHADOW, 0.3), 4.5);
    for (const w of [-27, 28]) { ball(c, w, -10, 11, '#6C6485'); dot(c, w, -10, 5.4, '#FFFBF4'); }
    c.fillStyle = fade(c, 0, -46, 0, -8, lighter(mint, 0.45), mint, darker(mint, 0.18)); c.beginPath(); c.moveTo(-45, -18); c.bezierCurveTo(-44, -42, -20, -42, -8, -35); c.lineTo(-4, -15); c.lineTo(14, -13); c.lineTo(23, -52); c.quadraticCurveTo(30, -56, 32, -48); c.lineTo(35, -22); c.quadraticCurveTo(44, -20, 42, -12); c.lineTo(20, -8); c.lineTo(-14, -6); c.quadraticCurveTo(-24, -26, -40, -10); c.closePath(); c.fill();
    rr(c, -38, -47, 34, 9, 5, '#B98A72'); line(c, '#8C82A8', 3, (p) => { p.moveTo(26, -52); p.lineTo(22, -62); p.lineTo(13, -63); }); dot(c, 32, -52, 5, '#FFF3C4'); ball(c, 28, -64, 5, '#C9DCE8');
    dot(c, -24, -25, 4.4, 'rgba(255,255,255,0.6)', 3);
  });
}

// The gelato cart: tubs of every colour under glass, a striped umbrella, and the seller behind.
// At night the umbrella is folded and the lid is down.
const TUBS = ['#F9BFD2', '#FFF0B4', '#B2E2BC', '#D9B08A', '#FFFDF4', '#C9B6F0'];
function gelato(ctx, x, t, season, open) {
  const g = ITALY.groundY;
  if (open) { ctx.save(); ctx.beginPath(); ctx.rect(x - 90, g - 230, 180, 160); ctx.clip(); drawCharacter(ctx, { ...lookFromSeed(23), topColour: 'pink' }, { x: x + 30, y: g + 2, height: 176, facing: -1, pose: { breath: t } }); ctx.restore(); }
  sprite(ctx, `italy-gelato-${open}-${season}`, x - 110, g - 232, 220, 240, (c) => {
    c.translate(110, 232);
    dot(c, 0, 0, 78, alpha(SHADOW, 0.3), 6);
    rr(c, -48, -202, 5, 130, 2.5, fade(c, -48, 0, -43, 0, '#FFF6E8', '#C9A892'));
    if (open) {
      for (let k = 0; k < 8; k++) { const f = (q) => -45 + (q / 8 - 0.5) * 156, stripe = ['#7CC59A', '#FFFBF2', '#F08A82', '#FFFBF2'][k % 4]; c.fillStyle = fade(c, 0, -222, 0, -168, lighter(stripe, 0.3), stripe); c.beginPath(); c.moveTo(-45, -222); c.quadraticCurveTo(f(k) * 0.9 - 4, -206, f(k), -172); c.arc((f(k) + f(k + 1)) / 2, -172, 9.75, Math.PI, 0, true); c.quadraticCurveTo(f(k + 1) * 0.9 - 4, -206, -45, -222); c.closePath(); c.fill(); }
      ball(c, -45, -224, 5, '#FFD98A');
    } else { c.fillStyle = fade(c, -58, 0, -32, 0, '#A9DDB4', '#7CC59A', '#5F9E84'); c.beginPath(); c.moveTo(-45, -224); c.quadraticCurveTo(-30, -160, -36, -112); c.lineTo(-54, -112); c.quadraticCurveTo(-60, -160, -45, -224); c.closePath(); c.fill(); rr(c, -56, -142, 22, 5, 2.5, '#FFF6E8'); }
    rr(c, -74, -78, 148, 58, 14, fade(c, 0, -78, 0, -20, '#FFFFFF', '#FFF4EC', '#EFDCE2'));
    c.save(); rr(c, -74, -78, 148, 58, 14); c.clip(); for (let k = 0; k < 11; k++) dot(c, -70 + k * 14, -20, 7.6, '#F7B3C6', 12); c.restore();
    if (open) { for (const [k, colour] of TUBS.entries()) { dot(c, -58 + k * 23, -82, 10.6, darker(colour, 0.12), 8.6); dot(c, -60 + k * 23, -84.5, 8, lighter(colour, 0.35), 6); } rr(c, -73, -98, 146, 18, 9, 'rgba(232,246,252,0.5)'); }
    else rr(c, -73, -90, 146, 14, [9, 9, 2, 2], fade(c, 0, -90, 0, -76, '#FFFFFF', '#DCD2E4'));
    rr(c, -78, -82, 156, 8, 4, fade(c, 0, -82, 0, -74, '#F9C9D8', '#EE9FB8'));
    for (const wx of [-46, 46]) { line(c, '#C98A7A', 4, (p) => p.arc(wx, -17, 17, 0, Math.PI * 2)); for (let k = 0; k < 8; k++) line(c, '#D9A08E', 1.6, (p) => { p.moveTo(wx, -17); p.lineTo(wx + Math.cos(k * 0.785) * 16, -17 + Math.sin(k * 0.785) * 16); }); ball(c, wx, -17, 4.4, '#FFE3A6'); }
  });
  signBoard(ctx, x, g - 66, open ? 'GELATO €2' : 'CLOSED', { h: 24, size: 13, colour: CREAM, ink: RED });
}

// The postcard stand: a rack that turns, full of the one card you can get this season.
function cardStand(ctx, x, card) {
  const g = ITALY.groundY;
  sprite(ctx, 'italy-card-rack', x - 60, g - 160, 120, 168, (c) => {
    c.translate(60, 160);
    dot(c, 0, 0, 36, alpha(SHADOW, 0.3), 5);
    rr(c, -2.5, -150, 5, 150, 2, '#8C82A8'); for (const s of [-1, 1]) line(c, '#8C82A8', 4, (p) => { p.moveTo(0, -8); p.lineTo(s * 24, -1); });
    rr(c, -50, -136, 100, 114, 11, fade(c, -50, 0, 50, 0, '#FFFBF2', '#F6DFC6', '#DDBDAC')); rr(c, -45, -131, 90, 104, 8, 'rgba(150,120,150,0.13)');
    ball(c, 0, -152, 5, '#FFD98A');
  });
  if (card) for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) { drawPostcard(ctx, card, x - 21.5 + col * 43, g - 113 + row * 34, 40); rr(ctx, x - 42 + col * 43, g - 100 + row * 34, 41, 3, 1.5, '#B9A0B4'); }
  signBoard(ctx, x, g - 172, 'POSTCARDS €1', { h: 24, size: 12, colour: CREAM, ink: '#3E7A9C' });
}
