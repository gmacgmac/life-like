// The white town in Spain (D151): houses with flowerpots on their walls, the café and the arch into
// the square. Each `paint…` has the foot of the building at 0, 0, so the postcards (postcards.js)
// are pictures of the very same town.

import { SHADOW, alpha, lighter, darker, scatter, rr, dot, ball, fade, sprite, bricks } from './paint.js';
import { signBoard, BLUE, CREAM } from './sign.js';
import { tiles, spill } from './italyhouses.js';

const TILE = '#E09A74', TRIM = ['#6FB0DA', '#F2BE66', '#76C2AE', '#EE9A8A', '#8FA6E2'], LIME = '#FFFCF6';
const glass = (c, y, h) => fade(c, 0, y, 0, y + h, '#BCD8EE', '#EDF4F4');
// Painted tiles, blue and yellow on white, along a wall or round a door.
export function azulejos(c, x, y, w, h, size = 9) {
  for (let i = 0; i * size < w - 1; i++) for (let k = 0; k * size < h - 1; k++) {
    const tx = x + i * size, ty = y + k * size, r = size / 2;
    rr(c, tx + 0.3, ty + 0.3, size - 0.6, size - 0.6, 1.2, '#FDFBF4');
    c.fillStyle = (i + k) % 2 ? '#7FB4DE' : '#F4C66E'; c.beginPath(); c.moveTo(tx + r, ty + 1); c.lineTo(tx + size - 1, ty + r); c.lineTo(tx + r, ty + size - 1); c.lineTo(tx + 1, ty + r); c.closePath(); c.fill();
    dot(c, tx + r, ty + r, size * 0.14, '#FFFDF6');
  }
}

const WIN = { w: 28, h: 40, top: 30, gap: 64 };
const colsOf = (w) => (w > 155 ? [0.2, 0.5, 0.8] : [0.28, 0.72]);
export const casaHeight = (floors) => 72 + floors * 63;
// The windows with somebody home in the evening.
export const casaWindows = ({ x, w, floors, i }, g) => colsOf(w).flatMap((f, col) => Array.from({ length: floors }, (_, row) => ({ row, col, f })))
  .filter(({ row, col }) => (row + col * 2 + i) % 3 !== 0)
  .map(({ row, f }) => ({ x: x + w * f - WIN.w / 2, y: g - casaHeight(floors) + WIN.top + row * WIN.gap, w: WIN.w, h: WIN.h, r: 13 }));

