// The airport (D126, D127, D128), painted soft and following the seasons (D144): a glass
// terminal with gates for Italy, France and Spain, the money shop, the station for the train
// back, the Uber pick-up and the footpath. The runway behind the fence is in airfield.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { station, footpath, lampPost, pavement, drawCars } from './street.js';
import { signBoard, noticeBoard, departures, GOLD, CREAM, BLUE } from './sign.js';
import { drawAirfield, airfieldGlow } from './airfield.js';
import { LOOK, drawSky, drawFar, drawWeather, flowerBed, leafBall, lampsLit, snowCap } from './scenery.js';
import { drawGroundShadow } from './effects.js';
import { SHADOW, alpha, lighter, darker, rr, dot, fade, sprite, strip, scatter, grain } from './paint.js';

export const AIRPORT = {
  groundY: 452,
  width: 2000,
  stationX: 200,     // trains back to the High Street
  rankX: 520,        // where an Uber drops you
  terminalX: 1190,   // the middle of the terminal
  moneyX: 690,       // the money shop: swap pounds and euros for free (D134)
  gateX: 1010,       // Gate 1, for Italy
  gate2X: 1230,      // Gate 2, for France
  gate3X: 1450,      // Gate 3, for Spain
  footpathX: 1860,   // the long walk home
};

const STATION = { width: 240, height: 230, colour: '#D8D4CC', signColour: '#2C5A8C', board: ['HIGH ST', 'TRAINS'] };
const HALL = { w: 840, h: 210, left: AIRPORT.terminalX - 420 };
// The glass between the gates, from the left wall: where each big window starts, and its width.
// The gate signs fit between them, so the evening's glow never falls on the words.
const PANES = [[298, 96], [518, 94], [738, 88]];
const GATES = [
  { x: AIRPORT.gateX, words: 'GATE 1 → ITALY', colour: '#6DBE9A' },
  { x: AIRPORT.gate2X, words: 'GATE 2 → FRANCE', colour: '#6F9BD8' },
  { x: AIRPORT.gate3X, words: 'GATE 3 → SPAIN', colour: '#EE9450' },
];
const LAMPS = [48, 405, 1680, 1960];

export const airportLamps = (view) => LAMPS.map((x) => x - view.camera);

// Everything that glows in the evening: the hall's glass and doors, the money shop's hatch and
// the station's arch.
export function airportWindows(view) {
  const g = AIRPORT.groundY, cam = view.camera, left = HALL.left - cam;
  return [
    { x: AIRPORT.stationX - cam - 34, y: g - 108, w: 68, h: 104, r: 34 },
    { x: AIRPORT.moneyX - cam - 46, y: g - 124, w: 92, h: 52, r: 8 },
    ...PANES.map(([x, w]) => ({ x: left + x, y: g - 130, w, h: 116, r: 12 })),
    ...GATES.map(({ x }) => ({ x: x - cam - 33, y: g - 84, w: 66, h: 82, r: 12 })),
    { x: left + 182, y: g - 188, w: 644, h: 34, r: 12 },
  ];
}

export function drawAirport(ctx, view, t, { season = 'summer', time = 12 * 60, shower = 0 } = {}) {
  const cam = view.camera, g = AIRPORT.groundY, air = { season, time, shower, t }, on = (x, w) => x - cam + w > -60 && x - cam - w < view.width + 60;
  drawSky(ctx, view, g, air);
  drawFar(ctx, view, 330, season);
  drawAirfield(ctx, view, g, air);
  fence(ctx, view, season);
  pavement(ctx, view, air, t);
  ctx.save();
  ctx.translate(-cam, 0);
  if (on(AIRPORT.stationX, 160)) station(ctx, { ...STATION, name: 'airport', x: AIRPORT.stationX - STATION.width / 2 }, AIRPORT.stationX - STATION.width / 2, t, g, season);
  signBoard(ctx, AIRPORT.rankX, g - 136, '🚕 UBER PICK-UP', { h: 28, post: 108, metal: true });
  if (on(AIRPORT.terminalX, 460)) terminal(ctx, t, season);
  if (on(AIRPORT.moneyX, 100)) moneyShop(ctx, AIRPORT.moneyX, g, t, season);
  footpath(ctx, AIRPORT.footpathX, g);
  ctx.restore();
}

