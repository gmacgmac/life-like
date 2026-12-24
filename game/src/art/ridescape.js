// What goes past on a ride (D153): houses, then fields, then the sea, by the season and the time
// of day. A journey is a camera and the way to tell how far through the ride each thing passes the
// middle of the screen, so the town can turn into fields without anything popping up.

import { SHADOW, alpha, lighter, darker, mix, rr, dot, fade, sprite, strip, scatter } from './paint.js';
import { LOOK, drawSky, drawFar, drawHills, drawTree, flowerBed, leafBall, snowCap } from './scenery.js';
import { drawSea, drawSand } from './coast.js';
import { PASS_SECS } from '../../data/sightings.js';

// How far something beside the road travels across the screen, and so how fast the road goes by.
const EDGE = 170;
const across = (view) => view.width + EDGE * 2;
export const passX = (view, p) => p * across(view) - EDGE;

// Buses, trains and planes face left, so the world slides right; walking home, it slides left.
export function rideJourney(view, s, seconds) {
  const speed = across(view) / PASS_SECS, start = 9000, mid = view.width / 2;
  return { camera: start - s * speed, when: (wx) => (start + mid - wx) / speed / seconds };
}
export function walkJourney(view, s, seconds, speed = 120) {
  const mid = view.width / 2;
  return { camera: 600 + s * speed, when: (wx) => (wx - 600 - mid) / speed / seconds };
}

// Each thing standing along the way, `gap` apart: paint(i, x on screen, how far through the ride).
export function along(view, journey, gap, paint, reach = 170) {
  const { camera } = journey;
  for (let i = Math.floor((camera - reach) / gap); i * gap < camera + view.width + reach; i++) paint(i, i * gap - camera, journey.when(i * gap));
}

const WALLS = ['#F5C9BE', '#FBE3BC', '#CFE0EE', '#DDD0EE', '#D3E9D4', '#F6D3DF', '#FFF1DC'];
const ROOFS = ['#C9868A', '#9F8FBD', '#86A0C0', '#C99A7C'];
const DOORS = ['#E07A86', '#5FA7A0', '#F2BE62', '#7C93D0', '#8F7BB8'];
const BOX = { w: 230, h: 330 };

// A house's shape, from its number: the painter and the lit windows both read it.
export function houseShape(i, town) {
  const v = ((i * 7 + 3) % 12 + 12) % 12, floors = town ? 3 - (v % 4 === 1 ? 1 : 0) : 2, w = 142 + (v * 29) % 34, cols = town ? 3 : 2;
  const tall = 72 + (floors - 1) * 58, windows = [];
  for (let f = 1; f < floors; f++) for (let k = 0; k < cols; k++) windows.push({ x: (w / cols) * (k + 0.5) - 15, y: -tall + 18 + (floors - 1 - f) * 58, w: 30, h: 34, r: v % 3 ? 6 : 15 });
  windows.push(town ? { x: 14, y: -56, w: w - 66, h: 44, r: 8 } : { x: 18, y: -56, w: 46, h: 34, r: 8 });
  return { v, w, floors, tall, windows, town };
}
export const houseWindows = (shape, x, ground) => shape.windows.map((r) => ({ ...r, x: r.x + x - shape.w / 2, y: r.y + ground }));

export function house(ctx, i, x, ground, season, town) {
  const s = houseShape(i, town);
  sprite(ctx, `ride-house-${season}-${town}-${s.v}`, x - s.w / 2 - 25, ground - BOX.h, BOX.w, BOX.h + 6, (c) => { c.translate(25, BOX.h); paintHouse(c, s, season); });
  return houseWindows(s, x, ground);
}

