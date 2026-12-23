// The season postcards (D150): a white card with a picture of the place in that season, painted
// with its own buildings and trees, so it looks like where you bought it. x, y is the
// middle of the card and `w` how wide it is.

import { SHADOW, ROUNDED, alpha, mix, lighter, scatter, rr, dot, ball, fade, sprite } from './paint.js';
import { LOOK, leafBall } from './scenery.js';
import { cypress } from './italyhills.js';
import { paintHouse, paintChurch } from './italyhouses.js';
import { paintCasa } from './spainhouses.js';
import { paintCrown, paintTrunk, CROWN_AT } from './spaincoast.js';
import { SUNSET } from './sunset.js';
import { paintEiffel, paintMaison, TOWER_AT } from './parishouses.js';
import { paintLavender } from './franceland.js';
import { star, pumpkin } from './decorations.js';
import { mildSeason } from '../engine/seasons.js';

const W = 104, H = 78, PIC = { x: -46, y: -33, w: 92, h: 55 };
const PLACES = {
  italy: { name: 'ITALIA', paint: paintItaly, words: { winter: 'Buon Natale!', spring: 'Primavera', summer: 'Ciao, sole!', autumn: 'Autunno' } },
  spain: { name: 'ESPAÑA', paint: paintSpain, words: { winter: '¡Feliz Navidad!', spring: 'Primavera', summer: '¡Hola, sol!', autumn: 'Otoño' } },
  france: { name: 'FRANCE', paint: paintFrance, words: { winter: 'Joyeux Noël !', spring: 'Le printemps', summer: 'Bonjour, soleil !', autumn: "L'automne" } },
};

