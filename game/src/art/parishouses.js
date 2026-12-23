// Paris (D152): cream houses with blue slate roofs and iron balconies, the café and the bakery at the
// foot of two of them, the Eiffel Tower, and the huts of the Christmas market. Each `paint…` has the foot of
// the building at 0, 0, so the postcards (postcards.js) are pictures of the very same city.

import { SHADOW, alpha, lighter, darker, scatter, rr, dot, ball, fade, sprite, bricks } from './paint.js';
import { LOOK, halo, snowCap } from './scenery.js';
import { signBoard, BLUE, CREAM, RED } from './sign.js';
import { spill } from './italyhouses.js';
import { BULBS } from './abroad.js';

const STONE = ['#F8E9D2', '#F6DFCB', '#F1E4DA', '#F9ECD0'], SLATE = '#8D9DC8', IRON = '#6F6690', FRONT = ['#86B7D8', '#E59A93', '#8FC0A6', '#B7A2DC'];
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
const glass = (c, y, h) => fade(c, 0, y, 0, y + h, '#C3D3F0', '#F6E6E4');
const WIN = { w: 25, h: 41, top: 18, gap: 60 }, GROUND_FLOOR = 82, ROOF = 46;
const colsOf = (w) => (w > 220 ? [0.13, 0.38, 0.62, 0.87] : [0.2, 0.5, 0.8]);

export const maisonHeight = (floors) => GROUND_FLOOR + floors * WIN.gap + 6;
// The windows with somebody home.
export const maisonWindows = ({ x, w, floors, i }, g) => colsOf(w).flatMap((f, col) => Array.from({ length: floors }, (_, row) => ({ row, col, f })))
  .filter(({ row, col }) => (row * 2 + col + i) % 3 !== 1)
  .map(({ row, f }) => ({ x: x + w * f - WIN.w / 2, y: g - maisonHeight(floors) + WIN.top + row * WIN.gap, w: WIN.w, h: WIN.h, r: 6 }));

