// The buildings round the square in Italy (D150): painted houses with shutters and balconies, the
// little airport, the pizzeria and the church. Each `paint…` works on any canvas with the foot of
// the building at 0, 0, so the postcards (postcards.js) are pictures of the very same square.

import { SHADOW, alpha, mix, lighter, darker, scatter, rr, dot, ball, fade, sprite, bricks } from './paint.js';
import { LOOK, leafBall } from './scenery.js';
import { signBoard, BLUE, CREAM } from './sign.js';

const TILE = '#DB8D6C', SHUTTER = ['#7DB394', '#8CB4D0', '#6FA9A6', '#A9B77C'], WALL = ['#F6D191', '#F2B49A', '#F8E5C6', '#EFB3B0', '#F9CDA4', '#F3DBB0'];
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
const glass = (c, y, h) => fade(c, 0, y, 0, y + h, '#BCD6EC', '#EAF2F4');

// A low roof of round clay tiles, from x to x + w with its eaves at y.
export function tiles(c, x, y, w, high, colour = TILE) {
  c.fillStyle = fade(c, 0, y - high, 0, y, lighter(colour, 0.32), colour);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + high * 0.8, y - high); c.lineTo(x + w - high * 0.8, y - high); c.lineTo(x + w, y); c.closePath(); c.fill();
  c.save(); c.clip();
  for (let row = 1; row * 8 < high; row++) for (let k = 0; k * 10 < w; k++) line(c, alpha(darker(colour, 0.4), 0.35), 1.4, (p) => p.arc(x + k * 10 + (row % 2) * 5, y - row * 8, 5, 0.15, Math.PI - 0.15));
  c.restore();
  rr(c, x + high * 0.8 - 3, y - high - 3, w - high * 1.6 + 6, 6, 3, lighter(colour, 0.25));
  const n = Math.round(w / 11), step = w / n;
  for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? lighter(colour, 0.16) : colour; c.beginPath(); c.roundRect(x + k * step + 0.4, y - 6, step - 0.8, 12, [3, 3, step / 2, step / 2]); c.fill(); }
}

// Flowers spilling over an edge at y, from x to x + w.
export function spill(c, x, y, w, season, seed, full = 1) {
  const L = LOOK[season], next = scatter(seed), green = season === 'autumn' ? '#A9A566' : mix(L.grass, '#5FA36E', 0.55);
  for (let i = 0; i < (w / 2.6) * full; i++) dot(c, x + next() * w, y - 5 + next() * 11, 2.6 + next() * 1.6, next() < 0.5 ? green : lighter(green, 0.3));
  const n = (w / { spring: 1.7, summer: 2.6, autumn: 3.4, mild: 3.6 }[season]) * full;
  for (let i = 0; i < n; i++) dot(c, x + next() * w, y - 7 + next() * 13, 1.9 + next() * 1.1, L.blooms[Math.floor(next() * L.blooms.length)]);
}

const WIN = { w: 27, h: 38, top: 32, gap: 63 };
const colsOf = (w) => (w > 150 ? [0.2, 0.5, 0.8] : [0.28, 0.72]);
export const houseHeight = (floors) => 76 + floors * 62;
// The windows with somebody home in the evening.
export const houseWindows = ({ x, w, floors, i }, g) => colsOf(w).flatMap((f, col) => Array.from({ length: floors }, (_, row) => ({ row, col, f })))
  .filter(({ row, col }) => (row * 2 + col + i) % 3 !== 0)
  .map(({ row, f }) => ({ x: x + w * f - WIN.w / 2, y: g - houseHeight(floors) + WIN.top + row * WIN.gap, w: WIN.w, h: WIN.h, r: 11 }));