function paintItaly(c, season) {
  const S = mildSeason(season), L = LOOK[S], next = scatter(17), { x, y, w, h } = PIC, low = y + h, floor = low - 11;
  const night = season === 'winter';
  c.fillStyle = night ? fade(c, 0, y, 0, floor, '#6F78C4', '#A596D6', '#F0B4C4') : fade(c, 0, y, 0, floor, ...L.sky); c.fillRect(x, y, w, h);
  if (night) for (let i = 0; i < 22; i++) dot(c, x + next() * w, y + next() * 24, 0.35 + next() * 0.4, '#FFFBE6');
  else { dot(c, x + 72, y + 12, 9, 'rgba(255,246,206,0.5)'); dot(c, x + 72, y + 12, 5, '#FFF3C0'); for (const [cx, cy, r] of [[14, 9, 3], [18, 8, 4], [23, 9.5, 3]]) dot(c, x + cx, y + cy, r, 'rgba(255,255,255,0.85)'); }
  const hill = { winter: ['#9FA8D2', '#8FB0A8'], spring: ['#CBE5CB', '#A6D898'], summer: ['#E3E2A8', '#B4D082'], autumn: ['#F3D49C', '#E2A964'] }[season];
  for (const [k, colour] of hill.entries()) { dot(c, x + 24 + k * 16, floor + 8, 50, colour, 30 - k * 8); dot(c, x + 80 - k * 8, floor + 8, 44, colour, 26 - k * 7); }
  if (night) for (const [px, py] of [[20, -14], [26, -14.5], [32, -13.6], [80, -11]]) dot(c, x + px, floor + py - 0.6, 5, 'rgba(255,255,255,0.75)', 1.3);
  for (const [px, tall] of [[5, 21], [10, 16], [87, 19]]) cypress(c, x + px, floor, tall, night ? '#5E8488' : '#5E9176');
  if (season === 'summer') for (let i = 0; i < 40; i++) { const px = x + next() * w; dot(c, px, floor - 7 + next() * 7, 1, i % 4 ? '#FFCE45' : '#8FBF6E'); }
  c.fillStyle = fade(c, 0, floor, 0, low, '#E9CBAE', '#F8E6D0'); c.fillRect(x, floor, w, 12);
  for (let i = 0; i < 46; i++) rr(c, x + next() * w, floor + 1 + next() * 9, 3.4, 1.2, 0.6, next() < 0.5 ? 'rgba(255,255,255,0.5)' : alpha(SHADOW, 0.1));
  const put = (px, s, paint) => { c.save(); c.translate(x + px, floor + 0.6); c.scale(s, s); paint(); c.restore(); };
  put(14, 0.137, () => paintHouse(c, { w: 164, floors: 2, i: 0 }, S)); put(36, 0.137, () => paintHouse(c, { w: 160, floors: 3, i: 3 }, S)); put(76, 0.115, () => paintChurch(c, S));
  if (night) { c.fillStyle = 'rgba(96,88,170,0.3)'; c.fillRect(x, floor - 45, w, 57); for (const [px, py] of [[18.5, -20], [29.6, -20], [24, -11.6], [40.6, -29], [51.7, -20.6], [46, -29], [40.6, -12]]) { dot(c, x + px, floor + py, 3.4, 'rgba(255,214,130,0.4)'); rr(c, x + px - 1.6, floor + py - 2.3, 3.2, 4.8, 1.4, '#FFE39A'); } dot(c, x + 73.6, floor - 17, 3.6, '#FFE39A'); }
  // The fountain in the middle of it all.
  c.save(); c.translate(x + 62, floor + 7);
  for (const s of [-1, 1]) for (const d of [3, 6]) { c.strokeStyle = 'rgba(226,246,255,0.95)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(s * d, -17, s * d * 1.25, -4); c.stroke(); }
  rr(c, -1.2, -13, 2.4, 10, 1, '#F2E6DA'); dot(c, 0, -8.6, 5, '#F6ECE2', 1.1); dot(c, 0, -3.8, 10.4, '#FFF9F0', 1.9); dot(c, 0, -3.8, 9.2, '#8FD3E6', 1.4); c.fillStyle = fade(c, -10, 0, 10, 0, '#FFFFFF', '#D9C6CC'); c.beginPath(); c.moveTo(-10.4, -3.6); c.quadraticCurveTo(0, 0.4, 10.4, -3.6); c.lineTo(9, 0.6); c.quadraticCurveTo(0, 3.6, -9, 0.6); c.closePath(); c.fill();
  c.restore();
  ({ winter: paintWinter, spring: paintSpring, summer: paintSummer, autumn: paintAutumn })[season](c, x, floor, next, L);
}
const BULBS = ['#FFE08A', '#FF9FB2', '#9FE6B4', '#A6D6FF'];
function paintWinter(c, x, floor) {
  for (let k = 0; k < 3; k++) for (let i = 0; i <= 9; i++) { const f = i / 9, px = x + k * 31 + f * 31, py = floor - 38 + Math.sin(f * Math.PI) * 5; dot(c, px, py, 2.1, alpha(BULBS[i % 4], 0.4)); dot(c, px, py, 0.95, lighter(BULBS[i % 4], 0.4)); }
  const tx = x + 13;
  for (const [half, y, tall] of [[10, -2, 13], [8, -9, 12], [5.6, -16, 11]]) { c.fillStyle = fade(c, tx - half, 0, tx + half, 0, '#A3D6B0', '#5FA088'); c.beginPath(); c.moveTo(tx, floor + 9 + y - tall); c.quadraticCurveTo(tx + half * 0.4, floor + 5 + y, tx + half, floor + 9 + y); c.quadraticCurveTo(tx, floor + 12 + y, tx - half, floor + 9 + y); c.quadraticCurveTo(tx - half * 0.4, floor + 5 + y, tx, floor + 9 + y - tall); c.fill(); }
  for (const [i, [dx, dy]] of [[-5, 4], [2, 6], [6, 3], [-3, -3], [4, -4], [0, 0], [-1, -10], [2, -12]].entries()) { dot(c, tx + dx, floor + dy, 1.9, alpha(BULBS[i % 4], 0.45)); dot(c, tx + dx, floor + dy, 0.95, BULBS[i % 4]); }
  dot(c, tx, floor - 21, 4.4, 'rgba(255,232,150,0.45)'); star(c, tx, floor - 21, 2.5, '#FFE08A');
}
function paintSpring(c, x, floor, next, L) {
  for (const [px, r] of [[7, 10], [88, 8.5]]) { rr(c, x + px - 0.9, floor - 14, 1.8, 21, 0.8, '#A07C78'); leafBall(c, x + px - 4, floor - 14, r * 0.72, L.leaf, next, 40); leafBall(c, x + px + 4, floor - 16, r * 0.72, L.leaf, next, 40); leafBall(c, x + px, floor - 22, r * 0.72, L.leaf, next, 40); }
  for (let i = 0; i < 26; i++) { c.fillStyle = L.leaf[i % 3]; c.beginPath(); c.ellipse(x + next() * PIC.w, floor - 26 + next() * 36, 1.1, 0.6, next() * 3, 0, Math.PI * 2); c.fill(); }
}
function paintSummer(c, x, floor) {
  // Three big sunflowers right at the front.
  for (const [px, tall, r] of [[7, 19, 6], [16, 13, 4.8], [87, 16, 5.4]]) {
    const fx = x + px, fy = floor + 9 - tall;
    c.strokeStyle = '#7FB56A'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx, floor + 11); c.lineTo(fx, fy); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#8FC47A'; c.beginPath(); c.ellipse(fx + s * 2.8, fy + tall * 0.6, 3, 1.4, s * -0.5, 0, Math.PI * 2); c.fill(); }
    for (let k = 0; k < 12; k++) { c.fillStyle = k % 2 ? '#FFC936' : '#FFDD6E'; c.beginPath(); c.ellipse(fx + Math.cos(k * 0.524) * r * 0.66, fy + Math.sin(k * 0.524) * r * 0.66, r * 0.42, r * 0.2, k * 0.524, 0, Math.PI * 2); c.fill(); }
    ball(c, fx, fy, r * 0.44, '#A8704A');
  }
}
function paintAutumn(c, x, floor, next, L) {
  rr(c, x + 86, floor - 14, 1.8, 20, 0.8, '#94736E'); for (const [dx, dy] of [[-3, -14], [5, -15], [1, -21]]) leafBall(c, x + 87 + dx, floor + dy, 7, L.leaf, next, 40);
  for (const [px, r] of [[8, 5.4], [18, 4], [80, 3.8]]) { c.save(); c.translate(x + px, floor + 10); pumpkin(c, r); c.restore(); }
  for (let i = 0; i < 24; i++) { c.fillStyle = L.leaf[i % 3]; c.beginPath(); c.ellipse(x + next() * PIC.w, floor - 30 + next() * 40, 1.5, 0.75, next() * 3, 0, Math.PI * 2); c.fill(); }
}

