// What the shops wear (D22, D145): Christmas in winter, Easter in spring, a beach party in
// summer and a friendly Halloween in autumn. Nothing here affects play; it is all paint.

import { LAYOUT } from '../engine/world.js';
import { ribbon } from './sign.js';
import { SHADOW, alpha, lighter, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';
import { LOOK, flowerBed } from './scenery.js';
import { santa, tree, star, bunny, eggBasket, egg, sun, palm, ghost, pumpkins, pumpkin } from './decorations.js';

const DRESS = {
  winter: { words: ['MERRY', 'CHRISTMAS'], cloth: '#C94A55', friend: santa, big: tree, string: '#6FAF8E', bits: ['#E0606E', '#FFD36E', '#9CC4EC'], fall: ['#FFFFFF', '#FFFFFF'], falls: 44 },
  spring: { words: ['HAPPY', 'EASTER'], cloth: '#A878C4', friend: bunny, big: eggBasket, string: '#8CCB9A', bits: ['#F7A8C0', '#FBDD7E', '#A8D8F0'], fall: ['#F9BCCB', '#FFE3EA'], falls: 20 },
  summer: { words: ['BEACH', 'PARTY'], cloth: '#2F93A8', friend: sun, big: palm, string: '#E3BE9C', bits: ['#FF9A8A', '#FFD36E', '#7CCFDC'], fall: null, falls: 16 },
  autumn: { words: ['HAPPY', 'HALLOWEEN'], cloth: '#D2703A', friend: ghost, big: pumpkins, string: '#8C78B4', bits: ['#F2994E', '#8F7CC4', '#FBCB6B'], fall: ['#E88A4A', '#F6C05E'], falls: 16 },
};
const leaf = (c, x, y, rx, ry, a, colour) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fill(); };

export function drawSeasonBackdrop(ctx, world, view, t, season) {
  if (!world.shop.season) return;
  const D = DRESS[season];
  strip(ctx, `shop-wall-${season}`, view, { depth: 1, period: 600, top: 40, height: 150 }, (c) => stickers(c, season));
  strip(ctx, `shop-swag-${season}`, view, { depth: 1, period: 720, top: 0, height: 92 }, (c) => swags(c, season, D));
  const ground = LAYOUT.floorY, near = (x) => x > -200 && x < view.width + 200;
  if (near(48 - view.camera)) door(ctx, 48 - view.camera, ground, season);
  if (near(248 - view.camera)) D.big(ctx, 248 - view.camera, ground, t);
  if (near(132 - view.camera)) D.friend(ctx, 132 - view.camera, ground + 4, t);
}

export function drawSeasonOverlay(ctx, world, view, t, season) {
  if (!world.shop.season) return;
  const D = DRESS[season];
  strip(ctx, `shop-foot-${season}`, view, { depth: 1, period: 480, top: LAYOUT.floorY - 26, height: 40 }, (c) => foot(c, season));
  world.bays.forEach((bay, i) => {
    const x = bay.x - view.camera;
    if (x + bay.width < -140 || x > view.width + 140) return;
    trim(ctx, x, LAYOUT.shelfTop - 9, bay.width, season, D);
    // Between two aisles, below the card that names what you are looking at.
    if (i < world.bays.length - 1) ribbon(ctx, x + bay.width + LAYOUT.bayGap / 2, LAYOUT.shelfTop - 95, 128, 42, D.words, D.cloth);
  });
  const till = world.tillX - view.camera;
  if (till > -200 && till < view.width + 200) {
    ribbon(ctx, till, LAYOUT.shelfTop - 89, 184, 30, [D.words.join(' ')], D.cloth);
    wreath(ctx, till - 142, LAYOUT.shelfTop - 66, season, D);
  }
  falling(ctx, view, t, season, D);
}