export function paintHouse(c, { w, floors, i }, season) {
  const h = houseHeight(floors), wall = WALL[i % WALL.length], shut = SHUTTER[i % SHUTTER.length], next = scatter(i + 40), cols = colsOf(w);
  dot(c, w / 2, 0, w * 0.56, alpha(SHADOW, 0.28), 5);
  rr(c, 0, -h, w, h, [5, 5, 0, 0], fade(c, 0, 0, w, 0, lighter(wall, 0.42), wall, darker(wall, 0.13)));
  bricks(c, 3, -h + 14, w - 6, h - 40, wall, i + 61, 0.09);
  // Where the sun has faded the paint.
  for (let k = 0; k < 7; k++) dot(c, next() * w, -h + 20 + next() * (h - 50), 16 + next() * 20, alpha(lighter(wall, 0.8), 0.2), 8 + next() * 10);
  for (let k = 0; k * 19 < w - 4; k++) rr(c, k * 19 + 1, -13, 17.5, 13, 3, k % 2 ? darker(wall, 0.2) : darker(wall, 0.28));
  rr(c, 0, -h + 5, w, 11, 0, alpha(SHADOW, 0.16));
  if (i % 2) { rr(c, w * 0.7, -h - 46, 15, 30, 3, fade(c, w * 0.7, 0, w * 0.7 + 15, 0, lighter(wall, 0.3), darker(wall, 0.18))); rr(c, w * 0.7 - 3, -h - 50, 21, 7, 3, TILE); }
  tiles(c, -9, -h + 1, w + 18, 24 + (i % 3) * 5);
  const balcony = floors - 2;   // the row that has a balcony right across it
  for (let row = 0; row < floors; row++) for (const f of cols) {
    const x = w * f - WIN.w / 2, y = -h + WIN.top + row * WIN.gap, tall = row === balcony ? WIN.h + 6 : WIN.h;
    rr(c, x - 3.5, y - 3.5, WIN.w + 7, tall + 6, [14, 14, 4, 4], '#FFF9EC');
    rr(c, x, y, WIN.w, tall, [11, 11, 2, 2], glass(c, y, tall));
    c.save(); rr(c, x, y, WIN.w, tall, [11, 11, 2, 2]); c.clip();
    for (const s of [0, 1]) dot(c, x + s * WIN.w, y + 4, 9, 'rgba(255,255,255,0.75)', 26);
    c.restore();
    rr(c, x + WIN.w / 2 - 1, y, 2, tall, 1, '#FFF9EC'); rr(c, x, y + 15, WIN.w, 2, 1, '#FFF9EC');
    for (const s of [-1, 1]) {
      const sx = s < 0 ? x - 16 : x + WIN.w + 4;
      rr(c, sx, y - 1, 12, tall + 2, 3, fade(c, sx, 0, sx + 12, 0, lighter(shut, s < 0 ? 0.35 : 0.1), shut));
      for (let k = 0; k * 4.6 < tall - 6; k++) rr(c, sx + 2.2, y + 3 + k * 4.6, 7.6, 1.7, 0.8, alpha(darker(shut, 0.5), 0.35));
    }
    if (row !== balcony) { rr(c, x - 6, y + tall + 3, WIN.w + 12, 6, 2.5, fade(c, 0, y + tall + 3, 0, y + tall + 9, '#E3A283', '#C98470')); spill(c, x - 4, y + tall + 2, WIN.w + 8, season, i * 9 + row * 3 + Math.round(f * 10), season === 'spring' ? 1.2 : 0.8); }
  }
  const by = -h + WIN.top + balcony * WIN.gap + WIN.h + 8;
  rr(c, 9, by - 2, w - 18, 7, 3, fade(c, 0, by - 2, 0, by + 5, '#FFF6E8', '#D9C2BC')); rr(c, 12, by + 5, w - 24, 4, 1, alpha(SHADOW, 0.2));
  for (let x = 14; x < w - 12; x += 7) rr(c, x, by - 21, 1.6, 20, 0.8, '#7B7296'); rr(c, 10, by - 23, w - 20, 3, 1.5, '#7B7296');
  for (const x of w > 150 ? [15, w * 0.5 - 20, w - 55] : [14, w - 54]) spill(c, x, by - 19, 40, season, i * 13 + Math.round(x), season === 'spring' ? 1.6 : 1.1);
  // A round-topped door, and a shop window or a bench beside it.
  const dx = w * (i % 2 ? 0.27 : 0.73);
  rr(c, dx - 21, -61, 42, 61, [21, 21, 0, 0], '#FFF6E6'); rr(c, dx - 16.5, -56, 33, 56, [16.5, 16.5, 0, 0], fade(c, dx - 16, 0, dx + 16, 0, lighter(shut, 0.12), shut, darker(shut, 0.22)));
  rr(c, dx - 1, -52, 2, 52, 1, alpha(SHADOW, 0.25)); for (const s of [-1, 1]) rr(c, dx + s * 8 - 4.5, -38, 9, 28, 3, 'rgba(255,255,255,0.2)'); dot(c, dx + 4, -26, 2, '#FFE3A0');
  const ox = w * (i % 2 ? 0.7 : 0.3);
  for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#FFFBF2' : shut; c.beginPath(); c.moveTo(ox - 27 + k * 9, -58); c.lineTo(ox - 18 + k * 9, -58); c.lineTo(ox - 18 + k * 9, -48); c.arc(ox - 22.5 + k * 9, -48, 4.5, 0, Math.PI); c.closePath(); c.fill(); }
  rr(c, ox - 24, -43, 48, 30, 5, '#FFF6E6'); rr(c, ox - 21, -40, 42, 25, 4, glass(c, -40, 25));
  for (let k = 0; k < 4; k++) dot(c, ox - 14 + k * 9.5, -19, 4, ['#F2A07E', '#F6CF7A', '#A9D3A0', '#F0A6BC'][(k + i) % 4], 4.6);
}
export const house = (ctx, spec, g, season) => {
  const h = houseHeight(spec.floors);
  sprite(ctx, `italy-house-${spec.i}-${spec.w}-${spec.floors}-${season}`, spec.x - 14, g - h - 60, spec.w + 28, h + 68, (c) => { c.translate(14, h + 60); paintHouse(c, spec, season); c.setTransform(1, 0, 0, 1, 0, 0); });
};