function paintHouse(c, { v, w, tall, windows, town }, season) {
  const L = LOOK[season], next = scatter(v + 200), wall = WALLS[v % 7], roof = ROOFS[v % 4], door = DOORS[(v * 3) % 5], high = 46 + (v % 3) * 10;
  const pitched = v % 3 !== 1;
  // Chimney, then the roof, then the wall over its foot.
  rr(c, w * 0.7, -tall - high - 14, 17, high, 3, fade(c, w * 0.7, 0, w * 0.7 + 17, 0, lighter(roof, 0.4), darker(roof, 0.2))); rr(c, w * 0.7 - 3, -tall - high - 17, 23, 7, 3, lighter(roof, 0.3));
  if (L.snow) snowCap(c, w * 0.7 - 2, -tall - high - 15, 21, 6, v);
  c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = roof; c.fillStyle = fade(c, 0, -tall - high, 0, -tall, lighter(roof, 0.3), roof);
  c.beginPath();
  if (pitched) { c.moveTo(-7, -tall + 4); c.lineTo(w / 2, -tall - high); c.lineTo(w + 7, -tall + 4); }
  else { c.moveTo(-7, -tall + 4); c.lineTo(20, -tall - high); c.lineTo(w - 20, -tall - high); c.lineTo(w + 7, -tall + 4); }
  c.closePath(); c.stroke(); c.fill();
  c.save(); c.clip(); c.strokeStyle = alpha(SHADOW, 0.18); c.lineWidth = 1.6;
  for (let y = -tall - high + 10, k = 0; y < -tall; y += 11, k++) for (let x = -10 + (k % 2) * 9; x < w + 10; x += 18) { c.beginPath(); c.arc(x, y - 5, 9, 0.35, Math.PI - 0.35); c.stroke(); }
  c.restore();
  rr(c, 0, -tall, w, tall + 2, 4, fade(c, 0, 0, w, 0, lighter(wall, 0.35), wall, darker(wall, 0.12)));
  for (let k = 0; k < 16; k++) rr(c, 5 + next() * (w - 28), -tall + 10 + next() * (tall - 22), 15, 6, 2.5, next() < 0.5 ? 'rgba(255,250,240,0.35)' : alpha(SHADOW, 0.07));
  if (pitched) { dot(c, w / 2, -tall - high * 0.36, 12, '#FFFBF2'); dot(c, w / 2, -tall - high * 0.36, 9, '#A9C6E4'); }
  rr(c, -6, -tall - 3, w + 12, 9, 4, '#FFF8EC');
  if (L.snow) {
    // Snow lying down both slopes, thickest at the eaves.
    c.strokeStyle = '#CFCBE8'; c.lineWidth = 12; c.lineCap = 'round'; const slope = (d) => { c.beginPath(); if (pitched) { c.moveTo(0, -tall - 6 + d); c.lineTo(w / 2, -tall - high - 3 + d); c.lineTo(w, -tall - 6 + d); } else { c.moveTo(1, -tall - 8 + d); c.lineTo(23, -tall - high - 3 + d); c.lineTo(w - 23, -tall - high - 3 + d); c.lineTo(w - 1, -tall - 8 + d); } c.stroke(); };
    slope(3); c.strokeStyle = '#FFFFFF'; slope(0); snowCap(c, -6, -tall - 1, w + 12, 6, v + 3);
  }
  windows.forEach(({ x, y, w: ww, h, r }, k) => {
    rr(c, x - 4, y - 4, ww + 8, h + 8, r + 3, '#FFFBF2'); rr(c, x, y, ww, h, r, fade(c, x, y, x + ww, y + h, '#A9C6E4', '#DDECF6'));
    c.save(); c.beginPath(); c.roundRect(x, y, ww, h, r); c.clip();
    const curtain = lighter(DOORS[(v + k) % 5], 0.45);
    if (k < windows.length - 1 || !town) for (const s of [0, 1]) { c.fillStyle = curtain; c.beginPath(); c.moveTo(x + s * ww, y); c.quadraticCurveTo(x + ww * (s ? 0.62 : 0.38), y + h * 0.4, x + s * ww, y + h); c.closePath(); c.fill(); }
    else for (let i = 0; i < 6; i++) { const px = x + 10 + i * ((ww - 14) / 6); ball2(c, px, y + h - 8 - (i % 2) * 3, 6.5, DOORS[(i + v) % 5]); }
    c.restore();
    c.strokeStyle = '#FFFBF2'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + ww / 2, y); c.lineTo(x + ww / 2, y + h); if (k < windows.length - 1) { c.moveTo(x, y + h * 0.45); c.lineTo(x + ww, y + h * 0.45); } c.stroke();
    rr(c, x - 6, y + h + 3, ww + 12, 5, 2.5, darker(wall, 0.22));
    if (k < windows.length - 1 && (k + v) % 2 === 0) for (let i = 0; i < 9; i++) dot(c, x - 2 + i * (ww / 8), y + h + 1 + next() * 3, 3, L.snow ? '#FFFFFF' : i % 3 ? L.blooms[i % L.blooms.length] : L.grass);
  });
  const dx = town ? w - 40 : w - 54;
  rr(c, dx - 4, -52, 36, 53, [18, 18, 2, 2], '#FFFBF2'); rr(c, dx, -48, 28, 49, [14, 14, 1, 1], fade(c, dx, 0, dx + 28, 0, lighter(door, 0.25), door)); dot(c, dx + 14, -36, 7, '#DDECF6'); dot(c, dx + 23, -21, 2.2, '#FFE59A');
  if (town) {
    // A striped awning over the shop window.
    const [a, b] = [door, '#FFFBF2'], n = 7, each = (w - 54) / n;
    for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? b : a; c.beginPath(); c.moveTo(12 + k * each, -72); c.lineTo(12 + (k + 1) * each, -72); c.lineTo(12 + (k + 1) * each, -58); c.arc(12 + (k + 0.5) * each, -58, each / 2, 0, Math.PI); c.closePath(); c.fill(); }
    if (L.snow) snowCap(c, 10, -70, w - 50, 5, v);
  } else flowerBed(c, 6, 1, w - 66, season, v + 9);
}
const ball2 = (c, x, y, r, colour) => { dot(c, x, y, r, colour); dot(c, x - r * 0.3, y - r * 0.35, r * 0.4, 'rgba(255,255,255,0.55)'); };