// Spain: the beach on the left with a palm on it, the sea behind, and the white town on the right.
const BEACH = { winter: ['#7C86CC', '#C9A9CC'], spring: ['#8ED0E8', '#FBEBCB'], summer: ['#5BBEE4', '#FFE9BC'], autumn: ['#7FB4D2', '#F6DDB4'] };
function paintSpain(c, season) {
  const S = mildSeason(season), L = LOOK[S], next = scatter(23), { x, y, w, h } = PIC, low = y + h, sea = low - 25, floor = low - 11, night = season === 'winter', [water, sand] = BEACH[season];
  c.fillStyle = night ? fade(c, 0, y, 0, sea, '#6F78C4', '#A596D6', '#F0B4C4') : fade(c, 0, y, 0, sea, ...L.sky); c.fillRect(x, y, w, h);
  if (night) { for (let i = 0; i < 24; i++) dot(c, x + next() * w, y + next() * 22, 0.35 + next() * 0.4, '#FFFBE6'); dot(c, x + 36, y + 9, 4.4, '#FFF3D0'); }
  else { dot(c, x + 36, y + 10, 9, 'rgba(255,246,206,0.5)'); dot(c, x + 36, y + 10, 5, '#FFF3C0'); for (const [cx, cy, r] of [[50, 6, 2.6], [54, 5, 3.6], [58, 6.4, 2.6]]) dot(c, x + cx, y + cy, r, 'rgba(255,255,255,0.85)'); }
  dot(c, x + 6, sea + 2, 26, night ? '#8E93CC' : '#B4CBE0', 11);
  c.fillStyle = fade(c, 0, sea, 0, floor, water, lighter(water, 0.45)); c.fillRect(x, sea, w, 18);
  for (let i = 0; i < 26; i++) rr(c, x + next() * 60, sea + 1.5 + next() * 9, 3 + next() * 3, 0.6, 0.3, 'rgba(255,255,255,0.7)');
  if (season === 'autumn') for (const [px, py, s] of [[17, 8, 1], [42, 4.6, 0.72]]) {
    // Two big waves with a surfer on each.
    c.save(); c.translate(x + px, sea + py + 3); c.scale(s, s); c.fillStyle = fade(c, 0, -10, 0, 2, '#DDF3F2', '#6FB6CF'); c.beginPath(); c.moveTo(-17, 2); c.bezierCurveTo(-8, 1, -4, -11, 3, -11); c.bezierCurveTo(9, -11, 10, -6, 8, -4); c.bezierCurveTo(5, -8, 2, -3, 6, 0); c.lineTo(13, 2); c.closePath(); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -7); c.bezierCurveTo(-2, -11, 8, -13, 8.4, -4.4); c.stroke();
    c.translate(-3, -7.6); c.rotate(-0.3); rr(c, -5, 0, 10, 1.4, 0.7, '#F58F7E'); c.strokeStyle = '#5A6EA0'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.6, 0); c.lineTo(0, -3); c.lineTo(1.8, 0); c.stroke(); c.strokeStyle = '#F6C75A'; c.beginPath(); c.moveTo(0, -3); c.lineTo(0, -6); c.moveTo(-3.4, -5.6); c.lineTo(3.4, -4.8); c.stroke(); dot(c, 0, -8.2, 1.7, '#E9B48E'); c.restore();
  }
  c.fillStyle = fade(c, 0, floor - 4, 0, low, lighter(sand, 0.4), sand); c.beginPath(); c.moveTo(x, low); c.lineTo(x, floor - 3); c.quadraticCurveTo(x + 30, floor - 0.5, x + w, floor - 4); c.lineTo(x + w, low); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, floor - 3); c.quadraticCurveTo(x + 30, floor - 0.5, x + w, floor - 4); c.stroke();
  for (let i = 0; i < 30; i++) dot(c, x + next() * w, floor + 1 + next() * 10, 0.4, alpha(SHADOW, 0.22));
  const put = (px, py, s, paint) => { c.save(); c.translate(x + px, floor + py); c.scale(s, s); paint(); c.restore(); };
  put(52, 0.5, 0.135, () => paintCasa(c, { w: 164, floors: 2, i: 0 }, S)); put(73, 0.5, 0.135, () => paintCasa(c, { w: 164, floors: 3, i: 1 }, S));
  if (night) { c.fillStyle = fade(c, x + 34, 0, x + 60, 0, 'rgba(96,88,170,0)', 'rgba(96,88,170,0.28)'); c.fillRect(x + 34, y, 60, h); for (const [px, py] of [[56.4, -20], [67.7, -20], [63, -11.6], [77.4, -28.6], [84, -20], [90, -28.6], [77.4, -12]]) { dot(c, x + px, floor + py, 3.2, 'rgba(255,214,130,0.4)'); rr(c, x + px - 1.6, floor + py - 2.4, 3.2, 4.8, 1.5, '#FFE39A'); } }
  put(13, 4, 0.17, () => { paintTrunk(c); c.translate(...CROWN_AT); paintCrown(c, night ? ['#4F7F8A', '#6FA39A', '#A5CDB0'] : undefined); });
  ({ winter: spainWinter, spring: spainSpring, summer: spainSummer, autumn: spainAutumn })[season](c, x, floor, next);
}
function spainWinter(c, x, floor) {
  for (let i = 0; i < 9; i++) { const f = i / 9, px = x + 13 + f * f * 4.4 - f * 0.6 + Math.sin(i * 1.9) * 1.1, py = floor + 3 - f * 35; dot(c, px, py, 1.9, alpha(BULBS[i % 4], 0.45)); dot(c, px, py, 0.9, lighter(BULBS[i % 4], 0.3)); }
  for (let i = 0; i <= 14; i++) { const f = i / 14, px = x + 50 + f * 42, py = floor - 26 - f * 8 + Math.sin(f * Math.PI) * 5; dot(c, px, py, 1.9, alpha(BULBS[i % 4], 0.4)); dot(c, px, py, 0.85, lighter(BULBS[i % 4], 0.4)); }
  // The campfire on the sand.
  const fx = x + 37, fy = floor + 7; dot(c, fx, fy - 2, 12, 'rgba(255,170,90,0.32)', 8); for (const s of [-1, 1]) { c.save(); c.translate(fx, fy); c.rotate(s * 0.3); rr(c, -4.4, -1, 8.8, 1.8, 0.9, '#A5776A'); c.restore(); }
  for (const [r, tall, colour] of [[3, 8.4, '#F58B5A'], [2, 5.8, '#FFB45E'], [1.1, 3.4, '#FFEBA6']]) { c.fillStyle = colour; c.beginPath(); c.moveTo(fx - r, fy - 1); c.quadraticCurveTo(fx - r * 1.2, fy - tall * 0.5, fx + 0.4, fy - 1 - tall); c.quadraticCurveTo(fx + r * 1.3, fy - tall * 0.5, fx + r, fy - 1); c.closePath(); c.fill(); }
}
function spainSpring(c, x, floor, next) {
  for (const [px, py, a, b, tilt] of [[34, -31, '#F58FA6', '#FFD36E', 0.3], [46, -24, '#8FD6B4', '#FFF0B0', -0.25]]) {
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x + px, floor + py); c.quadraticCurveTo(x + px - 1, floor + py + 20, x + px - 8, floor + 6); c.stroke();
    c.save(); c.translate(x + px, floor + py); c.rotate(tilt); c.fillStyle = a; c.beginPath(); c.moveTo(0, -5.4); c.lineTo(4.2, -0.8); c.lineTo(0, 5.8); c.lineTo(-4.2, -0.8); c.closePath(); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(0, -5.4); c.lineTo(4.2, -0.8); c.lineTo(0, -0.8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, -0.8); c.lineTo(-4.2, -0.8); c.lineTo(0, 5.8); c.closePath(); c.fill(); for (let k = 1; k < 4; k++) dot(c, Math.sin(k * 1.6) * 1.4, 5.8 + k * 2.2, 1, k % 2 ? b : a, 0.7); c.restore();
  }
  // An orange tree in blossom, in its tub.
  rr(c, x + 49.4, floor - 8, 1.3, 11, 0.6, '#A98474'); for (const [dx, dy] of [[-3, -10], [3, -10.4], [0, -14.4]]) leafBall(c, x + 50 + dx, floor + dy, 4.8, ['#63A578', '#8AC68A', '#C6E6A4'], next, 16);
  for (let i = 0; i < 15; i++) dot(c, x + 43.5 + next() * 13, floor - 18 + next() * 11, 0.8, i % 4 ? '#FFFFFF' : '#F7A04A'); rr(c, x + 46.4, floor + 1, 7.4, 5, 1.2, '#FFFDF8'); rr(c, x + 45.8, floor + 0.4, 8.6, 1.4, 0.7, '#7FB4DE');
}
function spainSummer(c, x, floor) {
  for (const [px, py, r, colour] of [[31, 7, 9, '#F08F7E'], [47, 9, 7.4, '#F2BE4E']]) {
    const top = floor + py - 17; rr(c, x + px - 0.5, top, 1, 17, 0.5, '#FFFFFF'); c.save(); c.beginPath(); c.moveTo(x + px - r, top + 5.6); c.quadraticCurveTo(x + px, top - 9, x + px + r, top + 5.6); for (let k = 0; k < 3; k++) c.quadraticCurveTo(x + px + r - (k + 0.5) * r * 0.667, top + 4, x + px + r - (k + 1) * r * 0.667, top + 5.6); c.closePath(); c.clip(); c.fillStyle = colour; c.fillRect(x + px - r, top - 4, r * 2, 11); c.fillStyle = '#FFFBF0'; c.beginPath(); c.moveTo(x + px, top - 3); c.lineTo(x + px - r * 0.36, top + 7); c.lineTo(x + px + r * 0.36, top + 7); c.closePath(); c.fill(); c.restore();
    c.fillStyle = lighter(colour, 0.4); c.beginPath(); c.moveTo(x + px - 6, floor + py - 1); c.lineTo(x + px + 5, floor + py - 1); c.lineTo(x + px + 3, floor + py + 1.6); c.lineTo(x + px - 8, floor + py + 1.6); c.closePath(); c.fill();
  }
  ball(c, x + 60, floor + 8, 2.5, '#8FD6E4'); c.fillStyle = '#FFF8EC'; c.beginPath(); c.moveTo(x + 59.4, floor + 7); c.arc(x + 60, floor + 8, 2.5, 0.2, 1.3); c.closePath(); c.fill();
  for (const [px, py, r] of [[24, -10, 1.5], [33, -7, 1.2], [44, -11, 1.4], [38, -4.6, 1.5], [28, -5, 1]]) star(c, x + px, floor + py, r, '#FFFFFF');
}
function spainAutumn(c, x, floor) {
  c.strokeStyle = 'rgba(120,104,130,0.7)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(x + 40, floor - 32); c.quadraticCurveTo(x + 66, floor - 20, x + 92, floor - 36); c.stroke();
  for (let i = 0; i < 7; i++) { const f = (i + 0.5) / 7, px = x + 40 + f * 52, py = floor - 32 * (1 - f) ** 2 - 40 * f * (1 - f) - 36 * f * f + 2.4; dot(c, px, py, 4, alpha(PAPER[i % 5], 0.4)); ball(c, px, py, 2.2, PAPER[i % 5], i % 2 ? 2.9 : 2.2); }
}
const PAPER = ['#F7A08E', '#FFD66E', '#9BD8B8', '#F6A6C4', '#A9BDF2'];