// A clay pot: a lemon tree, or a heap of flowers.
export function pot(ctx, x, g, season, lemon = false) {
  sprite(ctx, `italy-pot-${lemon}-${season}`, x - 34, g - 110, 68, 116, (c) => {
    c.translate(34, 110);
    dot(c, 0, 0, 20, alpha(SHADOW, 0.3), 4);
    if (lemon) {
      rr(c, -2.5, -62, 5, 38, 2, '#A97C66'); leafBall(c, 0, -76, 24, ['#6BA57C', '#8CC48E', '#C3E3A6'], scatter(83), 44);
      if (season !== 'autumn') for (const [dx, dy] of [[-13, -78], [4, -90], [14, -72], [-3, -66], [-9, -92]]) { dot(c, dx, dy, 4, '#FFDB57', 4.8); dot(c, dx - 1.2, dy - 1.5, 1.3, '#FFF3B8'); }
    }
    c.fillStyle = fade(c, -17, 0, 17, 0, '#EDB295', '#D98F74', '#BC7468'); c.beginPath(); c.moveTo(-16, -26); c.lineTo(16, -26); c.lineTo(11, 0); c.quadraticCurveTo(0, 3, -11, 0); c.closePath(); c.fill();
    rr(c, -19, -30, 38, 8, 4, fade(c, -19, 0, 19, 0, '#F4C1A6', '#D68C72'));
    if (!lemon) spill(c, -20, -34, 40, season, 88, 1.8); else spill(c, -14, -30, 28, season, 89, 0.5);
  });
}