// The airfield's lights shine behind the buildings, never on them.
export function airportGlow(ctx, view, t, { time }) {
  const g = AIRPORT.groundY, cam = view.camera;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, view.width, view.height);
  for (const [x, w, h, up = 0] of [[AIRPORT.rankX - 76, 152, 140, 106], [AIRPORT.stationX - 126, 262, 222], [AIRPORT.moneyX - 68, 136, 182], [HALL.left - 14, HALL.w + 28, HALL.h + 30]]) ctx.rect(x - cam, g - h, w, h - up);
  ctx.clip('evenodd');
  ctx.globalCompositeOperation = 'screen';
  airfieldGlow(ctx, view, t, time);
  ctx.restore();
}

// Out in front: the cars, the lamps, the weather, and travellers pulling their suitcases.
export function drawAirportPeople(ctx, view, t, { season, time, shower }) {
  const g = AIRPORT.groundY, cam = view.camera, road = AIRPORT.width + 700;
  // One waits by the pick-up; the others go by on the far side, all at one speed.
  drawCars(ctx, [{ x: AIRPORT.rankX - 190, dir: 1, colour: '#F2C94C' }, ...[['#7FB2DC', 0], ['#E58A86', 1300]].map(([colour, lead]) => ({ x: AIRPORT.width + 300 - ((t * 78 + lead) % road), dir: -1, colour }))], view, season);
  for (const x of LAMPS) if (x - cam > -60 && x - cam < view.width + 60) lampPost(ctx, x - cam, season);
  drawWeather(ctx, view, { season, shower, t });
  for (const [i, [seed, home]] of [[7, 700], [19, 1150], [31, 1500]].slice(0, lampsLit(time) > 0.9 ? 2 : 3).entries()) {
    const x = home + Math.sin(t * 0.3 + i * 2) * 120 - cam, facing = Math.cos(t * 0.3 + i * 2) > 0 ? 1 : -1;
    if (x < -100 || x > view.width + 100) continue;
    drawGroundShadow(ctx, x - facing * 12, g + 10, 36, 0.2);
    suitcase(ctx, x - facing * 38, g + 10, facing, i);
    drawCharacter(ctx, lookFromSeed(seed), { x, y: g + 10, height: 180, facing, pose: { phase: t * 6, walk: 0.8, breath: t } });
  }
}

function suitcase(ctx, x, y, facing, i) {
  const colour = ['#F08F9C', '#7FB2DC', '#9CCB84'][i];
  ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1); ctx.rotate(-0.12);
  sprite(ctx, `suitcase-${i}`, -20, -76, 44, 80, (c) => {
    c.translate(20, 76);
    c.strokeStyle = '#A79BB8'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -40); c.lineTo(-6, -68); c.lineTo(8, -68); c.lineTo(8, -40); c.stroke(); rr(c, -8, -71, 18, 6, 3, '#6C6485');
    rr(c, -14, -44, 30, 41, 8, fade(c, -14, 0, 16, 0, lighter(colour, 0.35), colour, darker(colour, 0.18)));
    for (const d of [-7, 1, 9]) rr(c, d - 1, -39, 2, 31, 1, 'rgba(255,255,255,0.35)');
    dot(c, 5, -29, 4.6, '#FFFBF2'); dot(c, 5, -29, 2.4, '#F6C75A'); rr(c, -9, -19, 9, 6, 2, '#FFFBF2');
    for (const d of [-9, 11]) dot(c, d, -2, 3.4, '#5A5276');
  });
  ctx.restore();
}