export function paintCasa(c, { w, floors, i }, season) {
  const h = casaHeight(floors), trim = TRIM[i % TRIM.length], next = scatter(i + 140), full = { spring: 1.9, summer: 1.2, autumn: 0.9, mild: 0.8 }[season], flat = i % 3 === 1;
  dot(c, w / 2, 0, w * 0.56, alpha(SHADOW, 0.28), 5);
  rr(c, 0, -h, w, h, [6, 6, 0, 0], fade(c, 0, 0, w, 0, '#FFFFFF', LIME, '#EBE2EC'));
  // Whitewash is never quite even: warm patches, and a stone or two showing.
  for (let k = 0; k < 9; k++) dot(c, 10 + next() * (w - 20), -h + 20 + next() * (h - 40), 14 + next() * 22, alpha(k % 2 ? '#FFEFD6' : '#E6E0F2', 0.4), 8 + next() * 10);
  bricks(c, 4, -h + 14, w - 8, h - 50, '#E8DCD6', i + 161, 0.05);
  rr(c, 0, -22, w, 22, 0, fade(c, 0, -22, 0, 0, lighter(trim, 0.25), trim)); rr(c, 0, -24, w, 3, 1, alpha('#FFFFFF', 0.8));
  if (flat) {
    // A roof terrace: a low wall with pots along it.
    rr(c, -4, -h - 13, w + 8, 17, 5, fade(c, 0, -h - 13, 0, -h + 4, '#FFFFFF', '#E9DDE8')); rr(c, -6, -h - 16, w + 12, 6, 3, trim);
    for (const f of [0.18, 0.5, 0.82]) { spill(c, w * f - 14, -h - 26, 28, season, i * 7 + Math.round(f * 9), full); rr(c, w * f - 9, -h - 26, 18, 11, [2, 2, 5, 5], fade(c, w * f - 9, 0, w * f + 9, 0, '#F0B090', '#CC8270')); }
  } else { rr(c, 0, -h + 5, w, 10, 0, alpha(SHADOW, 0.14)); tiles(c, -9, -h + 1, w + 18, 22 + (i % 2) * 6, TILE); }
  const balcony = floors - 2;
  for (let row = 0; row < floors; row++) for (const [col, f] of colsOf(w).entries()) {
    const x = w * f - WIN.w / 2, y = -h + WIN.top + row * WIN.gap;
    rr(c, x - 5, y - 5, WIN.w + 10, WIN.h + 8, [18, 18, 4, 4], lighter(trim, 0.1)); rr(c, x - 2, y - 2, WIN.w + 4, WIN.h + 4, [15, 15, 3, 3], '#FFFFFF');
    rr(c, x, y, WIN.w, WIN.h, [13, 13, 2, 2], glass(c, y, WIN.h));
    c.save(); rr(c, x, y, WIN.w, WIN.h, [13, 13, 2, 2]); c.clip(); for (const s of [0, 1]) dot(c, x + s * WIN.w, y + 4, 9, 'rgba(255,255,255,0.8)', 27); c.restore();
    rr(c, x + WIN.w / 2 - 1, y, 2, WIN.h, 1, '#FFFFFF'); rr(c, x, y + 17, WIN.w, 2, 1, '#FFFFFF');
    if (row !== balcony) { for (let k = 0; k < 6; k++) rr(c, x - 3 + k * 6.6, y + 22, 1.4, 21, 0.7, '#7B7296'); rr(c, x - 5, y + 21, WIN.w + 10, 2.4, 1.2, '#7B7296'); spill(c, x - 6, y + WIN.h + 2, WIN.w + 12, season, i * 9 + row * 3 + col, full * 0.8); }
    // Little blue pots hung on the wall between the windows.
    if (col < colsOf(w).length - 1) { const px = w * (f + colsOf(w)[col + 1]) / 2, py = y + 21; spill(c, px - 7, py - 3, 14, season, i * 11 + row * 5 + col, full); c.fillStyle = fade(c, px - 6, 0, px + 6, 0, '#8CC3EA', '#4F8FC4'); c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px + 6, py); c.lineTo(px + 4, py + 9); c.lineTo(px - 4, py + 9); c.closePath(); c.fill(); }
  }
  const by = -h + WIN.top + balcony * WIN.gap + WIN.h + 6;
  rr(c, 8, by, w - 16, 6, 3, fade(c, 0, by, 0, by + 6, '#FFFFFF', '#D9CEDC')); rr(c, 11, by + 6, w - 22, 4, 1, alpha(SHADOW, 0.18));
  for (let x = 13; x < w - 11; x += 7) { rr(c, x, by - 21, 1.6, 21, 0.8, '#7B7296'); dot(c, x + 0.8, by - 10, 2, '#7B7296'); } rr(c, 9, by - 23, w - 18, 3, 1.5, '#7B7296');
  for (const x of w > 155 ? [14, w * 0.5 - 21, w - 56] : [13, w - 55]) spill(c, x, by - 19, 42, season, i * 13 + Math.round(x), full);
  // A wide wooden door with tiles round it, and a shop window under its own little awning.
  const dx = w * (i % 2 ? 0.28 : 0.72), ox = w * (i % 2 ? 0.72 : 0.28);
  c.save(); rr(c, dx - 25, -68, 50, 68, [25, 25, 0, 0]); c.clip(); azulejos(c, dx - 27, -72, 56, 74, 8); c.restore();
  rr(c, dx - 17, -59, 34, 59, [17, 17, 0, 0], fade(c, dx - 17, 0, dx + 17, 0, '#D9A582', '#C08B70', '#9F7468'));
  rr(c, dx - 1, -56, 2, 56, 1, alpha(SHADOW, 0.3)); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) dot(c, dx + s * 9, -42 + k * 13, 1.7, '#FFE3A6'); ball(c, dx + 4.5, -26, 2.2, '#FFE3A6');
  for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#FFFDF6' : trim; c.beginPath(); c.moveTo(ox - 27 + k * 9, -62); c.lineTo(ox - 18 + k * 9, -62); c.lineTo(ox - 18 + k * 9, -52); c.arc(ox - 22.5 + k * 9, -52, 4.5, 0, Math.PI); c.closePath(); c.fill(); }
  rr(c, ox - 24, -46, 48, 31, 5, '#FFFFFF'); rr(c, ox - 21, -43, 42, 25, 4, glass(c, -43, 25));
  for (let k = 0; k < 4; k++) dot(c, ox - 14 + k * 9.5, -22, 4, ['#F2A07E', '#7FB4DE', '#F6CF7A', '#F0A6BC'][(k + i) % 4], 4.8);
}
export const casa = (ctx, spec, g, season) => {
  const h = casaHeight(spec.floors);
  sprite(ctx, `spain-casa-${spec.i}-${spec.w}-${spec.floors}-${season}`, spec.x - 14, g - h - 48, spec.w + 28, h + 56, (c) => { c.translate(14, h + 48); paintCasa(c, spec, season); });
};