// `shop` leaves the ground floor bare for a shop front to be put on it.
export function paintMaison(c, { w, floors, i, shop = false }, season) {
  const h = maisonHeight(floors), wall = STONE[i % STONE.length], next = scatter(i + 240), snow = LOOK[season].snow, cols = colsOf(w);
  dot(c, w / 2, 0, w * 0.55, alpha(SHADOW, 0.28), 5);
  // The roof first: a steep slate one, with chimney pots behind it and round-topped windows in it.
  for (const f of i % 2 ? [0.16, 0.7] : [0.3, 0.86]) { rr(c, w * f - 11, -h - ROOF - 15, 22, 32, 3, fade(c, w * f - 11, 0, w * f + 11, 0, '#F0CDB4', '#C99B92')); for (const d of [-6, 0, 6]) rr(c, w * f + d - 2.2, -h - ROOF - 23, 4.4, 9, 2, '#E09C82'); if (snow) snowCap(c, w * f - 13, -h - ROOF - 13, 26, 4, i); }
  c.fillStyle = fade(c, 0, -h - ROOF, 0, -h, lighter(SLATE, 0.32), SLATE); c.beginPath(); c.moveTo(-5, -h + 2); c.quadraticCurveTo(4, -h - ROOF * 0.7, 15, -h - ROOF); c.lineTo(w - 15, -h - ROOF); c.quadraticCurveTo(w - 4, -h - ROOF * 0.7, w + 5, -h + 2); c.closePath(); c.fill();
  c.save(); c.clip(); for (let row = 0; row < 6; row++) for (let k = 0; k * 12 < w + 12; k++) line(c, alpha(darker(SLATE, 0.4), 0.28), 1.1, (p) => p.arc(k * 12 + (row % 2) * 6 - 6, -h - ROOF + row * 8.4, 6, 0.2, Math.PI - 0.2)); c.restore();
  rr(c, 11, -h - ROOF - 4, w - 22, 7, 3.5, lighter(SLATE, 0.42));
  for (const f of cols) { const x = w * f; rr(c, x - 12, -h - 35, 24, 36, [12, 12, 2, 2], '#FFF9EE'); rr(c, x - 8, -h - 30, 16, 27, [8, 8, 2, 2], glass(c, -h - 30, 27)); rr(c, x - 0.8, -h - 30, 1.6, 27, 0.8, '#FFF9EE'); }
  if (snow) { snowCap(c, 9, -h - ROOF, w - 18, 7, i + 2); for (const f of cols) snowCap(c, w * f - 13, -h - 31, 26, 5, i + 4); }
  rr(c, 0, -h, w, h, 0, fade(c, 0, 0, w, 0, lighter(wall, 0.5), wall, darker(wall, 0.12)));
  bricks(c, 3, -h + 10, w - 6, h - GROUND_FLOOR - 16, wall, i + 261, 0.1);
  for (let k = 0; k < 6; k++) dot(c, next() * w, -h + 14 + next() * (h - 60), 18 + next() * 20, alpha(lighter(wall, 0.85), 0.22), 8 + next() * 9);
  rr(c, -6, -h - 4, w + 12, 10, 4, fade(c, 0, -h - 4, 0, -h + 6, '#FFFBF0', darker(wall, 0.12))); for (let k = 0; k * 10 < w - 6; k++) rr(c, k * 10 + 4, -h + 6, 4.4, 4.4, 1.2, darker(wall, 0.12));
  for (let row = 0; row < floors; row++) for (const [col, f] of cols.entries()) {
    const x = w * f - WIN.w / 2, y = -h + WIN.top + row * WIN.gap;
    rr(c, x - 4, y - 5, WIN.w + 8, WIN.h + 8, [8, 8, 2, 2], lighter(wall, 0.72)); rr(c, x - 6, y - 8, WIN.w + 12, 5, 2.5, lighter(wall, 0.5));
    rr(c, x, y, WIN.w, WIN.h, [6, 6, 1, 1], glass(c, y, WIN.h)); c.save(); rr(c, x, y, WIN.w, WIN.h, [6, 6, 1, 1]); c.clip(); for (const s of [0, 1]) dot(c, x + s * WIN.w, y + 3, 8, 'rgba(255,255,255,0.8)', 30); c.restore();
    rr(c, x + WIN.w / 2 - 1, y, 2, WIN.h, 1, '#FFFDF6'); rr(c, x, y + 13, WIN.w, 1.8, 0.9, '#FFFDF6');
    if (row) { balcony(c, x - 5, y + WIN.h + 1, WIN.w + 10, 19); if ((row + col + i) % 2) spill(c, x - 4, y + WIN.h - 15, WIN.w + 8, season, i * 9 + row * 5 + col, 0.9); }
  }
  // One balcony goes right across, as they do in Paris.
  const by = -h + WIN.top + WIN.h + 1; balcony(c, 6, by, w - 12, 20); for (const f of cols) spill(c, w * f - 17, by - 17, 34, season, i * 13 + Math.round(f * 20), 0.9);
  if (snow) for (let row = 1; row < floors; row++) for (const f of cols) dot(c, w * f, by + 1 + row * WIN.gap, 17, '#FFFFFF', 2.6);
  rr(c, -3, -GROUND_FLOOR - 4, w + 6, 8, 3.5, fade(c, 0, -GROUND_FLOOR - 4, 0, -GROUND_FLOOR + 4, '#FFFBF0', darker(wall, 0.14)));
  if (shop) return;
  // Down on the street: a big door, and a little shop in its own colour.
  const colour = FRONT[i % FRONT.length], dx = w * (i % 2 ? 0.24 : 0.76), ox = w * (i % 2 ? 0.65 : 0.35);
  rr(c, dx - 20, -66, 40, 66, [20, 20, 0, 0], lighter(wall, 0.72)); rr(c, dx - 16, -61, 32, 61, [16, 16, 0, 0], fade(c, dx - 16, 0, dx + 16, 0, lighter(colour, 0.24), colour, darker(colour, 0.2))); rr(c, dx - 0.8, -58, 1.6, 58, 0.8, alpha(SHADOW, 0.35)); for (const s of [-1, 1]) for (const y of [-46, -24]) rr(c, dx + s * 7.5 - 4.5, y, 9, 17, 3, 'rgba(255,255,255,0.24)'); ball(c, dx + 4, -28, 2, '#FFE3A6');
  rr(c, ox - 40, -72, 80, 72, [5, 5, 0, 0], fade(c, ox - 40, 0, ox + 40, 0, lighter(colour, 0.24), colour, darker(colour, 0.14)));
  rr(c, ox - 33, -46, 66, 34, 5, '#FFF9EE'); rr(c, ox - 30, -43, 60, 28, 4, fade(c, 0, -43, 0, -15, '#FFE6B8', '#FFF4DC'));
  for (let k = 0; k < 5; k++) dot(c, ox - 22 + k * 11, -20, 4.4, ['#F2A07E', '#F6CF7A', '#F0A6BC', '#9BC9E8'][(k + i) % 4], 5.4);
  awning(c, ox - 43, -72, 86, 8, colour, 13);
  if (snow) snowCap(c, ox - 44, -70, 88, 5, i + 7);
}
function balcony(c, x, y, w, h) {
  rr(c, x - 1, y - 1, w + 2, 4.4, 2, '#FFF6E8'); rr(c, x, y - h, w, 2.4, 1.2, IRON); rr(c, x, y - 3, w, 1.8, 0.9, IRON);
  const n = Math.round(w / 7); for (let k = 0; k <= n; k++) { const bx = x + (w * k) / n; rr(c, bx - 0.6, y - h, 1.2, h - 1, 0.6, IRON); if (k < n) line(c, alpha(IRON, 0.8), 0.9, (p) => p.arc(bx + w / n / 2, y - h / 2 - 1, 2.3, 0, Math.PI * 2)); }
}
export function awning(c, x, y, w, n, colour, h = 18) {
  const step = w / n;
  for (let k = 0; k < n; k++) { const stripe = k % 2 ? '#FFFBF2' : colour; c.fillStyle = fade(c, 0, y, 0, y + h + step / 2, lighter(stripe, 0.24), k % 2 ? '#EFE2EA' : stripe); c.beginPath(); c.moveTo(x + k * step, y); c.lineTo(x + (k + 1) * step, y); c.lineTo(x + (k + 1) * step, y + h); c.arc(x + (k + 0.5) * step, y + h, step / 2, 0, Math.PI); c.closePath(); c.fill(); }
}
export const maison = (ctx, spec, g, season) => {
  const h = maisonHeight(spec.floors) + ROOF + 32;
  sprite(ctx, `paris-house-${spec.i}-${spec.w}-${spec.floors}-${!!spec.shop}-${season}`, spec.x - 12, g - h, spec.w + 24, h + 8, (c) => { c.translate(12, h); paintMaison(c, spec, season); });
};