// Soft green railings with a wire mesh, and something growing along the foot.
function fence(ctx, view, season) {
  const g = AIRPORT.groundY, period = 480, top = g - 78, L = LOOK[season];
  strip(ctx, `airport-fence-${season}`, view, { depth: 1, period, top: top - 10, height: 92 }, (c) => {
    c.translate(0, 10);
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.2;
    c.beginPath(); for (let x = -80; x < period + 80; x += 16) { c.moveTo(x, 4); c.lineTo(x + 78, 78); c.moveTo(x + 78, 4); c.lineTo(x, 78); } c.stroke();
    rr(c, 0, 0, period, 5, 0, '#A9BCCB');
    for (let x = 60; x < period; x += 120) { rr(c, x - 3, -5, 6, 84, 2.5, fade(c, x - 3, 0, x + 3, 0, '#D3E0E8', '#8FA6BA')); dot(c, x, -5, 4, '#C2D2DE'); if (L.snow) dot(c, x, -8, 5.5, '#FFFFFF', 3); }
    if (L.snow) snowCap(c, 0, 2, period, 3, 8);
    flowerBed(c, 4, 80, period - 8, season, 88);
  });
}

// The terminal: a hall of glass under one long curved roof. Through the glass you see the
// lounge, with its seats, plants and people waiting.
function terminal(ctx, t, season) {
  const g = AIRPORT.groundY, { left, w, h } = HALL, snow = LOOK[season].snow;
  sprite(ctx, `terminal-${season}`, left - 30, g - h - 44, w + 60, h + 50, (c) => {
    c.translate(30, h + 44);
    const next = scatter(52);
    c.fillStyle = '#C9B9C6'; c.beginPath(); c.moveTo(w - 4, -h + 26); c.lineTo(w + 12, -h + 34); c.lineTo(w + 12, 0); c.lineTo(w - 4, 0); c.closePath(); c.fill();
    rr(c, 0, -h, w, h, [14, 14, 0, 0], fade(c, 0, -h, 0, 0, '#FFFDF6', '#FBF1E6', '#EBDCDD'));
    rr(c, 0, -12, w, 12, 0, '#D9C8CE');
    // One long strip of high windows.
    rr(c, 178, -192, 652, 42, 15, '#FFFFFF'); rr(c, 182, -188, 644, 34, 12, fade(c, 182, 0, 826, 0, '#A9D0EA', '#DCEFF8', '#A9D0EA', '#D4EAF6'));
    c.save(); rr(c, 182, -188, 644, 34, 12); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.4)'; for (const x of [230, 420, 610, 790]) { c.beginPath(); c.moveTo(x, -190); c.lineTo(x + 34, -190); c.lineTo(x + 8, -150); c.lineTo(x - 26, -150); c.closePath(); c.fill(); }
    c.restore(); for (let x = 254; x < 820; x += 71.5) rr(c, x, -188, 3, 34, 1, '#FFFFFF');
    PANES.forEach(([x, pw], i) => lounge(c, x, pw, i, next));
    for (const { x, colour } of GATES) gateDoor(c, x - left, colour);
    // Round white columns between the bays.
    for (const x of [172, 290, 402, 510, 620, 730, 833]) { rr(c, x - 6, -146, 12, 146, 5, fade(c, x - 6, 0, x + 6, 0, '#FFFFFF', '#F4EAF0', '#CFC1D4')); rr(c, x - 9, -8, 18, 9, 4, '#E6DAE4'); }
    c.translate(-30, -h - 44); grain(c, w + 60, h + 44, 57, 0.02); c.translate(30, h + 44);
    // The roof: a long curve with a soft shadow under it.
    rr(c, 4, -h + 4, w - 8, 12, 6, alpha(SHADOW, 0.2));
    c.fillStyle = fade(c, 0, -h - 36, 0, -h + 8, '#A9CBE6', '#6F9FCB'); c.beginPath(); c.moveTo(-20, -h + 4); c.quadraticCurveTo(-20, -h - 6, -6, -h - 9); c.quadraticCurveTo(w / 2, -h - 58, w + 6, -h - 9); c.quadraticCurveTo(w + 20, -h - 6, w + 20, -h + 4); c.quadraticCurveTo(w + 20, -h + 9, w + 10, -h + 9); c.lineTo(-10, -h + 9); c.quadraticCurveTo(-20, -h + 9, -20, -h + 4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -h - 4); c.quadraticCurveTo(w / 2, -h - 51, w + 8, -h - 4); c.stroke();
    if (snow) for (const [dy, colour, lw] of [[0, '#D4CFEA', 10], [-3, '#FFFFFF', 9]]) { c.strokeStyle = colour; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -h - 9 + dy); c.quadraticCurveTo(w / 2, -h - 56 + dy, w + 8, -h - 9 + dy); c.stroke(); }
    for (const [x, tw] of [[12, 150], [304, 84], [523, 84], [743, 78]]) planter(c, x, tw, season, next);
  });
  signBoard(ctx, left + w / 2, g - h - 66, '✈️  AIRPORT', { w: 270, h: 42, size: 21, colour: BLUE });
  departures(ctx, left + 12, g - 178, 152, 90, [['ITALY', 'GATE 1'], ['FRANCE', 'GATE 2'], ['SPAIN', 'GATE 3']], t);
  for (const { x, words } of GATES) signBoard(ctx, x, g - 128, words, { w: 114, h: 28, size: 12.5, hang: 20 });
}