// Paper shapes stuck on the walls, in a fixed pattern so they slide past with the wall.
function stickers(c, season) {
  const next = scatter(17);
  for (let i = 0; i < 12; i++) {
    const x = 26 + i * 49, y = 26 + (i % 3) * 36 + next() * 12, r = 8 + next() * 4;
    c.save(); c.translate(x, y); c.rotate(next() * 0.6 - 0.3); c.globalAlpha = 0.85;
    if (season === 'winter') {
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.2; c.lineCap = 'round';
      for (let k = 0; k < 6; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(-r * 0.3, -r * 0.8); c.lineTo(0, -r * 0.5); c.lineTo(r * 0.3, -r * 0.8); c.stroke(); }
    } else if (season === 'spring') {
      if (i % 2) for (const s of [-1, 1]) { leaf(c, s * r * 0.55, -2, r * 0.6, r * 0.5, s * -0.6, ['#F9BCCB', '#CDB4EE', '#FBDD7E'][i % 3]); leaf(c, s * r * 0.4, r * 0.5, r * 0.4, r * 0.34, s * 0.5, ['#F9BCCB', '#CDB4EE', '#FBDD7E'][i % 3]); if (s === 1) rr(c, -1.2, -r * 0.6, 2.4, r * 1.3, 1.2, '#8A7396'); }
      else flower(c, 0, 0, r * 0.5, '#FFFFFF');
    } else if (season === 'summer') {
      if (i % 3 === 0) star(c, 0, 0, r * 0.8, '#FFB59E');
      else if (i % 3 === 1) { leaf(c, 0, 0, r, r * 0.58, 0, '#7CCFDC'); c.fillStyle = '#7CCFDC'; c.beginPath(); c.moveTo(-r * 0.7, 0); c.lineTo(-r * 1.6, -r * 0.55); c.lineTo(-r * 1.6, r * 0.55); c.closePath(); c.fill(); dot(c, r * 0.5, -1.5, 1.5, '#4A3F5C'); }
      else shell(c, 0, 0, r * 0.9, '#FBD9C6');
    } else if (i % 2) bat(c, r * 1.25, '#8F7CC4');
    else star(c, 0, 0, r * 0.55, '#FFE08A');
    c.restore();
  }
}
function flower(c, x, y, r, colour) {
  for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * 0.75, colour);
  dot(c, x, y, r * 0.6, '#FFD04D');
}
function shell(c, x, y, r, colour) {
  c.fillStyle = colour; c.beginPath(); c.moveTo(x, y + r * 0.8); c.quadraticCurveTo(x - r * 1.3, y, x - r * 0.8, y - r * 0.6); c.quadraticCurveTo(x, y - r * 1.3, x + r * 0.8, y - r * 0.6); c.quadraticCurveTo(x + r * 1.3, y, x, y + r * 0.8); c.fill();
  c.strokeStyle = alpha('#C47E72', 0.5); c.lineWidth = 1.1; c.lineCap = 'round';
  for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y + r * 0.6); c.lineTo(x + d * r, y - r * 0.6); c.stroke(); }
}
function bat(c, r, colour) {
  c.fillStyle = colour;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 0.1); c.quadraticCurveTo(s * r * 0.5, -r * 0.8, s * r, -r * 0.35); c.quadraticCurveTo(s * r * 0.95, r * 0.1, s * r * 0.8, r * 0.3); c.quadraticCurveTo(s * r * 0.6, 0, s * r * 0.45, r * 0.3); c.quadraticCurveTo(s * r * 0.25, r * 0.1, 0, r * 0.4); c.fill(); leaf(c, s * r * 0.12, -r * 0.3, r * 0.08, r * 0.17, s * 0.3, colour); }
  leaf(c, 0, 0, r * 0.24, r * 0.38, 0, colour);
  for (const s of [-1, 1]) dot(c, s * r * 0.09, -r * 0.1, r * 0.05, '#FFFFFF');
}

// Strings of things looped along the ceiling: `period` 720 is three loops.
function swags(c, season, D) {
  for (let k = 0; k < 3; k++) {
    const at = (u) => [k * 240 + u * 240, 14 + u * (1 - u) * 104];
    c.strokeStyle = D.string; c.lineCap = 'round'; c.lineWidth = season === 'winter' ? 8 : 3;
    c.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) c.lineTo(...at(u)); c.stroke();
    if (season === 'winter') { const next = scatter(k + 3); for (let u = 0.01; u < 1; u += 0.02) { const [x, y] = at(u); leaf(c, x, y + next() * 5 - 2, 6, 1.7, next() * 3, next() < 0.5 ? '#8CC4A4' : '#4F8E76'); } }
    for (let i = 1; i < 8; i++) {
      const [x, y] = at(i / 8), colour = D.bits[(i + k) % 3];
      if (season === 'winter') { if (i % 2) ball(c, x, y + 8, 6, colour); else { dot(c, x, y + 4, 8, 'rgba(255,236,170,0.4)'); dot(c, x, y + 4, 3, '#FFF3C4'); } }
      else if (season === 'spring') egg(c, x, y + 13, 8.5, colour, i);
      else if (season === 'autumn' && i % 2 === 0) { c.save(); c.translate(x, y + 20); pumpkin(c, 9); c.restore(); }
      else { c.fillStyle = c.strokeStyle = fade(c, 0, y, 0, y + 24, lighter(colour, 0.3), colour); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 9, y + 3); c.lineTo(x + 9, y + 3); c.lineTo(x, y + 21); c.closePath(); c.fill(); c.stroke(); }
    }
  }
}