export const CAFE = { w: 264, h: 232 };
export const cafeWindows = (x, g) => [-98, 32].map((dx) => ({ x: x + dx, y: g - 84, w: 66, h: 52, r: 12 })).concat([-84, 0, 84].map((dx) => ({ x: x + dx - 14, y: g - 176, w: 28, h: 36, r: 13 })));
// The café: honey-coloured, with a coral and yellow awning and its door open.
export function cafe(ctx, x, g, season, open) {
  sprite(ctx, `spain-cafe-${season}-${open}`, x - 160, g - 280, 320, 288, (c) => {
    c.translate(160, 280);
    const { w, h } = CAFE, l = -w / 2, wall = '#FBDFA4';
    dot(c, 0, 0, w * 0.55, alpha(SHADOW, 0.28), 6);
    rr(c, l, -h, w, h, [8, 8, 0, 0], fade(c, l, 0, -l, 0, lighter(wall, 0.45), wall, darker(wall, 0.12)));
    const next = scatter(171); for (let k = 0; k < 9; k++) dot(c, l + 20 + next() * (w - 40), -h + 30 + next() * 150, 16 + next() * 22, 'rgba(255,250,236,0.3)', 9 + next() * 9);
    azulejos(c, l + 1, -20, w - 2, 20, 10);
    rr(c, l, -h + 5, w, 10, 0, alpha(SHADOW, 0.14)); tiles(c, l - 9, -h + 1, w + 18, 28, TILE);
    for (const dx of [-84, 0, 84]) { rr(c, dx - 19, -181, 38, 47, [18, 18, 4, 4], '#FFFFFF'); rr(c, dx - 14, -176, 28, 36, [13, 13, 2, 2], glass(c, -176, 36)); rr(c, dx - 1, -176, 2, 36, 1, '#FFFFFF'); spill(c, dx - 20, -136, 40, season, 176 + dx, season === 'spring' ? 1.9 : 1.1); }
    for (const dx of [-98, 32]) { rr(c, dx - 5, -89, 76, 62, 15, '#FFFFFF'); rr(c, dx, -84, 66, 52, 12, open ? fade(c, 0, -84, 0, -32, '#FFF0CC', '#FFDC9E') : glass(c, -84, 52)); }
    // Hams and garlic hanging in one window, jugs along the other.
    for (let k = 0; k < 3; k++) { rr(c, -84 + k * 19, -84, 1.4, 9, 0.7, '#A97C66'); c.save(); c.translate(-83 + k * 19, -66); dot(c, 0, 0, 6, k === 1 ? '#FFF6E6' : '#D98A78', k === 1 ? 7 : 10); c.restore(); }
    for (let k = 0; k < 4; k++) { rr(c, 39 + k * 14, -52, 10, 18, [3, 3, 5, 5], ['#7FB4DE', '#F4A08E', '#F6CF7A', '#8CCBB4'][k]); }
    rr(c, -27, -96, 54, 96, [27, 27, 0, 0], '#FFFFFF'); rr(c, -21, -89, 42, 89, [21, 21, 0, 0], fade(c, -21, 0, 21, 0, '#7FB9DE', '#5A97C6', '#4A7FB0')); rr(c, -13, -72, 26, 26, 13, open ? '#FFE9B8' : '#CBE0F0'); dot(c, 14, -38, 2.6, '#FFE3A6');
    for (let k = 0; k < 13; k++) { const a = -137 + k * 21, stripe = ['#F08F7E', '#FFF9EE', '#F8CD6C'][k % 3]; c.fillStyle = fade(c, 0, -128, 0, -98, lighter(stripe, 0.3), stripe); c.beginPath(); c.moveTo(a, -126); c.lineTo(a + 21, -126); c.lineTo(a + 21, -106); c.arc(a + 10.5, -106, 10.5, 0, Math.PI); c.closePath(); c.fill(); }
    rr(c, -140, -130, 280, 7, 3.5, '#E9A27E');
  });
  signBoard(ctx, x, g - CAFE.h + 9, open ? 'CAFÉ · PAELLA €4' : 'CAFÉ · CERRADO', { w: 206, h: 27, size: 13.5, colour: open ? CREAM : '#D3CBD6' });
}

