// The coast behind the promenade (D144): the sea under the street's own sky, far cliffs with a
// lighthouse, waves washing up the sand, the pier, and what is on the beach in each season.
// Nearer things slide past faster than far ones. x is on screen; `cam` is how far you walked.

import { ROUNDED, SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';
import { LOOK, MOON, lightAtTime, moonUp, sunAt, flowerBed, snowCap } from './scenery.js';
import { star } from './decorations.js';

export const HORIZON = 250, SHORE = 366;
const SEA = { winter: ['#B4C6E4', '#8FACD6', '#A9C6E0'], mild: ['#A9CCEC', '#76AEDC', '#9CD3DC'], spring: ['#A4D6EC', '#74B8DE', '#9ADBDC'], summer: ['#8FD6F0', '#4FB3DF', '#8CE0DC'], autumn: ['#B4C8E4', '#86A9D0', '#AACDD6'] };
export const SAND = { winter: ['#EFE4DC', '#E2D2CB'], mild: ['#F8E9CE', '#EBD0AA'], spring: ['#FBEBCB', '#F0D5AA'], summer: ['#FFEEC6', '#F6D69E'], autumn: ['#F4E0C4', '#E4C49E'] };
const wrap = (v, span) => ((v % span) + span) % span;
const line = (c, colour, width, ...p) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

// `land` paints what stands across the water: white cliffs here, or another country's hills.
// `low` is how far down the water comes: out in a boat, there is no shore (D153).
export function drawSea(ctx, view, { season, time, t, low = SHORE + 8 }, land = headland) {
  const day = lightAtTime(time), cam = view.camera, sea = SEA[season].map((c, i) => mix(c, day.sky[i ? 1 : 2], day.much * [0.62, 0.36, 0.3][i]));
  land(ctx, view, season);
  const open = low > SHORE + 8;
  ctx.fillStyle = fade(ctx, 0, HORIZON, 0, low, ...(open ? [sea[0], mix(sea[0], sea[1], 0.6), sea[1], darker(sea[1], 0.16)] : sea));
  ctx.fillRect(0, HORIZON, view.width, low - HORIZON);
  // Haze where the sea meets the sky, so there is no hard line.
  ctx.fillStyle = fade(ctx, 0, HORIZON - 12, 0, HORIZON + 16, alpha(LOOK[season].sky[2], 0), alpha(mix(LOOK[season].sky[2], day.sky[2], day.much), 0.7), alpha(LOOK[season].sky[2], 0));
  ctx.fillRect(0, HORIZON - 12, view.width, 28);
  ctx.save();
  ctx.lineCap = 'round';
  const sun = sunAt(view, time);
  shimmer(ctx, MOON.x, t, moonUp(time) * 0.42, '226,232,255');
  const shine = sun.low * Math.min(1, Math.max(0, (HORIZON + 60 - sun.y) / 50));
  shimmer(ctx, sun.x, t, shine * 0.72, '255,232,184');
  for (const i of [0, 1]) sail(ctx, wrap(i * 560 + 170 + t * (4 + i * 2) - cam * 0.16, view.width + 160) - 80, HORIZON + 13 + i * 12, 0.62 + i * 0.3, i, t);
  // Row after row of little waves, bigger and closer together as they come in.
  for (let row = 0; row < (open ? 12 : 7); row++) {
    const y = HORIZON + 13 + row * row * 1.7 + row * 4.6, long = 12 + row * 9, gap = 74 + row * 15, span = Math.ceil((view.width + 180) / gap) * gap;
    ctx.strokeStyle = `rgba(255,255,255,${0.34 + row * 0.055})`; ctx.lineWidth = 1.3 + row * 0.26;
    ctx.beginPath();
    for (let i = 0; i < span / gap; i++) {
      const x = wrap(i * gap + ((i * 37 + row * 53) % 41) - cam * (0.16 + row * 0.1) + Math.sin(t * 0.7 + i + row) * 7, span) - 90, rise = y + Math.sin(t * 1.1 + i * 2 + row) * 1.6;
      ctx.moveTo(x, rise); ctx.quadraticCurveTo(x + long * 0.5, rise - 3 - row * 0.7, x + long, rise);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// A path of light on the water under the sun or the moon.
function shimmer(ctx, x, t, strength, rgb) {
  if (strength <= 0) return;
  for (let i = 0; i < 15; i++) {
    const wide = 9 + i * 3.4 + Math.sin(t * 1.7 + i * 2.1) * 7;
    dot(ctx, x + Math.sin(t * 0.9 + i * 1.7) * (3 + i * 0.6), HORIZON + 5 + i * 7.4, wide, `rgba(${rgb},${strength})`, 1.5 + i * 0.07);
  }
}

// White cliffs a long way off, with a striped lighthouse on the end. They leave the middle of
// the sea open, where the sun goes down.
const CLIFFS = { w: 470, h: 150 };
const cliffsX = (view) => 800 - view.camera * 0.09;
export const lighthouseAt = (view) => ({ x: cliffsX(view) + 73, y: HORIZON - 116 });
function headland(ctx, view, season) {
  const L = LOOK[season];
  sprite(ctx, `cliffs-${season}`, cliffsX(view), HORIZON - CLIFFS.h + 4, CLIFFS.w, CLIFFS.h, (c) => {
    c.translate(0, CLIFFS.h - 4);
    const next = scatter(14), top = (x) => -20 - 44 * Math.min(1, x / 170) - Math.sin(x / 38) * 4 - Math.max(0, x - 210) * 0.13;
    const shape = (lift) => { c.beginPath(); c.moveTo(14, 6); for (let x = 24; x <= CLIFFS.w; x += 6) c.lineTo(x, top(x) + lift); c.lineTo(CLIFFS.w, 6); c.closePath(); };
    c.fillStyle = fade(c, 0, -90, 0, 0, '#FFFBF2', '#EFE6EC', mix('#DCD6E6', L.sky[2], 0.3)); shape(0); c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 46; i++) { const x = 20 + next() * 450; line(c, alpha(SHADOW, 0.05 + next() * 0.09), 2 + next() * 5, x, top(x) + 12 + next() * 18, x - 4 + next() * 8, 8); }
    c.restore();
    // Grass (or snow) along the top.
    c.fillStyle = fade(c, 0, -100, 0, -40, lighter(L.grass, 0.4), mix(L.grass, L.sky[1], 0.25));
    c.beginPath(); c.moveTo(20, top(24)); for (let x = 24; x <= CLIFFS.w; x += 6) c.lineTo(x, top(x) - 5); for (let x = CLIFFS.w; x >= 24; x -= 12) c.quadraticCurveTo(x + 3, top(x) + 9 + next() * 5, x - 6, top(x) + 3); c.closePath(); c.fill();
    // The lighthouse.
    const lx = 73, ly = top(73) - 2;
    c.save(); c.beginPath(); c.moveTo(lx - 11, ly); c.lineTo(lx - 7, ly - 62); c.lineTo(lx + 7, ly - 62); c.lineTo(lx + 11, ly); c.closePath(); c.clip();
    c.fillStyle = '#FFFBF4'; c.fillRect(lx - 14, ly - 64, 28, 66);
    c.fillStyle = '#E58A86'; for (const d of [6, 32]) rr(c, lx - 14, ly - d - 13, 28, 13, 0, '#E58A86');
    c.fillStyle = fade(c, lx - 11, 0, lx + 11, 0, 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.34)); c.fillRect(lx - 14, ly - 64, 28, 66);
    c.restore();
    rr(c, lx - 10, ly - 65, 20, 4, 2, '#8C82A8'); rr(c, lx - 6, ly - 77, 12, 12, 2, '#FFE9AE');
    c.fillStyle = '#D9726F'; c.beginPath(); c.moveTo(lx - 9, ly - 76); c.quadraticCurveTo(lx, ly - 92, lx + 9, ly - 76); c.closePath(); c.fill();
  });
}

function sail(ctx, x, y, size, i, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(size, size); ctx.rotate(Math.sin(t * 0.9 + i * 2) * 0.05);
  sprite(ctx, `sail-${i}`, -24, -48, 48, 54, (c) => {
    c.translate(24, 48);
    rr(c, -0.9, -44, 1.8, 40, 0.9, '#A98F9A');
    c.fillStyle = fade(c, 0, -44, 18, -6, '#FFFFFF', '#EADFF0'); c.beginPath(); c.moveTo(2, -43); c.quadraticCurveTo(20, -22, 18, -7); c.lineTo(2, -7); c.closePath(); c.fill();
    c.fillStyle = ['#F3A6B4', '#F6C75A'][i]; c.beginPath(); c.moveTo(-2, -38); c.quadraticCurveTo(-14, -20, -14, -7); c.lineTo(-2, -7); c.closePath(); c.fill();
    c.fillStyle = fade(c, 0, -5, 0, 5, '#D9A98A', '#A87C76'); c.beginPath(); c.moveTo(-19, -5); c.lineTo(21, -5); c.quadraticCurveTo(15, 5, 8, 5); c.lineTo(-10, 5); c.quadraticCurveTo(-16, 4, -19, -5); c.fill();
  });
  ctx.restore();
}

// The sand, with the sea washing up it and slipping back.
export function drawSand(ctx, view, ground, { season, t }) {
  const [pale, deep] = SAND[season], top = SHORE - 14, h = ground - top + 4, cam = view.camera, period = 840;
  strip(ctx, `sand-${season}`, view, { depth: 1, period, top, height: h }, (c) => {
    c.fillStyle = fade(c, 0, 0, 0, h, mix(pale, deep, 0.5), pale, deep); c.fillRect(0, 0, period, h);
    const next = scatter(19);
    // Ripples: whole waves in each strip, so the ends meet.
    for (let k = 0; k < 7; k++) {
      c.strokeStyle = k % 2 ? 'rgba(255,255,255,0.4)' : alpha(mix(deep, SHADOW, 0.3), 0.26); c.lineWidth = 1.8;
      c.beginPath(); for (let x = 0; x <= period; x += 8) c.lineTo(x, 34 + k * 9 + Math.sin((x / period) * Math.PI * 2 * (5 + k) + k * 2) * 2.6); c.stroke();
    }
    for (let i = 0; i < 90; i++) dot(c, 4 + next() * 832, 30 + next() * 60, 0.8 + next(), next() < 0.5 ? 'rgba(255,255,255,0.7)' : alpha(mix(deep, SHADOW, 0.45), 0.4));
    for (let i = 0; i < 12; i++) {
      const x = 20 + next() * 800, y = 40 + next() * 40;
      if (i % 4 === 0) star(c, x, y, 4.6, '#F7A98C'); else shell(c, x, y, 3.4 + next() * 1.6, ['#FFFFFF', '#F9C6BC', '#DCCDF0'][i % 3]);
    }
    if (season === 'winter') for (let i = 0; i < 15; i++) { const x = 60 + next() * 720, y = 46 + next() * 42, w = 30 + next() * 46; dot(c, x + 2, y + 3, w, '#D4CDE4', 6 + next() * 3); dot(c, x, y, w, '#FFFFFF', 6 + next() * 3); }
    if (season === 'autumn') for (let i = 0; i < 26; i++) { c.fillStyle = LOOK.autumn.leaf[i % 3]; c.beginPath(); c.ellipse(20 + next() * 800, 44 + next() * 44, 4.4, 2.4, next() * 3, 0, Math.PI * 2); c.fill(); }
    else for (const x of [110, 420, 690]) flowerBed(c, x, h - 6, 60 + next() * 30, season, Math.round(x));
  });
  const edge = (k) => (x) => SHORE + 1 + k * 6 + Math.sin(t * 0.55 + k * 1.7) * 5 + Math.sin((x + cam) / 47 + t * 0.45 + k) * 3.4 + Math.sin((x + cam) / 17 + k * 3) * 1.3;
  const wash = (y, fill, close) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-6, close); for (let x = -6; x <= view.width + 6; x += 6) ctx.lineTo(x, y(x)); ctx.lineTo(view.width + 6, close); ctx.closePath(); ctx.fill(); };
  const wet = edge(1), foam = edge(0);
  // Wet sand, then two thin sheets of water with their foam.
  wash((x) => SHORE + 15 + Math.sin((x + cam) / 47) * 3, alpha(mix(deep, SHADOW, 0.32), 0.42), top);
  wash(wet, alpha(lighter(SEA[season][2], 0.35), 0.66), top);
  wash(foam, mix(SEA[season][2], '#FFFFFF', 0.24), top);
  ctx.save();
  ctx.lineJoin = 'round';
  for (const [y, width, much] of [[wet, 3, 0.82], [foam, 4.6, 0.95]]) { ctx.strokeStyle = `rgba(255,255,255,${much})`; ctx.lineWidth = width; ctx.beginPath(); for (let x = -6; x <= view.width + 6; x += 6) ctx.lineTo(x, y(x)); ctx.stroke(); }
  ctx.restore();
}
function shell(c, x, y, r, colour) {
  dot(c, x + 1, y + 1.6, r, alpha(SHADOW, 0.3), r * 0.7); dot(c, x, y, r, colour, r * 0.8);
  for (const d of [-0.5, 0, 0.5]) line(c, alpha(SHADOW, 0.25), 0.7, x, y + r * 0.7, x + d * r, y - r * 0.5);
}