// Fields and hedges in the middle distance, a different crop in each.
const FIELD = { top: 330, high: 130 };
function fields(ctx, view, season) {
  strip(ctx, `ride-fields-${season}`, view, { depth: 0.55, period: 1500, top: FIELD.top, height: FIELD.high }, (c) => {
    const L = LOOK[season], next = scatter(301), y = (x) => 22 - Math.sin((x / 1500) * Math.PI * 4) * 10 - Math.sin((x / 1500) * Math.PI * 10 + 1) * 4, grass = L.grass;
    const shape = () => { c.beginPath(); c.moveTo(0, FIELD.high); for (let x = 0; x <= 1500; x += 10) c.lineTo(x, y(x)); c.lineTo(1500, FIELD.high); c.closePath(); };
    c.fillStyle = fade(c, 0, 8, 0, FIELD.high, mix(grass, L.sky[2], 0.3), grass); shape(); c.fill(); c.save(); shape(); c.clip();
    const crops = { winter: ['#F6F5FC', '#E3E3F2', '#FFFFFF', '#EDEAF6'], mild: ['#C9D8A8', '#D9C6A8', '#A9CC9A', '#DCD8B0'], spring: ['#C9ECB4', '#FCE88E', '#B4E2BE', '#E9DCC0'], summer: ['#FBE08C', '#A9DB90', '#F6CF86', '#C6A9EE'], autumn: ['#EBC07E', '#D9A77E', '#E9D494', '#C9B27E'] }[season];
    for (let k = 0; k < 7; k++) {
      const x = k * 214 + 12, w = 176, lean = 40;
      c.fillStyle = alpha(crops[k % 4], 0.82); c.beginPath(); c.moveTo(x + lean, y(x + lean) + 7); c.quadraticCurveTo(x + w * 0.5 + lean, y(x + w * 0.5) + 2, x + w, y(x + w) + 7); c.lineTo(x + w + 26, FIELD.high); c.lineTo(x - 14, FIELD.high); c.closePath(); c.fill();
      c.strokeStyle = L.snow ? alpha(SHADOW, 0.12) : 'rgba(255,255,255,0.32)'; c.lineWidth = 2;
      for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(x + lean + ((w - lean) * i) / 9, y(x + (w * i) / 9) + 7); c.lineTo(x - 14 + ((w + 40) * i) / 9, FIELD.high); c.stroke(); }
    }
    c.restore();
    // A hedge along the skyline and between the fields.
    for (let i = 0; i < 92; i++) { const x = 8 + i * 16.2, r = 7 + next() * 7, leaf = L.snow ? '#A9C2BE' : mix(L.leaf[1], '#7DB37E', season === 'spring' ? 0.75 : 0.35); dot(c, x, y(x) + 1, r, darker(leaf, 0.12)); dot(c, x - r * 0.2, y(x) - r * 0.3, r * 0.7, lighter(leaf, 0.22)); if (L.snow) dot(c, x, y(x) - r * 0.5, r * 0.8, '#FFFFFF', r * 0.45); }
    for (let k = 0; k < 4; k++) leafBall(c, 160 + k * 370, 24, 21, L.snow ? ['#9FBFBC', '#C3D6D8', '#FFFFFF'] : L.leaf, next, 24);
  });
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const ease = (v, from = 0, to = 1) => { const f = clamp01((v - from) / (to - from)); return f * f * (3 - 2 * f); };