// The café and the bakery: a painted front across the foot of a wide house.
const SHOPS = {
  cafe: { name: 'CAFÉ DE PARIS', offer: 'HOT CHOCOLATE €2', colour: '#D9706C', ink: RED, i: 4 },
  bakery: { name: 'BOULANGERIE', offer: 'PAIN AU CHOCOLAT €2', colour: '#6E9ECC', ink: BLUE, i: 5 },
};
const WIDE = 256;
const specOf = (id, x) => ({ x: x - WIDE / 2, w: WIDE, floors: 2, i: SHOPS[id].i, shop: true });
export const parisShopWindows = (id, x, g) => [...maisonWindows(specOf(id, x), g), { x: x - 108, y: g - 62, w: 92, h: 46, r: 8 }, { x: x + 64, y: g - 62, w: 46, h: 46, r: 8 }];
export function parisShop(ctx, id, x, g, season) {
  const { name, offer, colour, ink } = SHOPS[id];
  maison(ctx, specOf(id, x), g, season);
  sprite(ctx, `paris-${id}-${season}`, x - 144, g - 108, 288, 114, (c) => {
    c.translate(144, 108);
    rr(c, -124, -82, 248, 82, [6, 6, 0, 0], fade(c, -124, 0, 124, 0, lighter(colour, 0.26), colour, darker(colour, 0.12)));
    for (const px of [-120, -12, 57, 114]) rr(c, px, -66, 6, 66, 3, 'rgba(255,255,255,0.26)');
    for (const [px, w] of [[-108, 92], [64, 46]]) { rr(c, px - 4, -66, w + 8, 54, 10, '#FFF9EE'); rr(c, px, -62, w, 46, 8, fade(c, 0, -62, 0, -16, '#FFE2AC', '#FFF5DE')); }
    // The door, with a round window in it.
    rr(c, 1, -68, 50, 68, [14, 14, 0, 0], '#FFF9EE'); rr(c, 5, -64, 42, 64, [11, 11, 0, 0], fade(c, 5, 0, 47, 0, lighter(colour, 0.12), darker(colour, 0.24))); rr(c, 12, -56, 28, 32, 13, fade(c, 0, -56, 0, -24, '#FFE9BE', '#FFF6E2')); ball(c, 42, -24, 2.4, '#FFE3A6');
    if (id === 'bakery') {
      for (let k = 0; k < 5; k++) { c.save(); c.translate(-98 + k * 8, -20); c.rotate(0.12 + k * 0.03); rr(c, -3, -36, 6.4, 37, 3.2, fade(c, -3, 0, 4, 0, '#F6CD90', '#CF955A')); for (const d of [-30, -22, -14]) line(c, '#FFE9C4', 1.2, (p) => { p.moveTo(-1.8, d); p.lineTo(1.8, d - 2); }); c.restore(); }
      for (let k = 0; k < 3; k++) croissant(c, -48 + k * 14, -22, 0.8); for (let k = 0; k < 3; k++) { rr(c, -52 + k * 14, -44, 11, 7, 3, '#D79A5E'); rr(c, -50 + k * 14, -42, 7, 1.6, 0.8, '#7E5348'); } rr(c, -56, -35, 46, 2, 1, '#E9C7A6');
      for (const [k, colour2] of ['#F7B4C4', '#FFE3A0', '#BFE0C8'].entries()) { rr(c, 70 + k * 13, -26, 10, 8, 3, '#E9C08E'); dot(c, 75 + k * 13, -27, 5.6, colour2, 4.4); dot(c, 75 + k * 13, -32, 1.8, '#E0607A'); }
    } else for (const [px, k] of [[-92, 0], [-70, 1], [-48, 2], [-28, 0], [78, 1], [97, 2]]) { rr(c, px - 5, -28, 10, 10, [2, 2, 5, 5], ['#F6A6B4', '#9BC9E8', '#FFE3A0'][k]); dot(c, px, -28, 5, '#7E5348', 1.7); line(c, 'rgba(255,255,255,0.85)', 1.5, (p) => { p.moveTo(px - 2, -34); p.quadraticCurveTo(px + 2, -38, px - 1, -43); }); }
    awning(c, -130, -84, 260, 13, colour, 12);
    if (LOOK[season].snow) snowCap(c, -130, -82, 260, 6, 9);
  });
  signBoard(ctx, x, g - 118, name, { w: 212, h: 28, size: 15, colour: ink });
  signBoard(ctx, x - 52, g - 13, offer, { h: 18, size: 9.5, colour: CREAM, ink });
  if (id === 'cafe') tables(ctx, x, g);
}
export function croissant(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [dx, dy, r] of [[-8, 1, 3], [-5, -2.4, 4.2], [0, -4, 5], [5, -2.4, 4.2], [8, 1, 3]]) ball(c, dx, dy, r, '#E9AE66'); c.restore();
}
// Two little round tables outside, each with a hot chocolate and a croissant.
function tables(ctx, x, g) {
  sprite(ctx, 'paris-tables', x - 40, g - 46, 200, 54, (c) => {
    c.translate(40, 46);
    for (const px of [72, 128]) {
      dot(c, px, 3, 25, alpha(SHADOW, 0.24), 4); rr(c, px - 2, -26, 4, 28, 2, IRON); rr(c, px - 11, 0, 22, 3.4, 1.7, IRON); dot(c, px, -28, 20, '#FFFDF6', 5.4); dot(c, px, -27, 20, alpha('#E59A93', 0.5), 5.4); dot(c, px, -28.6, 19, '#FFFDF6', 4.8);
      rr(c, px - 9, -37, 8, 7, [1, 1, 4, 4], '#9BC9E8'); dot(c, px - 5, -37, 4, '#7E5348', 1.3); croissant(c, px + 7, -30, 0.62);
    }
    for (const [px, s] of [[46, 1], [100, 1], [154, -1]]) { line(c, '#D8A878', 3, (p) => { p.moveTo(px - 7 * s, -44); p.quadraticCurveTo(px - 9 * s, -20, px - 6 * s, 3); p.moveTo(px + 8 * s, -17); p.lineTo(px + 9 * s, 3); }); rr(c, px - 9, -20, 19, 5, 2.5, '#EFC898'); }
  });
}