function lounge(c, x, w, i, next) {
  rr(c, x - 4, -134, w + 8, 124, 15, '#FFFFFF');
  c.save(); rr(c, x, -130, w, 116, 12); c.clip();
  c.fillStyle = fade(c, 0, -130, 0, -14, '#BFDDF0', '#E4F0F6', '#FBE7CC'); c.fillRect(x, -130, w, 116);
  // Two hanging lamps, someone waiting on a row of seats, and a plant.
  for (const d of [0.3, 0.7]) { rr(c, x + w * d - 0.7, -130, 1.4, 20, 0.7, '#A79BB8'); dot(c, x + w * d, -107, 6, '#FFE9AE'); }
  const colour = ['#9CC8B4', '#A9B8EC', '#F2B49A'][i], coat = ['#C98FA8', '#7F9FC8', '#8FB48A'][i], sx = x + 14;
  for (let k = 0; k < 3; k++) { rr(c, sx + k * 20, -56, 17, 21, 5, lighter(colour, 0.15)); rr(c, sx + k * 20, -37, 18, 8, 4, colour); }
  rr(c, sx, -29, 58, 2.6, 1.3, '#A79BB8'); for (const k of [6, 50]) rr(c, sx + k, -29, 2.6, 15, 1, '#A79BB8');
  const px = sx + 9 + 20 * (i % 3); rr(c, px - 8, -62, 16, 27, 7, coat); dot(c, px, -70, 8.5, ['#E8BE9E', '#B98468', '#F2CDB2'][i]); c.fillStyle = ['#7A5B52', '#4E4358', '#D9A05E'][i]; c.beginPath(); c.arc(px, -72, 9, Math.PI, 0); c.closePath(); c.fill(); rr(c, px - 7, -39, 7, 24, 3, darker(coat, 0.25)); rr(c, px + 1, -39, 7, 24, 3, darker(coat, 0.25));
  const tx = x + w - 15; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.34; c.strokeStyle = ['#7FB48C', '#9CCB9C'][k % 2]; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, -30); c.quadraticCurveTo(tx + Math.cos(a) * 9, -48, tx + Math.cos(a) * 17, -34 + Math.sin(a) * 27); c.stroke(); }
  rr(c, tx - 7, -32, 14, 18, [2, 2, 5, 5], '#E0A088');
  c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(x + w * 0.5, -132); c.lineTo(x + w * 0.8, -132); c.lineTo(x + w * 0.35, -12); c.lineTo(x + w * 0.05, -12); c.closePath(); c.fill();
  c.restore();
}