export function drawPostcard(ctx, card, x, y, w = W, { gold = false, t = 0 } = {}) {
  const s = w / W;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  // The big one you look at closely is painted finer than the ones on the wall.
  sprite(ctx, `postcard-${card.id}-${gold}`, -W / 2 - 4, -H / 2 - 4, W + 8, H + 10, (c) => {
    c.translate(W / 2 + 4, H / 2 + 4);
    rr(c, -W / 2 + 1, -H / 2 + 3, W, H, 5, alpha(SHADOW, 0.28));
    if (gold) { rr(c, -W / 2, -H / 2, W, H, 6, fade(c, -W / 2, -H / 2, W / 2, H / 2, '#FFF0B0', '#F2C24E', '#FFE79A', '#D99B3A', '#FFE08A')); rr(c, -W / 2 + 1.6, -H / 2 + 1.6, W - 3.2, H - 3.2, 5); c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 0.9; c.stroke(); for (const a of [-1, 1]) for (const b of [-1, 1]) ball(c, a * (W / 2 - 3.4), b * (H / 2 - 3.4), 2.7, '#F6CE66'); }
    else rr(c, -W / 2, -H / 2, W, H, 5, fade(c, 0, -H / 2, 0, H / 2, '#FFFFFF', '#FFF8EC'));
    if (gold) rr(c, PIC.x - 1, PIC.y - 1, PIC.w + 2, 69, 2.5, '#FFFBF2');
    c.save(); rr(c, PIC.x, PIC.y, PIC.w, PIC.h, 3); c.clip(); PLACES[card.country].paint(c, card.season); c.restore();
    c.font = `700 7.4px ${ROUNDED}`; c.fillStyle = '#7A6890'; c.textAlign = 'left'; c.fillText(PLACES[card.country].words[card.season], PIC.x + 2, 32.4);
    c.fillStyle = '#C06A5E'; c.textAlign = 'right'; c.font = `700 5.6px ${ROUNDED}`; c.fillText(PLACES[card.country].name, PIC.x + PIC.w - 2, 32);
  }, w > 200 ? 9 : 3);
  if (gold) {
    // A glint that runs across the frame now and then.
    const p = ((t * 0.32) % 1) * 2.4 - 0.7;
    ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 6); ctx.roundRect(PIC.x - 1, PIC.y - 1, PIC.w + 2, 69, 2.5); ctx.clip('evenodd');
    const gx = -W / 2 + p * W; ctx.fillStyle = fade(ctx, gx, 0, gx + 26, 12, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0)'); ctx.fillRect(-W / 2, -H / 2, W, H);
  }
  ctx.restore();
}

