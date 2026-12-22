// The season postcards (D150): a white card with a picture of the square in that season, painted
// with the square's own houses and church, so it looks like the place you bought it. x, y is the
// middle of the card and `w` how wide it is.

import { SHADOW, ROUNDED, alpha, lighter, scatter, rr, dot, ball, fade, sprite } from './paint.js';
import { LOOK, leafBall } from './scenery.js';
import { cypress } from './italyhills.js';
import { paintHouse, paintChurch } from './italyhouses.js';
import { star, pumpkin } from './decorations.js';
import { mildSeason } from '../engine/seasons.js';

const W = 104, H = 78, PIC = { x: -46, y: -33, w: 92, h: 55 };
const WORDS = { winter: 'Buon Natale!', spring: 'Primavera', summer: 'Ciao, sole!', autumn: 'Autunno' };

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
    c.save(); rr(c, PIC.x, PIC.y, PIC.w, PIC.h, 3); c.clip(); paintItaly(c, card.season); c.restore();
    c.font = `700 7.4px ${ROUNDED}`; c.fillStyle = '#7A6890'; c.textAlign = 'left'; c.fillText(WORDS[card.season], PIC.x + 2, 32.4);
    c.fillStyle = '#C06A5E'; c.textAlign = 'right'; c.font = `700 5.6px ${ROUNDED}`; c.fillText('ITALIA', PIC.x + PIC.w - 2, 32);
  }, w > 200 ? 9 : 3);
  if (gold) {
    // A glint that runs across the frame now and then.
    const p = ((t * 0.32) % 1) * 2.4 - 0.7;
    ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 6); ctx.roundRect(PIC.x - 1, PIC.y - 1, PIC.w + 2, 69, 2.5); ctx.clip('evenodd');
    const gx = -W / 2 + p * W; ctx.fillStyle = fade(ctx, gx, 0, gx + 26, 12, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0)'); ctx.fillRect(-W / 2, -H / 2, W, H);
  }
  ctx.restore();
}