function gateDoor(c, x, colour) {
  rr(c, x - 43, -96, 86, 96, [20, 20, 0, 0], '#FFFFFF'); rr(c, x - 39, -92, 78, 92, [17, 17, 0, 0], fade(c, 0, -92, 0, 0, lighter(colour, 0.2), colour));
  for (const s of [0, 1]) { const dx = x - 33 + s * 34; rr(c, dx, -84, 32, 84, s ? [3, 12, 0, 0] : [12, 3, 0, 0], fade(c, 0, -84, 0, 0, '#C9E4F4', '#FFF0CF')); rr(c, dx + (s ? 4 : 25), -46, 3, 18, 1.5, '#FFFFFF'); }
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(x - 10, -84); c.lineTo(x + 6, -84); c.lineTo(x - 18, 0); c.lineTo(x - 33, 0); c.closePath(); c.fill();
  rr(c, x - 36, -3, 72, 5, 2.5, '#CFC1D4');
}

function planter(c, x, w, season, next) {
  const L = LOOK[season];
  for (const d of [0.22, 0.78]) { rr(c, x + w * d - 1.6, -34, 3.2, 20, 1, '#A8806E'); leafBall(c, x + w * d, -40, 10.5, L.snow ? ['#7FA8A0', '#9CC2B4', '#FFFFFF'] : ['#6FB07C', '#8FCB90', '#BFE4A8'], next, 14); }
  flowerBed(c, x + 3, -13, w - 6, season, Math.round(x));
  rr(c, x, -16, w, 17, 5, fade(c, 0, -16, 0, 1, '#FFFFFF', '#DFD2E0')); rr(c, x - 2, -18, w + 4, 5, 2.5, '#FFFDF8');
}

// The money shop: a little mint kiosk with someone behind the counter, day and night.
function moneyShop(ctx, x, g, t, season) {
  rr(ctx, x - 48, g - 126, 96, 58, 9, fade(ctx, 0, g - 126, 0, g - 68, '#7FA99C', '#A9CDBE'));
  ctx.save();
  rr(ctx, x - 48, g - 126, 96, 56, 9); ctx.clip();
  for (const [i, tall] of [9, 15, 12].entries()) { for (let k = 0; k * 3 < tall; k++) rr(ctx, x - 40 + i * 11, g - 80 - k * 3, 9, 2.6, 1.2, k % 2 ? '#F6C75A' : '#FFE29A'); }
  drawCharacter(ctx, lookFromSeed(12), { x: x + 18, y: g + 26, height: 140, facing: -1, pose: { breath: t } });
  ctx.restore();
  sprite(ctx, `money-shop-${season}`, x - 72, g - 164, 144, 170, (c) => {
    c.translate(72, 164);
    dot(c, 2, 0, 68, alpha(SHADOW, 0.3), 5);
    c.beginPath(); c.roundRect(-60, -150, 120, 150, [16, 16, 3, 3]); c.roundRect(-46, -124, 92, 52, 8);
    c.fillStyle = fade(c, -60, 0, 60, 0, '#B9E2CF', '#8FCBB2', '#6FAE97'); c.fill('evenodd');
    for (const d of [-52, 48]) rr(c, d, -66, 4, 60, 2, 'rgba(255,255,255,0.35)');
    for (let k = 0; k < 9; k++) { const ax = -63 + k * 14; c.fillStyle = k % 2 ? '#FFFBF4' : '#F6C75A'; c.beginPath(); c.moveTo(ax, -138); c.lineTo(ax + 14, -138); c.lineTo(ax + 14, -124); c.arc(ax + 7, -124, 7, 0, Math.PI); c.closePath(); c.fill(); }
    rr(c, -66, -150, 132, 15, 7, fade(c, 0, -150, 0, -135, '#9AD3BC', '#69A78F'));
    rr(c, -56, -73, 112, 9, 4.5, fade(c, 0, -73, 0, -64, '#F2D3AE', '#C99B78'));
    if (LOOK[season].snow) snowCap(c, -65, -147, 130, 7, 4);
  });
  signBoard(ctx, x, g - 184, '💷 MONEY', { w: 136, h: 32, size: 15, colour: GOLD });
  noticeBoard(ctx, x, g - 57, 98, 44, [['£1 = €1.20', 13], ['No fee!', 11.5, '#2B7F5F']], { colour: CREAM });
}