// France: this season's sunset over the river, the Eiffel Tower, and a corner of Paris.
function paintFrance(c, season) {
  const S = SUNSET[season], L = LOOK[season], next = scatter(31), { x, y, w, h } = PIC, low = y + h, floor = low - 11, night = season === 'winter';
  c.fillStyle = fade(c, 0, y, 0, floor, ...S.sky); c.fillRect(x, y, w, h);
  const sx = x + 60, sy = floor - 13; for (const [r, a] of [[27, 0.16], [19, 0.24], [12.5, 0.4]]) dot(c, sx, sy, r, alpha(S.glow, a)); dot(c, sx, sy, 7.6, lighter(S.sun, 0.4));
  for (const [px, py, r] of [[8, 9, 5], [14, 7.6, 6], [21, 9, 5], [70, 6.4, 4.4], [76, 5.2, 5.6], [83, 6.6, 4.6]]) dot(c, x + px, y + py, r, alpha(mix(S.glow, '#FFFFFF', 0.45), 0.72), r * 0.34);
  for (const [px, r, ry, colour] of [[18, 46, 15, S.far], [78, 44, 13, S.far], [48, 56, 8, mix(S.near, L.grass, 0.3)]]) dot(c, x + px, floor + 4, r, colour, ry);
  const put = (px, py, s, paint) => { c.save(); c.translate(x + px, floor + py); c.scale(s, s); paint(); c.restore(); };
  c.fillStyle = fade(c, 0, floor - 1, 0, low, lighter(L.path, 0.3), mix(L.path, '#EAD0CC', 0.5)); c.fillRect(x, floor - 1, w, 13);
  put(66, 1, 0.13, () => paintMaison(c, { w: 176, floors: 2, i: 2 }, season));
  put(33, 1, 0.105, () => paintEiffel(c, season));
  if (season !== 'summer') { c.fillStyle = fade(c, 0, floor + 4, 0, low, mix(S.sky[2], S.sun, 0.4), mix(S.sky[1], S.sky[0], 0.3)); c.beginPath(); c.moveTo(x, low); c.lineTo(x, floor + 5); c.quadraticCurveTo(x + 40, floor + 2.6, x + w, floor + 5.6); c.lineTo(x + w, low); c.closePath(); c.fill(); for (let i = 0; i < 22; i++) rr(c, x + next() * w, floor + 5.6 + next() * 5, 3 + next() * 5, 0.55, 0.3, alpha('#FFF6E0', 0.75)); }
  ({ winter: franceWinter, spring: franceSpring, summer: franceSummer, autumn: franceAutumn })[season](c, x, floor, next, L);
  if (night) for (let i = 0; i < 34; i++) dot(c, x + next() * w, y + next() * h, 0.4 + next() * 0.7, 'rgba(255,255,255,0.92)');
}
function franceWinter(c, x, floor) {
  for (let i = 0; i < 26; i++) { const f = Math.floor(i / 2) / 13, px = x + 33 + (i % 2 ? 1 : -1) * TOWER_AT(f) * 0.1, py = floor - f * 44; dot(c, px, py, 1.7, alpha(BULBS[i % 4], 0.45)); dot(c, px, py, 0.75, lighter(BULBS[i % 4], 0.4)); }
  dot(c, x + 33, floor - 46, 4, 'rgba(255,236,170,0.5)'); star(c, x + 33, floor - 46, 2.2, '#FFE9A0');
  // A hut at the Christmas market, under the snow.
  const hx = x + 11; rr(c, hx - 6.6, floor - 9, 13.2, 12.6, 0.8, '#D3A083'); rr(c, hx - 5.2, floor - 7.6, 10.4, 5.4, 0.8, '#FFE2A0'); rr(c, hx - 7.2, floor - 2.6, 14.4, 1.4, 0.7, '#F6CDA2'); for (const [i, dx] of [-3.4, 0, 3.4].entries()) ball(c, hx + dx, floor - 5.6, 0.95, ['#F08F7E', '#8FC3A8', '#F6C75A'][i]);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(hx - 8.8, floor - 8); c.quadraticCurveTo(hx - 3, floor - 14, hx, floor - 16); c.quadraticCurveTo(hx + 3, floor - 14, hx + 8.8, floor - 8); c.quadraticCurveTo(hx + 4, floor - 6.6, hx, floor - 8); c.quadraticCurveTo(hx - 4, floor - 6.6, hx - 8.8, floor - 8); c.fill();
}
function franceSpring(c, x, floor, next, L) {
  for (const [px, r] of [[9, 9], [58, 7], [88, 9]]) { rr(c, x + px - 0.8, floor - 11, 1.6, 15, 0.7, '#A07C78'); for (const [dx, dy] of [[-4, -11], [4, -12], [0, -17]]) leafBall(c, x + px + dx, floor + dy, r * 0.7, L.leaf, next, 34); }
  for (let i = 0; i < 26; i++) { c.fillStyle = L.leaf[i % 3]; c.beginPath(); c.ellipse(x + next() * PIC.w, floor - 26 + next() * 36, 1.1, 0.6, next() * 3, 0, Math.PI * 2); c.fill(); }
}
function franceSummer(c, x, floor, next) {
  for (const [px, py, r, a, b] of [[10, -34, 5.4, '#F58FA0', '#FFE0A0'], [54, -38, 4.4, '#7FC4E8', '#FFFBF0'], [82, -36, 3.4, '#B9A6E8', '#F9C6D4']]) {
    const bx = x + px, by = floor + py; c.save(); c.beginPath(); c.moveTo(bx - r * 0.3, by + r * 1.5); c.bezierCurveTo(bx - r, by + r * 0.8, bx - r, by + r * 0.4, bx - r, by); c.arc(bx, by, r, Math.PI, 0); c.bezierCurveTo(bx + r, by + r * 0.4, bx + r, by + r * 0.8, bx + r * 0.3, by + r * 1.5); c.closePath(); c.clip(); c.fillStyle = fade(c, bx - r, 0, bx + r, 0, lighter(a, 0.3), a); c.fillRect(bx - r, by - r, r * 2, r * 3); dot(c, bx, by, r * 0.42, b, r * 1.6); c.restore(); rr(c, bx - r * 0.24, by + r * 1.8, r * 0.48, r * 0.4, 0.4, '#B98A72');
  }
  for (const [row, dy] of [[0, 4.4], [1, 8], [2, 12]]) for (let k = 0; k < 4; k++) { c.save(); c.translate(x - 2 + k * 25 - row * 4, floor + dy); c.scale(0.21 + row * 0.02, 0.21 + row * 0.02); paintLavender(c, 120, 32, 'summer', row * 5 + k); c.restore(); }
}
function franceAutumn(c, x, floor, next, L) {
  for (const [px, r] of [[7, 9.5], [89, 9]]) { rr(c, x + px - 0.9, floor - 12, 1.8, 16, 0.8, '#94736E'); for (const [dx, dy] of [[-4, -12], [4, -13], [0, -19]]) leafBall(c, x + px + dx, floor + dy, r * 0.72, L.leaf, next, 36); }
  for (let i = 0; i < 30; i++) { const f = i / 30; c.fillStyle = L.leaf[i % 3]; c.beginPath(); c.ellipse(x + 12 + f * 60 + Math.sin(f * 9) * 8, floor - 38 + f * 40 + Math.cos(f * 7) * 5, 1.9, 0.95, next() * 3, 0, Math.PI * 2); c.fill(); }
}