const AIR = { w: 270, h: 168 };
// The two side panes light up at night. The middle stays dark, as the gate sign hangs over it.
export const airportWindows = (x, g) => [-115, 61].map((dx, i) => ({ x: x + dx, y: g - 108, w: 54, h: 58, r: i ? [2, 11, 11, 2] : [11, 2, 2, 11] }));
// The little airport: cream walls, a wide window on the runway, and a striped wind sock.
const ITALIAN = { id: 'italy', name: 'AEROPORTO', gate: 'GATE 2 → HOME', roof: TILE, colour: BLUE, sock: '#F08A7E' };
export function aeroporto(ctx, x, g, t, season, { id, name, gate, roof, colour, sock } = ITALIAN) {
  sprite(ctx, `${id}-airport-${season}`, x - 160, g - 210, 320, 218, (c) => {
    c.translate(160, 210);
    const { w, h } = AIR, l = -w / 2;
    dot(c, 0, 0, w * 0.55, alpha(SHADOW, 0.28), 6);
    rr(c, l, -h, w, h, [26, 26, 0, 0], fade(c, l, 0, -l, 0, '#FFFBF0', '#F8E9D2', '#E8D3C8'));
    rr(c, l, -14, w, 14, 0, '#DDBFB0');
    rr(c, l - 8, -h - 6, w + 16, 15, 7.5, fade(c, 0, -h - 6, 0, -h + 9, lighter(roof, 0.3), roof));
    rr(c, l + 16, -112, w - 32, 66, 14, '#FFFFFF'); rr(c, l + 20, -108, w - 40, 58, 11, fade(c, 0, -108, 0, -50, '#A9D0EE', '#E6F2F6'));
    c.save(); rr(c, l + 20, -108, w - 40, 58, 11); c.clip();
    // A plane waiting on the grass outside.
    dot(c, 0, -44, 150, '#A9D6A0', 13); c.translate(-66, -72); rr(c, -34, -8, 74, 17, 9, '#FFFFFF'); c.fillStyle = '#6DBE9A'; c.beginPath(); c.moveTo(-32, -4); c.lineTo(-43, -25); c.lineTo(-31, -25); c.lineTo(-17, -6); c.closePath(); c.fill();
    for (let k = 0; k < 5; k++) dot(c, -14 + k * 9, -1, 2.3, '#8FB8DC'); c.fillStyle = '#D9E4EE'; c.beginPath(); c.moveTo(-6, 3); c.lineTo(14, 3); c.lineTo(-4, 17); c.lineTo(-13, 17); c.closePath(); c.fill();
    c.restore();
    for (const dx of [-60, 60]) rr(c, dx - 1.5, -108, 3, 58, 1, '#FFFFFF');
    rr(c, -40, -88, 80, 88, [18, 18, 0, 0], '#FFFFFF');
    for (const s of [-1, 1]) { const dx = s < 0 ? -35 : 1.5; rr(c, dx, -83, 33.5, 83, [s < 0 ? 14 : 3, s < 0 ? 3 : 14, 0, 0], fade(c, 0, -83, 0, 0, '#CBE2F2', '#F6EBD6')); rr(c, s * 6 - 1.5, -44, 3, 16, 1.5, '#8C82A8'); }
    spill(c, l + 18, -46, 68, season, 91); spill(c, 50, -46, 68, season, 92);
  });
  signBoard(ctx, x, g - AIR.h + 13, `✈️  ${name}`, { w: 214, h: 32, size: 16, colour });
  signBoard(ctx, x, g - 116, gate, { h: 23, size: 11.5 });
  // The wind sock fills and drops.
  const px = x + 118, py = g - AIR.h - 6, blow = Math.sin(t * 1.4) * 4;
  rr(ctx, px - 1.5, py - 44, 3, 46, 1.5, '#8C82A8');
  for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#FFFBF4' : sock; const a = px + k * 9, b = a + 9.5, y = (q) => py - 40 + (q - px) * 0.16 + Math.sin(t * 5 + q * 0.1) * 1.4 + blow * ((q - px) / 40); ctx.beginPath(); ctx.moveTo(a, y(a) - 7 + k); ctx.lineTo(b, y(b) - 6 + k); ctx.lineTo(b, y(b) + 6 - k); ctx.lineTo(a, y(a) + 7 - k); ctx.closePath(); ctx.fill(); }
}