// Two tables out in front, and between them a pan of paella as wide as a cartwheel.
export function cafeTables(ctx, x, g, t, open) {
  sprite(ctx, `spain-tables-${open}`, x - 140, g - 70, 280, 82, (c) => {
    c.translate(140, 66);
    for (const tx of [-88, 88]) {
      dot(c, tx, 3, 46, alpha(SHADOW, 0.26), 5);
      for (const s of [-1, 1]) { rr(c, tx + s * 43 - 2.5, -46, 5, 48, 2, '#D9A98A'); rr(c, tx + s * 35 - 12, -26, 24, 6, 3, '#E9BE9A'); rr(c, tx + s * 29 - 2, -22, 4, 24, 2, '#C79480'); }
      rr(c, tx - 3, -34, 6, 36, 3, '#8C82A8'); c.fillStyle = fade(c, tx - 32, 0, tx + 32, 0, '#FFFFFF', '#F2E6F0'); c.beginPath(); c.moveTo(tx - 33, -40); c.lineTo(tx + 33, -40); c.lineTo(tx + 29, -24); for (let k = 0; k < 4; k++) c.quadraticCurveTo(tx + 22 - k * 14.5, -17, tx + 14.5 - k * 14.5, -24); c.closePath(); c.fill();
      dot(c, tx, -40, 34, '#FFFDF8', 5.5); rr(c, tx - 5, -52, 9, 12, [3, 3, 4, 4], '#7FB4DE'); for (const [dx, colour] of [[-3, '#F08F9C'], [2, '#FFD66E'], [0, '#FFFFFF']]) dot(c, tx + dx, -55 - Math.abs(dx), 3, colour);
      if (open) { dot(c, tx + 17, -41, 7, '#F4C66E', 2.4); dot(c, tx - 18, -41, 6, '#F6D9C0', 2.2); }
    }
    dot(c, 0, 4, 40, alpha(SHADOW, 0.3), 5);
    for (const s of [-1, 1]) { rr(c, s * 22 - 2, -22, 4, 26, 2, '#7B7296'); }
    c.strokeStyle = '#6C6485'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 41, -24, 5, 0, Math.PI * 2); c.stroke(); }
    dot(c, 0, -22, 40, '#6C6485', 10); dot(c, 0, -24, 40, '#8A82A6', 9);
    if (!open) return;
    dot(c, 0, -25, 35, fade(c, -35, 0, 35, 0, '#FFDD86', '#F6BE52'), 7);
    const next = scatter(77); for (let k = 0; k < 60; k++) { const a = next() * 6.3, d = Math.sqrt(next()); dot(c, Math.cos(a) * d * 33, -25 + Math.sin(a) * d * 6, 1.1, next() < 0.5 ? '#FFF0BC' : '#E9A640'); }
    for (const [dx, dy, colour, r] of [[-20, -26, '#EE7F6A', 3.4], [-8, -22, '#7FB97A', 2.4], [4, -28, '#EE7F6A', 3.4], [16, -23, '#7FB97A', 2.4], [24, -26, '#EE7F6A', 3.2], [-14, -29, '#7FB97A', 2.2], [10, -21, '#FFF3B0', 3]]) dot(c, dx, dy, r, colour, r * 0.6);
  });
  if (open) for (let i = 0; i < 4; i++) { const f = (t * 0.22 + i / 4) % 1; dot(ctx, x - 12 + i * 8 + Math.sin(f * 5 + i) * 5, g - 34 - f * 44, 4 + f * 8, `rgba(255,252,246,${0.42 * Math.sin(f * Math.PI)})`); }
}