// The Eiffel Tower, rosy in the low sun. 190 out at the foot of each leg and 440 tall.
export const TOWER_AT = (f) => 190 * (1 - f) ** 2.25 + 3 + 26 * f * (1 - f);   // half its width, f of the way up
export function paintEiffel(c, season) {
  const IRON_LIGHT = '#EBB69A', IRON_MID = '#CB8F86', IRON_DARK = '#9E6E86', T = 440, snow = LOOK[season].snow;
  dot(c, 0, 2, 206, alpha(SHADOW, 0.26), 7);
  const legs = (p) => {
    p.moveTo(-TOWER_AT(0), 0); for (let k = 0; k <= 40; k++) p.lineTo(-TOWER_AT(k / 40), (-T * k) / 40);
    for (let k = 40; k >= 0; k--) p.lineTo(TOWER_AT(k / 40), (-T * k) / 40);
    p.lineTo(128, 0); p.bezierCurveTo(118, -92, 62, -126, 0, -128); p.bezierCurveTo(-62, -126, -118, -92, -128, 0); p.closePath();
  };
  c.beginPath(); legs(c); c.fillStyle = fade(c, -150, 0, 160, 0, IRON_LIGHT, IRON_MID, IRON_DARK); c.fill();
  c.save(); c.clip();
  // Criss-cross ironwork, closer together as it goes up.
  for (let y = 0, step = 34; y < T; y += step, step = Math.max(9, step * 0.93)) { const a = TOWER_AT(y / T), b = TOWER_AT(Math.min(1, (y + step) / T)); for (const s of [-1, 1]) for (const [i0, i1] of [[1, 0.55], [0.55, 1], [0.55, 0], [0, 0.55]]) line(c, 'rgba(255,240,220,0.5)', 1.7, (p) => { p.moveTo(s * a * i0, -y); p.lineTo(s * b * i1, -y - step); }); line(c, alpha(IRON_DARK, 0.6), 1.6, (p) => { p.moveTo(-a, -y); p.lineTo(a, -y); }); }
  c.restore();
  // The great arch, and the lacework along it.
  line(c, IRON_LIGHT, 7, (p) => { p.moveTo(-126, -2); p.bezierCurveTo(-116, -92, -62, -127, 0, -129); p.bezierCurveTo(62, -127, 116, -92, 126, -2); });
  for (let k = 1; k < 20; k++) { const f = k / 20, a = Math.PI * (1 - f), x = Math.cos(a) * 118, y = -(Math.sin(a) ** 0.8) * 124; dot(c, x, y, 2, '#FFF1DC'); }
  // Three platforms.
  for (const [y, w, h] of [[-152, 226, 15], [-298, 112, 11], [-404, 36, 9]]) { rr(c, -w / 2, y, w, h, 4, fade(c, 0, y, 0, y + h, '#F6CDB0', IRON_MID)); rr(c, -w / 2 - 4, y - 4, w + 8, 6, 3, '#F9DCC2'); for (let k = 0; k * 9 < w - 6; k++) rr(c, -w / 2 + 4 + k * 9, y + 4, 4, h - 6, 1.5, alpha(IRON_DARK, 0.45)); if (snow) snowCap(c, -w / 2 - 5, y - 2, w + 10, 6, w); }
  rr(c, -8, -426, 16, 24, 5, fade(c, -8, 0, 8, 0, IRON_LIGHT, IRON_DARK)); rr(c, -1.2, -T - 6, 2.4, 26, 1.2, IRON_DARK);
  for (const s of [-1, 1]) { rr(c, s * 159 - 42, -13, 84, 15, 4, fade(c, 0, -13, 0, 2, '#FFF6E6', '#DCC6C4')); if (snow) snowCap(c, s * 159 - 43, -11, 86, 5, 30); }
}
export function eiffel(ctx, x, g, season) {
  sprite(ctx, `eiffel-${season}`, x - 210, g - 450, 420, 460, (c) => { c.translate(210, 450); paintEiffel(c, season); });
  // Where the lift starts.
  sprite(ctx, `eiffel-kiosk-${season}`, x - 62, g - 88, 124, 94, (c) => {
    c.translate(62, 88);
    dot(c, 0, 1, 56, alpha(SHADOW, 0.28), 4); rr(c, -46, -66, 92, 66, [8, 8, 2, 2], fade(c, -46, 0, 46, 0, '#FFFDF4', '#F4E3D6'));
    rr(c, -22, -54, 44, 54, [10, 10, 0, 0], '#8C82A8'); for (const s of [-19, 1.5]) rr(c, s, -50, 17.5, 50, 5, fade(c, 0, -50, 0, 0, '#D9E6F8', '#FFE9C4')); for (const s of [-1, 1]) { rr(c, s * 34 - 7, -48, 14, 20, 5, '#FFE3AC'); }
    awning(c, -54, -76, 108, 8, '#6E9ECC', 12); if (LOOK[season].snow) snowCap(c, -55, -74, 110, 6, 3);
  });
  signBoard(ctx, x, g - 106, 'LIFT TO THE TOP €2', { h: 25, size: 12.5 });
}
// Lights all the way up the tower: gold most of the year, and every colour in winter.
export function eiffelLights(ctx, x, g, t, season) {
  ctx.save();
  for (let i = 0; i < 56; i++) {
    const f = Math.floor(i / 2) / 28, s = i % 2 ? 1 : -1, on = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.3), px = x + s * (TOWER_AT(f) - 3), py = g - 12 - f * 424, colour = season === 'winter' ? BULBS[i % 5] : '#FFE6A0';
    ctx.globalCompositeOperation = 'screen'; halo(ctx, px, py, 10 + 9 * on, colour, 0.35 + 0.55 * on);
    ctx.globalCompositeOperation = 'source-over'; dot(ctx, px, py, 1.2 + 1.3 * on, lighter(colour, 0.6));
  }
  ctx.globalCompositeOperation = 'screen'; halo(ctx, x, g - 440, 60 + 8 * Math.sin(t * 2), '#FFF0C0', 0.9); halo(ctx, x, g - 200, 230, '#FFC98A', 0.22);
  ctx.restore();
}