export const PIZZA = { w: 270, h: 224 };
export const pizzeriaWindows = (x, g) => [-108, 38].map((dx) => ({ x: x + dx, y: g - 84, w: 70, h: 54, r: 10 })).concat([-86, 0, 86].map((dx) => ({ x: x + dx - 14, y: g - 204, w: 28, h: 38, r: 12 })));
// Coral walls, a red, white and green awning, and a baker's oven glowing in the window.
export function pizzeria(ctx, x, g, season, open) {
  sprite(ctx, `italy-pizzeria-${season}-${open}`, x - 160, g - 280, 320, 288, (c) => {
    c.translate(160, 280);
    const { w, h } = PIZZA, l = -w / 2, wall = '#F0A98E';
    dot(c, 0, 0, w * 0.55, alpha(SHADOW, 0.28), 6);
    rr(c, l, -h, w, h, [5, 5, 0, 0], fade(c, l, 0, -l, 0, lighter(wall, 0.42), wall, darker(wall, 0.12)));
    bricks(c, l + 3, -h + 14, w - 6, h - 30, wall, 77, 0.12);
    rr(c, l, -h + 5, w, 11, 0, alpha(SHADOW, 0.16));
    rr(c, l + 26, -h - 48, 20, 34, 4, fade(c, l + 26, 0, l + 46, 0, '#F9CDB4', '#D99B84')); rr(c, l + 22, -h - 53, 28, 8, 4, TILE);
    tiles(c, l - 10, -h + 1, w + 20, 30);
    for (const { x: wx, y: wy, w: ww, h: wh } of pizzeriaWindows(0, 0).slice(2)) {
      rr(c, wx - 4, wy - 4, ww + 8, wh + 7, [15, 15, 4, 4], '#FFF9EC'); rr(c, wx, wy, ww, wh, [12, 12, 2, 2], glass(c, wy, wh)); rr(c, wx + ww / 2 - 1, wy, 2, wh, 1, '#FFF9EC');
      for (const s of [-1, 1]) { const sx = s < 0 ? wx - 17 : wx + ww + 4; rr(c, sx, wy - 1, 13, wh + 2, 3, '#7DB394'); for (let k = 0; k < 7; k++) rr(c, sx + 2, wy + 3 + k * 5, 9, 1.7, 0.8, 'rgba(70,90,110,0.28)'); }
      rr(c, wx - 7, wy + wh + 3, ww + 14, 6, 2.5, '#D98F74'); spill(c, wx - 5, wy + wh + 2, ww + 10, season, Math.round(wx + 300), 1.1);
    }
    // Two big windows: the oven in one, pizzas in the other.
    for (const [k, { x: wx, y: wy, w: ww, h: wh, r }] of pizzeriaWindows(0, 0).slice(0, 2).entries()) {
      rr(c, wx - 5, wy - 5, ww + 10, wh + 10, r + 4, '#FFF9EC'); rr(c, wx, wy, ww, wh, r, open ? fade(c, 0, wy, 0, wy + wh, '#FFE9B4', '#FFCF94') : fade(c, 0, wy, 0, wy + wh, '#A9A4C4', '#C9BFD2'));
      c.save(); rr(c, wx, wy, ww, wh, r); c.clip();
      if (k === 0) { dot(c, wx + 35, wy + wh + 2, 31, '#E4B090', 38); dot(c, wx + 35, wy + wh + 2, 19, '#7A5668', 25); if (open) { dot(c, wx + 35, wy + wh, 15, '#FF9E5E', 15); dot(c, wx + 35, wy + wh + 2, 9, '#FFE08A', 10); } }
      else { rr(c, wx, wy + 40, ww, 4, 1, '#C99B78'); for (const [px, py, r2] of [[19, 26, 15], [50, 29, 13]]) { dot(c, wx + px, wy + py, r2, '#E8B070'); dot(c, wx + px, wy + py, r2 * 0.8, '#F4785E'); dot(c, wx + px, wy + py, r2 * 0.7, '#FFE4A0'); for (let q = 0; q < 5; q++) dot(c, wx + px + Math.cos(q * 1.26) * r2 * 0.42, wy + py + Math.sin(q * 1.26) * r2 * 0.42, r2 * 0.14, q % 2 ? '#6FB07C' : '#E0584E'); } }
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 8, wy + 30); c.lineTo(wx + 28, wy - 4); c.stroke();
      c.restore();
    }
    rr(c, -25, -80, 50, 80, [25, 25, 0, 0], '#FFF9EC'); rr(c, -20, -75, 40, 75, [20, 20, 0, 0], fade(c, -20, 0, 20, 0, '#93C7A6', '#6FAE8B', '#5B9280'));
    rr(c, -13, -64, 26, 26, [13, 13, 4, 4], open ? '#FFE3A6' : '#B9B2CC'); dot(c, 13, -30, 2.6, '#FFE3A0');
    for (let k = 0; k < 14; k++) {
      const stripe = ['#6FB58C', '#FFFBF2', '#EE7F78', '#FFFBF2'][k % 4], ax = l + 5 + k * ((w - 10) / 14), sw = (w - 10) / 14;
      c.fillStyle = fade(c, 0, -120, 0, -90, lighter(stripe, 0.22), stripe); c.beginPath(); c.moveTo(ax, -122); c.lineTo(ax + sw, -122); c.lineTo(ax + sw, -100); c.arc(ax + sw / 2, -100, sw / 2, 0, Math.PI); c.closePath(); c.fill();
    }
    rr(c, l + 3, -125, w - 6, 6, 3, '#FFF9EC');
  });
  signBoard(ctx, x, g - 160, '🍕  PIZZERIA', { w: 190, h: 32, size: 17, colour: CREAM, ink: '#3E8A62' });
}