// The pier, standing in the water: a long deck on legs, a big wheel turning on it, and a round
// pavilion at the end. Its way on from the promenade is an arch and a boardwalk down the sand.
export const PIER = { len: 760, deck: 302 };
const WHEEL = { x: 516, y: PIER.deck - 82, r: 62 };
export function drawPier(ctx, x, ground, { season, t, view }) {
  const { len, deck } = PIER, snow = LOOK[season].snow;
  if (x > view.width + 40 || x + len < -60) return;
  sprite(ctx, `pier-${season}`, x - 20, deck - 130, len + 50, 220, (c) => {
    c.translate(20, 130);
    for (let lx = 16; lx < len; lx += 46) {
      rr(c, lx, 0, 7, 80, 2, fade(c, lx, 0, lx + 7, 0, '#C29A84', '#8E6C72'));
      if (lx + 46 < len) { line(c, 'rgba(142,108,114,0.6)', 2.4, lx + 5, 14, lx + 47, 50); line(c, 'rgba(142,108,114,0.6)', 2.4, lx + 47, 14, lx + 5, 50); }
      dot(c, lx + 3.5, 78, 12, 'rgba(255,255,255,0.75)', 3);
    }
    rr(c, -4, -7, len + 12, 14, 5, fade(c, 0, -7, 0, 7, '#EBCDB0', '#B98F7E'));
    for (let bx = 8; bx < len; bx += 19) line(c, alpha(SHADOW, 0.16), 1.2, bx, -5, bx, 5);
    // Railings with a curl in each, and bunting strung above them.
    rr(c, 0, -28, len, 4, 2, '#FFFBF4');
    for (let rx = 2; rx <= len; rx += 30) { rr(c, rx - 1.6, -30, 3.2, 24, 1.6, '#FFFBF4'); if (rx + 30 < len) { c.strokeStyle = '#FFFBF4'; c.lineWidth = 1.7; c.beginPath(); c.arc(rx + 15, -15.5, 6.4, 0, Math.PI * 2); c.stroke(); } }
    if (snow) snowCap(c, 0, -26, len, 3, 6);
    const px = len - 64;
    rr(c, px - 58, -72, 116, 66, [10, 10, 2, 2], fade(c, px - 58, 0, px + 58, 0, '#FFFDF6', '#F6E9E4', '#D9CCDC'));
    for (const wx of [-46, -14, 18]) { rr(c, px + wx, -58, 28, 40, [14, 14, 3, 3], '#C9B7D8'); rr(c, px + wx + 3, -55, 22, 36, [11, 11, 2, 2], fade(c, 0, -55, 0, -19, '#FFF3CE', '#FFD790')); }
    for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#FFFBF4' : '#6FB4CF'; c.beginPath(); c.moveTo(px - 68 + k * 17, -74); c.lineTo(px - 51 + k * 17, -74); c.lineTo(px - 51 + k * 17, -66); c.arc(px - 59.5 + k * 17, -66, 8.5, 0, Math.PI); c.closePath(); c.fill(); }
    // A dome like an onion, with stripes.
    c.fillStyle = fade(c, px - 40, 0, px + 40, 0, '#9FD3E2', '#6FB4CF', '#5889B4');
    c.beginPath(); c.moveTo(px - 46, -73); c.bezierCurveTo(px - 50, -108, px - 12, -104, px, -122); c.bezierCurveTo(px + 12, -104, px + 50, -108, px + 46, -73); c.closePath(); c.fill();
    for (const d of [-20, 0, 20]) { c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(px + d, -74); c.quadraticCurveTo(px + d * 1.1, -100, px, -120); c.stroke(); }
    if (snow) snowCap(c, px - 44, -86, 88, 9, 7);
    // The wheel's two legs.
    for (const s of [-1, 1]) line(c, '#A99BC4', 6, WHEEL.x, WHEEL.y - deck, WHEEL.x + s * 34, -6);
  });
  bigWheel(ctx, x + WHEEL.x, WHEEL.y, t);
  const fx = x + len - 64, fy = deck - 120;
  rr(ctx, fx - 1.2, fy - 22, 2.4, 24, 1.2, '#8C82A8');
  ctx.fillStyle = '#F08F9C'; ctx.beginPath(); ctx.moveTo(fx + 1, fy - 22); ctx.quadraticCurveTo(fx + 12, fy - 25 + Math.sin(t * 4) * 3, fx + 24, fy - 16 + Math.sin(t * 4 + 1) * 3); ctx.quadraticCurveTo(fx + 12, fy - 13, fx + 1, fy - 9); ctx.closePath(); ctx.fill();
  boardwalk(ctx, x, ground, season);
}
const CABINS = ['#F3A6B4', '#F6C75A', '#9CD3BE', '#A9B8EC', '#F2AE84', '#C9A9E4', '#8FCBE4', '#F7C1D0'];
function bigWheel(ctx, x, y, t) {
  const turn = t * 0.14, { r } = WHEEL;
  ctx.save();
  ctx.strokeStyle = '#FFF8F0'; ctx.lineWidth = 1.6; ctx.beginPath();
  for (let i = 0; i < 16; i++) { const a = turn + (i * Math.PI) / 8; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.stroke();
  for (const [d, w, colour] of [[r, 4, '#B9A9D8'], [r - 11, 2, '#FFF8F0']]) { ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, d, 0, Math.PI * 2); ctx.stroke(); }
  // The cabins hang level however far the wheel has turned.
  for (let i = 0; i < 8; i++) {
    const a = turn + (i * Math.PI) / 4, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
    sprite(ctx, `cabin-${i}`, cx - 10, cy - 3, 20, 22, (c) => { c.translate(10, 3); rr(c, -8, 1, 16, 16, [8, 8, 5, 5], fade(c, -8, 0, 8, 0, lighter(CABINS[i], 0.4), CABINS[i], darker(CABINS[i], 0.2))); rr(c, -5, 5, 10, 5, 2.5, '#FFFBF0'); dot(c, 0, 0, 2.4, '#8C82A8'); });
  }
  ball(ctx, x, y, 7, '#F6C75A');
  ctx.restore();
}
function boardwalk(ctx, x, ground, season) {
  const g = ground - 26, top = PIER.deck;
  sprite(ctx, `boardwalk-${season}`, x - 30, top - 8, 140, g - top + 12, (c) => {
    c.translate(30, 8);
    const h = g - top;
    c.fillStyle = fade(c, 0, 0, 0, h, '#D9B79C', '#EBCDB0'); c.beginPath(); c.moveTo(14, -4); c.lineTo(66, -4); c.lineTo(88, h); c.lineTo(-8, h); c.closePath(); c.fill();
    for (let i = 0; i < 11; i++) { const f = (i / 11) ** 1.35, spread = f * 22; line(c, alpha(SHADOW, 0.2), 1.6, 15 - spread, -2 + f * h, 65 + spread, -2 + f * h); }
    for (const s of [0, 1]) line(c, '#FFFBF4', 4, s ? 66 : 14, -4, s ? 90 : -10, h - 2);
  });
}
// The arch stands on the promenade's edge, in front of the railings.
export function pierArch(ctx, x, ground, season) {
  sprite(ctx, `pier-arch-${season}`, x - 26, ground - 162, 132, 166, (c) => {
    c.translate(26, 162);
    for (const px of [-8, 88]) {
      rr(c, px - 6, -92, 12, 94, 4, fade(c, px - 6, 0, px + 6, 0, '#FFFFFF', '#F2E8EE', '#CFC2D8'));
      for (let k = 0; k < 5; k++) { c.fillStyle = alpha('#6FB4CF', 0.85); c.beginPath(); c.moveTo(px - 6, -74 + k * 17); c.lineTo(px + 6, -81 + k * 17); c.lineTo(px + 6, -74 + k * 17); c.lineTo(px - 6, -67 + k * 17); c.closePath(); c.fill(); }
      rr(c, px - 9, -8, 18, 10, 4, '#FFFBF4'); ball(c, px, -98, 7.5, '#F6C75A');
    }
    c.strokeStyle = '#FFFBF4'; c.lineWidth = 7; c.beginPath(); c.arc(40, -92, 48, Math.PI, 0); c.stroke();
    c.strokeStyle = alpha('#6FB4CF', 0.9); c.lineWidth = 2; c.setLineDash([7, 7]); c.stroke(); c.setLineDash([]);
    rr(c, -10, -131, 100, 33, 13, alpha(SHADOW, 0.3)); rr(c, -10, -135, 100, 33, 13, fade(c, 0, -135, 0, -102, '#7FC0DA', '#4F92BC'));
    rr(c, -7, -132, 94, 27, 10); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#FFFAF0'; c.font = `700 17px ${ROUNDED}`; c.textAlign = 'center'; c.fillText('PIER', 40, -112);
    if (LOOK[season].snow) snowCap(c, -10, -132, 100, 5, 8);
  });
}