// A wooden hut at the Christmas market, with a snowy roof. `kind` is what it sells.
export function marketHut(ctx, x, g, kind) {
  sprite(ctx, `market-hut-${kind}`, x - 62, g - 142, 124, 150, (c) => {
    c.translate(62, 142);
    dot(c, 0, 1, 56, alpha(SHADOW, 0.28), 5); rr(c, -48, -92, 96, 92, 4, fade(c, -48, 0, 48, 0, '#E3B48E', '#C6917A')); for (let y = -84; y < 0; y += 12) rr(c, -48, y, 96, 1.4, 0.7, alpha(SHADOW, 0.2));
    rr(c, -40, -80, 80, 42, 5, fade(c, 0, -80, 0, -38, '#FFD28E', '#FFEBC2')); rr(c, -52, -40, 104, 9, 4.5, fade(c, 0, -40, 0, -31, '#F6CDA2', '#D49C80'));
    if (kind) { for (const [dx, colour] of [[-28, '#F08F7E'], [-14, '#8FC3A8'], [0, '#F6C75A'], [14, '#9BC9E8'], [28, '#F08F7E']]) { line(c, '#B98A72', 1, (p) => { p.moveTo(dx, -80); p.lineTo(dx, -68); }); ball(c, dx, -63, 5, colour); } for (const [dx, colour] of [[-26, '#D9706C'], [-6, '#6E9ECC'], [14, '#8FC0A6']]) { rr(c, dx - 7, -51, 16, 11, 2, colour); rr(c, dx - 0.6, -51, 3, 11, 0, '#FFF1C4'); } }
    else { for (const dx of [-28, -10, 8, 26]) { ball(c, dx, -47, 7.5, '#D79A5E'); dot(c, dx - 2.4, -48, 1, '#5A4B6C'); dot(c, dx + 2.4, -48, 1, '#5A4B6C'); line(c, '#FFFFFF', 1.2, (p) => p.arc(dx, -46.5, 2.6, 0.3, Math.PI - 0.3)); } for (const dx of [-30, -15, 0, 15, 30]) { line(c, '#FFFFFF', 3.4, (p) => { p.moveTo(dx, -62); p.lineTo(dx, -73); p.arc(dx + 3, -73, 3, Math.PI, 0); }); line(c, '#E0607A', 1.3, (p) => { p.moveTo(dx - 1.4, -65); p.lineTo(dx + 1.4, -67); p.moveTo(dx - 1.4, -70); p.lineTo(dx + 1.4, -72); }); } }
    c.fillStyle = '#B98472'; c.beginPath(); c.moveTo(-60, -84); c.lineTo(0, -128); c.lineTo(60, -84); c.closePath(); c.fill();
    for (const [dy, colour] of [[3, '#D4CFEA'], [0, '#FFFFFF']]) { c.fillStyle = colour; c.beginPath(); c.moveTo(-62, -84 + dy); c.quadraticCurveTo(-20, -124 + dy, 0, -136 + dy); c.quadraticCurveTo(20, -124 + dy, 62, -84 + dy); for (let k = 0; k < 6; k++) c.quadraticCurveTo(62 - (k + 0.5) * 20.6, -72 - (k % 2) * 8 + dy, 62 - (k + 1) * 20.6, -86 + dy); c.closePath(); c.fill(); }
    star(c, 0, -102);
  });
}
function star(c, x, y) { c.fillStyle = '#FFD66E'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? 4 : 8.5; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); }