// A garland along the top of each run of shelves.
function trim(ctx, x, y, w, season, D) {
  sprite(ctx, `trim-${season}-${w}`, x - 16, y - 12, w + 32, 42, (c) => {
    c.translate(16, 12);
    const next = scatter(29), dips = Math.max(2, Math.round(w / 90)), seg = w / dips;
    const at = (px) => { const u = (px % seg) / seg; return u * (1 - u) * 44; };
    const L = LOOK[season].leaf;
    if (season === 'summer') { c.strokeStyle = '#D9B08A'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let px = 0; px <= w; px += 3) c.lineTo(px, at(px)); c.stroke(); c.strokeStyle = '#F6E0C2'; c.lineWidth = 1.6; c.setLineDash([3, 5]); c.stroke(); c.setLineDash([]); }
    else for (let px = 0; px < w; px += 2.6) leaf(c, px, at(px) + next() * 6 - 3, 6, 2.3, next() * 3, season === 'winter' ? ['#8CC4A4', '#5C9C80', '#467F70'][Math.floor(next() * 3)] : season === 'spring' ? ['#A9DDB4', '#7FC496', '#C6EBC2'][Math.floor(next() * 3)] : L[Math.floor(next() * 3)]);
    for (let i = 0; i < dips; i++) {
      const mid = seg * (i + 0.5), low = 11;
      if (season === 'winter') { ball(c, mid, low + 4, 5.5, D.bits[i % 3]); if (i) ball(c, seg * i, 1, 4, '#FFD36E'); }
      else if (season === 'spring') { flower(c, mid, low + 1, 4, '#FFFFFF'); if (i) flower(c, seg * i, 0, 3.6, '#F7A8C0'); }
      else if (season === 'summer') { if (i % 2) shell(c, mid, low + 3, 8, '#FBD9C6'); else star(c, mid, low + 3, 7, '#FFB08E'); }
      else { c.save(); c.translate(mid, low + 13); pumpkin(c, 8); c.restore(); }
    }
  });
}

// What gathers along the bottom of the walls. Its two ends match, so it repeats for ever.
function foot(c, season) {
  const g = 26, next = scatter(5);
  const hump = (x, k) => 6 + Math.sin((x / 480) * Math.PI * 2 * 3 + k) * 3.5 + Math.sin((x / 480) * Math.PI * 2 * 7 + k) * 2.4;
  if (season === 'winter' || season === 'summer') {
    const [back, front] = season === 'winter' ? ['#E4E2F2', '#FFFFFF'] : ['#EACB98', '#FBE8C2'];
    for (const [k, colour, lift] of [[2, back, 4], [0, front, 0]]) {
      c.fillStyle = colour; c.beginPath(); c.moveTo(0, g + 8);
      for (let x = 0; x <= 480; x += 6) c.lineTo(x, g - hump(x, k) - lift + 3);
      c.lineTo(480, g + 8); c.quadraticCurveTo(240, g + 12, 0, g + 8); c.fill();
    }
    if (season === 'summer') { shell(c, 90, g - 2, 7, '#F9BBAA'); star(c, 236, g, 6, '#FFA88C'); shell(c, 398, g, 6, '#FFFFFF'); for (let i = 0; i < 50; i++) dot(c, 4 + next() * 472, g + 1 + next() * 6, 0.9, '#D9B07E'); }
    return;
  }
  flowerBed(c, 4, g + 4, 472, season, season === 'spring' ? 61 : 62);
  if (season === 'spring') [[70, 0], [210, 2], [352, 4], [440, 1]].forEach(([x, k]) => egg(c, x, g - 3, 8, ['#F7A8C0', '#A8D8F0', '#FBDD7E', '#B9E2B4', '#CDB4EE'][k], k));
  else for (const [x, r] of [[60, 11], [232, 9], [380, 12]]) { c.save(); c.translate(x, g + 5); pumpkin(c, r); c.restore(); }
}