// Vines grown over a wooden frame, with a table and stools under them. Grapes hang there in autumn.
export function pergola(ctx, x, g, season) {
  sprite(ctx, `italy-pergola-${season}`, x - 104, g - 178, 208, 186, (c) => {
    c.translate(104, 178);
    const next = scatter(96), L = LOOK[season], leaf = season === 'mild' ? ['#8FA58A', '#A9BC98', '#CBD6B0'] : season === 'autumn' ? L.leaf : ['#6FB07C', '#8FCB8A', '#C4E6A6'];
    dot(c, 0, 0, 92, alpha(SHADOW, 0.24), 6);
    for (const px of [-86, 86]) rr(c, px - 4, -144, 8, 145, 3, fade(c, px - 4, 0, px + 4, 0, '#DDB496', '#B98A72'));
    for (const py of [-148, -136]) rr(c, -98, py, 196, 6, 3, '#CFA184');
    // The table with its checked cloth, a pizza and two stools.
    for (const s of [-1, 1]) { rr(c, s * 56 - 13, -30, 26, 7, 3.5, '#8FC3A4'); for (const d of [-8, 8]) rr(c, s * 56 + d - 1.5, -25, 3, 26, 1.5, '#8C82A8'); }
    rr(c, -2.5, -46, 5, 46, 2, '#8C82A8'); rr(c, -16, -3, 32, 5, 2.5, '#8C82A8');
    c.save(); c.beginPath(); c.moveTo(-36, -52); c.lineTo(36, -52); c.lineTo(40, -32); for (let k = 0; k < 6; k++) c.quadraticCurveTo(33.5 - k * 13.3, -26 - (k % 2) * 7, 26.7 - k * 13.3, -32); c.closePath(); c.fillStyle = '#FFFBF4'; c.fill(); c.clip();
    for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) if ((r + k) % 2) rr(c, -40 + k * 6.4, -53 + r * 6.4, 6.4, 6.4, 0, '#F29A92'); c.restore();
    dot(c, 0, -53, 17, '#E8B070', 4.4); dot(c, 0, -54, 13.5, '#FFE4A0', 3.2); for (const d of [-7, 1, 8]) dot(c, d, -54, 1.9, '#E0584E', 1.2);
    for (let i = 0; i < (season === 'mild' ? 9 : 17); i++) leafBall(c, -92 + (i / (season === 'mild' ? 8 : 16)) * 184, -146 + Math.sin(i * 1.7) * 6, 12 + next() * 7, leaf, next, 22);
    for (const px of [-86, 86]) for (let k = 0; k < 6; k++) leafBall(c, px + next() * 10 - 5, -128 + k * 15, 7 + next() * 3 - k * 0.5, leaf, next, 9);
    if (season === 'autumn') for (const [gx, gy] of [[-66, -124], [-38, -120], [-10, -125], [24, -119], [54, -124], [76, -118]]) { for (let r = 0; r < 4; r++) for (let k = 0; k <= 3 - r; k++) ball(c, gx - (3 - r) * 2.7 + k * 5.4, gy + r * 4.8, 3.3, k % 2 ? '#9A78C4' : '#8361AE'); }
    if (season === 'mild') for (let i = 0; i <= 14; i++) dot(c, -90 + i * 12.9, -132 + Math.abs(Math.sin(i * 0.9)) * 8, 2.6, ['#FFD66E', '#FF9FB2', '#8FDCA8'][i % 3]);
  });
}