// Everything behind the road, the rails or the path. `town` (0 to 1) brings the rooftops up; `sea`
// lets the land sink away until there is only the beach and the water beyond it.
export function drawLand(ctx, view, ground, { season, time, shower, t, town = 0, sea = 0 }) {
  drawSky(ctx, view, ground, { season, time, t });
  if (sea > 0) {
    const far = { ...view, camera: view.camera * 0.06 };
    drawSea(ctx, far, { season, time, t });
    drawSand(ctx, { ...view, camera: view.camera * 0.7 }, ground, { season, t });
  }
  if (sea >= 1) return;
  ctx.save();
  ctx.translate(0, ease(sea) * 290);
  // What is under the hills must not show through while they sink.
  ctx.fillStyle = LOOK[season].hill[1]; ctx.fillRect(0, ground - 60, view.width, 400);
  if (town < 1) { drawHills(ctx, view, ground - 40, season); fields(ctx, view, season); }
  if (town > 0) { ctx.globalAlpha = town; drawFar(ctx, view, ground, season); ctx.globalAlpha = 1; }
  ctx.restore();
}

// Trees and hedges between the houses and along the lane.
export function wayside(ctx, i, x, ground, season, t) {
  const kind = ((i % 5) + 5) % 5;
  if (kind === 1 && season !== 'winter') { hayBale(ctx, x, ground, season); return; }
  if (kind === 3) { gate(ctx, x, ground, season); return; }
  drawTree(ctx, x, ground + 2, season, Math.abs(i * 3 + 1), t, 0.82 + (Math.abs(i) % 3) * 0.1);
}
function hayBale(ctx, x, ground, season) {
  sprite(ctx, `bale-${season}`, x - 60, ground - 62, 120, 68, (c) => {
    c.translate(60, 62); dot(c, 0, 0, 50, alpha(SHADOW, 0.25), 5);
    for (const [bx, by, r] of [[-24, -21, 22], [24, -21, 22], [0, -40, 20]]) { dot(c, bx, by, r, fade(c, bx, by - r, bx, by + r, '#FFE9A8', '#E3B766')); c.strokeStyle = 'rgba(190,140,80,0.5)'; c.lineWidth = 1.8; for (let k = 1; k < 4; k++) { c.beginPath(); c.arc(bx, by, (r * k) / 4, k, k + 5); c.stroke(); } }
  });
}
function gate(ctx, x, ground, season) {
  sprite(ctx, `gate-${season}`, x - 96, ground - 66, 192, 72, (c) => {
    c.translate(96, 66); const L = LOOK[season];
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const px = s * (52 + k * 4), r = 13 - (k % 3) * 2; dot(c, px, -14 - (k % 2) * 9, r, L.snow ? '#B9CCC8' : mix(L.leaf[1], '#7DB37E', 0.6)); dot(c, px - 3, -19 - (k % 2) * 9, r * 0.6, L.snow ? '#FFFFFF' : lighter(mix(L.leaf[1], '#7DB37E', 0.6), 0.3)); }
    for (const px of [-46, 40]) rr(c, px, -48, 7, 49, 3, fade(c, px, 0, px + 7, 0, '#E6C7A6', '#B08A78'));
    for (const y of [-42, -30, -18]) rr(c, -42, y, 84, 5, 2.5, '#DDBB9A'); c.strokeStyle = '#C9A386'; c.lineWidth = 4; c.beginPath(); c.moveTo(-38, -16); c.lineTo(38, -40); c.stroke();
    if (L.snow) snowCap(c, -44, -42, 88, 5, 2);
  });
}

// The bank the rails run along: grass, sand by the sea, or snow.
export function verge(ctx, view, top, season, sand = 0) {
  const L = LOOK[season];
  strip(ctx, `ride-verge-${season}`, view, { depth: 1, period: 960, top: top - 14, height: view.height - top + 14 }, (c) => {
    const next = scatter(303), h = view.height - top + 14;
    c.fillStyle = fade(c, 0, 14, 0, h, lighter(L.grass, 0.18), darker(L.grass, 0.1)); c.fillRect(0, 14, 960, h);
    for (let i = 0; i < 190; i++) { const x = 5 + next() * 950, y = 15 + (i % 3) * 6 + next() * 4, tall = 8 + next() * 9; c.strokeStyle = L.snow ? '#FFFFFF' : mix(L.grass, '#4F9A6A', 0.1 + next() * 0.4); c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x, y - tall * 0.5, x + next() * 6 - 3, y - tall); c.stroke(); }
    for (const x of [90, 390, 700]) flowerBed(c, x, 26, 110, season, x);
  });
  if (sand > 0) { ctx.globalAlpha = sand * 0.75; ctx.fillStyle = L.snow ? '#EFE4DC' : '#F8E2B8'; ctx.fillRect(0, top + 4, view.width, view.height - top); ctx.globalAlpha = 1; }
}