function wreath(ctx, x, y, season, D) {
  sprite(ctx, `wreath-${season}`, x - 32, y - 32, 64, 64, (c) => {
    c.translate(32, 32);
    if (season === 'summer') {
      // A lifebuoy.
      for (let i = 0; i < 8; i++) { c.strokeStyle = i % 2 ? '#FFFBF4' : '#F58A7A'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 19, i * 0.785, (i + 1) * 0.785 + 0.02); c.stroke(); }
      c.strokeStyle = alpha(SHADOW, 0.2); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 23, 0, Math.PI); c.stroke();
      return;
    }
    const next = scatter(9), greens = season === 'winter' ? ['#8CC4A4', '#5C9C80', '#467F70'] : season === 'spring' ? ['#A9DDB4', '#7FC496', '#C6EBC2'] : LOOK.autumn.leaf;
    for (let i = 0; i < 130; i++) { const a = next() * 6.283, d = 15 + next() * 9; leaf(c, Math.cos(a) * d, Math.sin(a) * d, 6, 2.6, a + next(), greens[i % 3]); }
    for (let i = 0; i < 6; i++) { const a = i * 1.047; if (season === 'spring') flower(c, Math.cos(a) * 20, Math.sin(a) * 20, 3.6, D.bits[i % 3]); else ball(c, Math.cos(a) * 20, Math.sin(a) * 20, 3.4, D.bits[i % 3]); }
    if (season === 'winter') { for (const s of [-1, 1]) leaf(c, s * 7, 20, 8, 5, s * 0.4, '#D9505A'); ball(c, 0, 20, 4, '#C94A55'); }
  });
}

// The way in: a rounded glass door with the season outside.
function door(ctx, x, ground, season) {
  sprite(ctx, `shop-door-${season}`, x - 78, ground - 226, 156, 234, (c) => {
    const L = LOOK[season];
    c.translate(78, 226);
    rr(c, -70, -214, 144, 218, [30, 30, 4, 4], alpha(SHADOW, 0.22));
    rr(c, -70, -218, 140, 220, [30, 30, 4, 4], fade(c, -70, 0, 70, 0, '#FFFDF8', '#F1E4EA', '#D3C6DC'));
    for (const s of [-1, 1]) {
      c.save();
      c.beginPath(); c.roundRect(s < 0 ? -60 : 3, -208, 57, 204, s < 0 ? [22, 5, 4, 4] : [5, 22, 4, 4]); c.clip();
      c.fillStyle = fade(c, 0, -208, 0, -50, ...L.sky); c.fillRect(-62, -210, 124, 210);
      dot(c, -34, -20, 60, L.hill[0], 58); dot(c, 40, -14, 62, L.hill[1], 50);
      c.fillStyle = L.grass; c.fillRect(-62, -34, 124, 36);
      for (const [px, r] of [[-38, 20], [36, 24]]) { rr(c, px - 3, -62, 6, 32, 2, '#A87C66'); ball(c, px, -78, r, L.leaf[1]); }
      c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.moveTo(s * 30 - 6, -210); c.lineTo(s * 30 + 14, -210); c.lineTo(s * 30 - 10, 0); c.lineTo(s * 30 - 30, 0); c.closePath(); c.fill();
      c.restore();
      rr(c, s * 8 - 2.5, -118, 5, 42, 2.5, fade(c, 0, -118, 0, -76, '#FFE3A0', '#D9A05C'));
    }
  });
}

// Something light in the air: snow, petals or leaves coming down, and bubbles going up.
function falling(ctx, view, t, season, D) {
  const span = LAYOUT.floorY + 40, wide = view.width + 80;
  ctx.save();
  for (let i = 0; i < D.falls; i++) {
    const seed = i * 97.13, down = (t * (16 + (i % 5) * 7) + seed * 3.3) % span;
    const x = (((seed * 7.7 + Math.sin(t * 0.6 + i) * 20 - view.camera * 0.9) % wide) + wide) % wide - 40;
    ctx.globalAlpha = 0.55 + (i % 4) * 0.12;
    if (season === 'winter') dot(ctx, x, down, 1.5 + (i % 3) * 0.8, '#FFFFFF');
    else if (season === 'summer') { const y = span - down, r = 4 + (i % 4) * 2; dot(ctx, x, y, r, 'rgba(226,246,255,0.35)'); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.2; ctx.stroke(); dot(ctx, x - r * 0.35, y - r * 0.4, r * 0.22, '#FFFFFF'); }
    else leaf(ctx, x, down, season === 'autumn' ? 5 : 3.8, Math.abs(Math.sin(t * 1.6 + i)) * 2.6 + 0.6, t * 0.9 + i, D.fall[i % 2]);
  }
  ctx.restore();
}