export const churchWindows = (x, g) => [{ x: x - 44, y: g - 176, w: 48, h: 48, r: 24 }, { x: x - 95, y: g - 116, w: 20, h: 52, r: 10 }, { x: x + 35, y: g - 116, w: 20, h: 52, r: 10 }];
export function paintChurch(c, season) {
  const stone = '#FAEBCF';
  dot(c, 10, 0, 160, alpha(SHADOW, 0.28), 6);
  // The bell tower behind, then the front with its round window.
  rr(c, 88, -330, 66, 330, [4, 4, 0, 0], fade(c, 88, 0, 154, 0, lighter('#F2D7B4', 0.35), '#F2D7B4', '#D9B7A2')); bricks(c, 90, -318, 62, 312, '#F2D7B4', 78, 0.16);
  for (const y of [-246, -160]) rr(c, 84, y, 74, 7, 3, '#FFF6E6'); rr(c, 113, -222, 16, 34, 8, '#A9A2C4'); rr(c, 113, -136, 16, 34, 8, '#A9A2C4');
  rr(c, 101, -312, 40, 56, [20, 20, 3, 3], '#8E86AC'); rr(c, 97, -258, 48, 6, 3, '#FFF6E6');
  c.fillStyle = fade(c, 80, 0, 162, 0, '#EBA486', '#D17F68'); c.strokeStyle = '#D98F74'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(83, -331); c.lineTo(121, -372); c.lineTo(159, -331); c.closePath(); c.fill(); c.stroke();
  dot(c, 121, -379, 4.4, '#FFD98A'); rr(c, 119.8, -396, 2.4, 15, 1, '#E8B85E'); rr(c, 115.5, -392, 11, 2.4, 1, '#E8B85E');
  rr(c, -120, -204, 206, 204, 0, fade(c, -120, 0, 86, 0, lighter(stone, 0.5), stone, darker(stone, 0.12)));
  bricks(c, -118, -200, 202, 190, stone, 79, 0.1);
  c.fillStyle = fade(c, 0, -264, 0, -200, lighter(stone, 0.5), stone); c.beginPath(); c.moveTo(-124, -202); c.lineTo(-17, -262); c.lineTo(90, -202); c.closePath(); c.fill();
  line(c, '#E09A7C', 9, (p) => { p.moveTo(-131, -203); p.lineTo(-17, -266); p.lineTo(97, -203); }); line(c, '#F3BC9E', 3, (p) => { p.moveTo(-131, -206); p.lineTo(-17, -269); p.lineTo(97, -206); });
  rr(c, -126, -205, 218, 8, 3, '#FFF9EC');
  for (const px of [-114, 68]) { rr(c, px, -197, 13, 186, 4, fade(c, px, 0, px + 13, 0, '#FFFFFF', '#E6D2C6')); rr(c, px - 3, -199, 19, 7, 3, '#FFF9EC'); rr(c, px - 3, -13, 19, 13, 3, '#E6D2C6'); }
  dot(c, -20, -152, 31, '#FFF9EC'); dot(c, -20, -152, 24, '#A9CDE8');
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; dot(c, -20 + Math.cos(a) * 14.5, -152 + Math.sin(a) * 14.5, 5.6, ['#F6A6B4', '#FBD98A', '#A9DDB4', '#C5B2EE'][k % 4]); } dot(c, -20, -152, 6, '#FFE9AE');
  for (const { x, y, w, h } of churchWindows(0, 0).slice(1)) { rr(c, x - 4, y - 4, w + 8, h + 8, 14, '#FFF9EC'); rr(c, x, y, w, h, 10, fade(c, 0, y, 0, y + h, '#B4D6EC', '#F6D6DE')); }
  rr(c, -54, -100, 68, 100, [34, 34, 0, 0], '#FFF9EC'); rr(c, -48, -94, 56, 94, [28, 28, 0, 0], fade(c, -48, 0, 8, 0, '#CF9E82', '#B28070')); rr(c, -21, -92, 2, 92, 1, alpha(SHADOW, 0.35));
  for (const dx of [-35, -7]) for (const dy of [-66, -36]) rr(c, dx - 8, dy, 17, 24, 4, 'rgba(255,240,220,0.24)');
  for (const dx of [-25, -15]) dot(c, dx, -44, 2.4, '#FFE3A0');
  rr(c, -64, -7, 88, 8, 3, '#EAD8CC');
  if (season === 'mild') { for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; dot(c, -20 + Math.cos(a) * 12, -112 + Math.sin(a) * 12, 5, k % 2 ? '#6FA58A' : '#8CC4A4'); } for (const s of [-1, 1]) dot(c, -20 + s * 5, -101, 5, '#E0607A', 3.6); }
}
export function church(ctx, x, g, t, season) {
  sprite(ctx, `italy-church-${season}`, x - 156, g - 404, 326, 412, (c) => { c.translate(156, 404); paintChurch(c, season); });
  const swing = Math.sin(t * 1.8) * 0.3;
  ctx.save(); ctx.translate(x + 121, g - 306); ctx.rotate(swing);
  ctx.fillStyle = fade(ctx, -12, 0, 12, 0, '#FFE6A4', '#E0A84E'); ctx.beginPath(); ctx.moveTo(-4, 6); ctx.quadraticCurveTo(-11, 10, -11, 26); ctx.lineTo(-14, 31); ctx.lineTo(14, 31); ctx.lineTo(11, 26); ctx.quadraticCurveTo(11, 10, 4, 6); ctx.closePath(); ctx.fill();
  dot(ctx, -swing * 9, 34, 3.4, '#B98A5E'); ctx.restore();
}