// The arch where the sand stops and the square begins, with a bell of its own.
export function arch(ctx, x, g, season) {
  sprite(ctx, `spain-arch-${season}`, x - 100, g - 306, 200, 314, (c) => {
    c.translate(100, 306);
    dot(c, 0, 1, 84, alpha(SHADOW, 0.26), 5);
    c.fillStyle = fade(c, -76, 0, 76, 0, '#FFFFFF', LIME, '#E6DCEA'); c.beginPath(); c.roundRect(-74, -236, 148, 236, [16, 16, 0, 0]); c.moveTo(-42, 0); c.lineTo(-42, -140); c.arc(0, -140, 42, Math.PI, 0); c.lineTo(42, 0); c.closePath(); c.fill('evenodd');
    c.lineWidth = 9; c.strokeStyle = '#F2BE66'; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-46, -140); c.arc(0, -140, 46, Math.PI, 0); c.lineTo(46, 0); c.stroke();
    for (const s of [-1, 1]) azulejos(c, s * 62 - 11, -30, 22, 30, 11);
    rr(c, -82, -242, 164, 12, 6, fade(c, 0, -242, 0, -230, lighter(TILE, 0.3), TILE));
    // The little bell tower on top.
    c.fillStyle = fade(c, -24, 0, 24, 0, '#FFFFFF', '#E9DFEC'); c.beginPath(); c.roundRect(-24, -288, 48, 48, [24, 24, 0, 0]); c.roundRect(-13, -276, 26, 34, [13, 13, 0, 0]); c.fill('evenodd');
    c.fillStyle = fade(c, -8, 0, 8, 0, '#FFE6A6', '#E9B45E'); c.beginPath(); c.moveTo(-9, -250); c.quadraticCurveTo(-7, -268, 0, -268); c.quadraticCurveTo(7, -268, 9, -250); c.closePath(); c.fill(); dot(c, 0, -249, 2.4, '#C98A5E');
    ball(c, 0, -291, 4, '#F6CE66');
    const full = { spring: 2, summer: 1.5, autumn: 0.9, mild: 0.8 }[season];
    spill(c, -76, -226, 46, season, 191, full); spill(c, -78, -210, 30, season, 192, full); spill(c, -76, -192, 18, season, 193, full); spill(c, 40, -228, 36, season, 194, full);
  });
  signBoard(ctx, x, g - 222, 'PLAZA →', { w: 112, h: 26, size: 13.5, colour: BLUE });
}
