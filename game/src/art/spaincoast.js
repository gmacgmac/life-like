// The Spanish coast (D151): blue hills with a white village across the water, palm trees, the sand
// you walk on, the square's paving, and what the sea does in each season: it sparkles in summer,
// and in autumn big waves come in with surfers on them. The sea itself is the one in coast.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { HORIZON, SAND } from './coast.js';
import { LOOK, halo } from './scenery.js';
import { star } from './decorations.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';

const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
const HILLS = { mild: ['#B4C4E0', '#A3C1AE'], spring: ['#B8CCE4', '#AEDCA8'], summer: ['#B3CCE4', '#C9D79A'], autumn: ['#C9C0DA', '#E3BD85'] };

// The far shore keeps to the left, so the sun has open sea to go down into.
export function drawSpanishHills(ctx, view, season) {
  const [far, near] = HILLS[season], L = LOOK[season], w = 620, h = 130;
  sprite(ctx, `spain-hills-${season}`, 270 - view.camera * 0.075, HORIZON - h + 4, w, h, (c) => {
    c.translate(0, h - 4);
    const hump = (colour, low, tall, from, to, k) => {
      const y = (x) => { const f = (x - from) / (to - from); return -(Math.sin(f * Math.PI) ** 0.7) * (tall + Math.sin(f * 9 + k) * 9 + Math.sin(f * 23 + k) * 3); };
      c.fillStyle = fade(c, 0, -tall, 0, 0, mix(colour, L.sky[1], 0.1), mix(colour, L.sky[2], low)); c.beginPath(); c.moveTo(from, 4);
      for (let x = from; x <= to; x += 5) c.lineTo(x, y(Math.min(to - 0.01, Math.max(from + 0.01, x)))); c.lineTo(to, 4); c.closePath(); c.fill();
      return y;
    };
    hump(far, 0.5, 92, 60, 470, 0.5); hump(far, 0.35, 64, 260, w - 6, 2.4);
    const y = hump(near, 0.3, 40, 4, 420, 1.2), next = scatter(31);
    for (let i = 0; i < 40; i++) { const x = 30 + next() * 360, down = next() * 16; dot(c, x, y(x) + 6 + down, 3 + next() * 3, alpha(darker(near, 0.22), 0.45), 2.4 + next() * 2); }
    // The village, white houses stacked up the hill, and a tower at the top.
    for (const [x, down, vw] of [[240, 16, 15], [258, 18, 13], [274, 15, 16], [293, 18, 14], [250, 7, 14], [267, 6, 13], [283, 7, 14], [262, -2, 13], [276, -3, 12]]) {
      const top = y(x) + down - 9; rr(c, x - vw / 2, top, vw, 11, 1.5, fade(c, x - vw / 2, 0, x + vw / 2, 0, '#FFFFFF', '#E9E0EC')); rr(c, x - vw / 2 - 1, top - 2.4, vw + 2, 3.4, 1.5, '#E5A78A'); rr(c, x - 2, top + 4, 3, 4, 1, '#9DB2D2');
    }
    rr(c, 266, y(269) - 28, 7, 22, 1.5, '#FFFDF6'); c.fillStyle = '#E5A78A'; c.beginPath(); c.moveTo(264.5, y(269) - 27); c.lineTo(269.5, y(269) - 36); c.lineTo(274.5, y(269) - 27); c.closePath(); c.fill();
  });
}

// Little stars of light on the water on a summer's day.
export function sparkle(ctx, view, t) {
  const next = scatter(57), span = view.width + 60;
  for (let i = 0; i < 34; i++) {
    const deep = next(), x = (((next() * span * 3 - view.camera * (0.18 + deep * 0.55)) % span) + span) % span - 30, y = HORIZON + 12 + deep * 88, on = Math.sin(t * (1.6 + next()) + i * 2.3);
    if (on > 0.1) star(ctx, x, y, (1.8 + deep * 3.4) * on, 'rgba(255,255,255,0.95)');
  }
}

// Waves roll in from the left, and in the daytime somebody rides along the front of each (`riders`).
const SURFERS = [['#F58F7E', 31, 'navy'], ['#F6C75A', 58, 'teal'], ['#7FD0C0', 14, 'purple']];
export function drawSurf(ctx, view, t, riders) {
  const span = view.width + 640;
  for (const [i, [board, seed, suit]] of SURFERS.entries()) {
    const size = 0.72 + i * 0.16, x = (((i * 560 + t * (36 + i * 6) - view.camera * (0.3 + i * 0.12)) % span) + span) % span - 320, y = 306 + i * 24, swell = 0.82 + Math.sin(t * 0.8 + i * 2) * 0.18;
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
    const h = 74 * swell;
    ctx.fillStyle = fade(ctx, 0, -h, 0, 20, '#CDEFF0', '#7CC4D8', '#6BAED0');
    ctx.beginPath(); ctx.moveTo(-250, 20); ctx.bezierCurveTo(-150, 12, -80, -h * 0.92, 14, -h); ctx.bezierCurveTo(62, -h * 1.02, 92, -h * 0.74, 84, -h * 0.44); ctx.bezierCurveTo(66, -h * 0.7, 34, -h * 0.5, 44, -h * 0.16); ctx.bezierCurveTo(54, 8, 100, 18, 172, 20); ctx.closePath(); ctx.fill();
    // Streaks up the face of it, then the foam curling over and boiling along the bottom.
    for (let k = 0; k < 5; k++) line(ctx, 'rgba(255,255,255,0.36)', 2.4, (p) => { p.moveTo(-150 + k * 38, 12); p.quadraticCurveTo(-96 + k * 32, -h * (0.16 + k * 0.08), -44 + k * 18, -h * (0.42 + k * 0.1)); });
    line(ctx, 'rgba(255,255,255,0.92)', 6, (p) => { p.moveTo(-70, -h * 0.72); p.bezierCurveTo(-34, -h * 0.94, -10, -h, 14, -h); p.bezierCurveTo(62, -h * 1.02, 92, -h * 0.74, 84, -h * 0.44); });
    for (let k = 0; k < 8; k++) dot(ctx, 90 + Math.sin(k * 2.4 + t * 5) * 9, -h * 0.46 + k * 5, 5 + Math.sin(t * 6 + k) * 1.6, 'rgba(255,255,255,0.88)');
    for (let k = 0; k < 17; k++) dot(ctx, -200 + k * 23, 19 + Math.sin(k * 1.9 + t * 3) * 2.4, 12 + Math.sin(k * 3.1 + t * 4) * 3, 'rgba(255,255,255,0.85)', 5);
    if (!riders) { ctx.restore(); continue; }
    const sx = -34 + Math.sin(t * 0.9 + i) * 16, sy = -h * 0.42 + Math.sin(t * 1.8 + i) * 3;
    ctx.translate(sx, sy); ctx.rotate(-0.24 + Math.sin(t * 1.4 + i) * 0.06);
    ctx.fillStyle = fade(ctx, 0, -4, 0, 5, lighter(board, 0.4), board); ctx.beginPath(); ctx.moveTo(-42, 1); ctx.quadraticCurveTo(0, -6, 44, -5); ctx.quadraticCurveTo(26, 6, -42, 4); ctx.closePath(); ctx.fill(); rr(ctx, -30, -1.4, 60, 1.6, 0.8, 'rgba(255,255,255,0.75)');
    drawCharacter(ctx, { ...lookFromSeed(seed), top: 'tee', topColour: suit, legs: 'shorts', legColour: 'navy', shoes: 'flat', shoeColour: 'tan', extras: [] }, { x: 0, y: -1, height: 92, facing: 1, pose: { dance: 0.62, phase: t * 1.6 + i, breath: t }, mood: 'glad' });
    ctx.restore();
  }
}

// A palm: a leaning trunk in rings and a crown of long fronds, with its foot at 0, 0.
const LEAN = 28, TALL = 212;
export const CROWN_AT = [LEAN, -TALL];
const trunkAt = (f) => [(1 - f) ** 2 * 0 + 2 * f * (1 - f) * -9 + f * f * LEAN, -(2 * f * (1 - f) * TALL * 0.52 + f * f * TALL)];
export function paintTrunk(c) {
  dot(c, 2, 1, 26, alpha(SHADOW, 0.28), 5);
  for (let k = 0; k <= 22; k++) { const f = k / 22, [x, y] = trunkAt(f), r = 10.5 - f * 4.4; rr(c, x - r, y - 7, r * 2, 11.5, 4.5, fade(c, x - r, 0, x + r, 0, '#EFCFAE', k % 2 ? '#CFA183' : '#C4957C', '#A07A74')); }
  dot(c, -8, 0, 8, '#C9A98E', 4); dot(c, 9, 1, 9, '#BD9A86', 4);
}
export function paintCrown(c, green = ['#5C9C7C', '#83BF86', '#BFE09A']) {
  const frond = (a, long, [dark, middle, light]) => {
    const ex = Math.cos(a) * long, ey = Math.sin(a) * long * 0.62 + 30, mx = Math.cos(a) * long * 0.56, my = Math.sin(a) * long * 0.74 - 22;
    const at = (f) => [2 * f * (1 - f) * mx + f * f * ex, 2 * f * (1 - f) * my + f * f * ey], side = Math.cos(a) < 0 ? -1 : 1;
    for (let k = 1; k <= 20; k++) {
      const f = k / 20, [x, y] = at(f), len = 25 * Math.sin(Math.min(1, f * 1.15 + 0.12) * Math.PI) + 5;
      line(c, k % 3 ? middle : dark, 4.2 - f * 1.6, (p) => { p.moveTo(x, y); p.quadraticCurveTo(x + side * len * 0.35, y + len * 0.4, x + side * len * 0.42, y + len); });
      if (k % 2) line(c, light, 2.6 - f, (p) => { p.moveTo(x, y); p.quadraticCurveTo(x + side * len * 0.45, y - len * 0.16, x + side * len * 0.72, y + len * 0.24); });
    }
    line(c, light, 2.6, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(mx, my, ex, ey); });
  };
  const back = [darker(green[0], 0.18), darker(green[1], 0.16), darker(green[2], 0.12)];
  for (const [a, long] of [[-2.5, 88], [-0.65, 88], [-1.9, 70], [-1.2, 70], [-1.62, 82], [-1.5, 82]]) frond(a, long, back);
  for (const [a, long] of [[-3.3, 90], [0.16, 90], [-2.85, 94], [-0.3, 94], [-2.15, 78], [-1, 78], [-1.75, 64], [-1.36, 64]]) frond(a, long, green);
  for (const [x, y] of [[-8, 7], [7, 9], [-1, 13]]) ball(c, x, y, 6.6, '#C08E6C');
}
export function palm(ctx, x, g, t) {
  sprite(ctx, 'spain-palm-trunk', x - 34, g - TALL - 12, 78, TALL + 22, (c) => { c.translate(34, TALL + 12); paintTrunk(c); });
  ctx.save(); ctx.translate(x + LEAN, g - TALL); ctx.rotate(Math.sin(t * 0.9 + x) * 0.035);
  sprite(ctx, 'spain-palm-crown', -116, -92, 232, 170, (c) => { c.translate(116, 92); paintCrown(c); });
  ctx.restore();
}
// Fairy lights wound round the trunk in winter. x is on screen.
export function palmLights(ctx, x, g, t, lit, bulbs) {
  for (let i = 0; i < 24; i++) {
    const f = 0.05 + i * 0.038, [px, py] = trunkAt(f), bx = x + px + Math.sin(i * 1.25) * (9 - f * 4), by = g + py, bright = 0.55 + 0.45 * Math.sin(t * 2.3 + i * 1.7), colour = bulbs[i % bulbs.length];
    ctx.globalCompositeOperation = 'screen'; halo(ctx, bx, by, 10 + 13 * lit, colour, (0.3 + 0.5 * lit) * bright);
    ctx.globalCompositeOperation = 'source-over'; dot(ctx, bx, by, 2.9, lighter(colour, 0.15 + bright * 0.5));
  }
  if (lit > 0) { ctx.globalCompositeOperation = 'screen'; halo(ctx, x + 10, g - 110, 130, '#FFD9A0', 0.3 * lit); ctx.globalCompositeOperation = 'source-over'; }
}

// The dry sand you walk on, from the waterline of drawSand to the bottom of the screen.
export function nearSand(ctx, view, g, season) {
  const [pale, deep] = SAND[season], period = 960, h = view.height - g + 8;
  strip(ctx, `spain-sand-${season}`, view, { depth: 1, period, top: g - 8, height: h }, (c) => {
    const next = scatter(41), edge = (x) => 6 + Math.sin((x / period) * Math.PI * 6) * 2.6 + Math.sin((x / period) * Math.PI * 14 + 1) * 1.6;
    c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= period; x += 8) c.lineTo(x, edge(x)); c.lineTo(period, h); c.closePath(); c.fillStyle = fade(c, 0, 0, 0, h, lighter(pale, 0.45), pale, mix(pale, deep, 0.7)); c.fill();
    for (let k = 0; k < 6; k++) { c.strokeStyle = k % 2 ? 'rgba(255,255,255,0.5)' : alpha(mix(deep, SHADOW, 0.3), 0.3); c.lineWidth = 2.2; c.beginPath(); for (let x = 0; x <= period; x += 8) c.lineTo(x, 20 + k * 13 + Math.sin((x / period) * Math.PI * 2 * (4 + (k % 3)) + k * 2) * 3.4); c.stroke(); }
    for (let i = 0; i < 150; i++) dot(c, 4 + next() * 950, 12 + next() * (h - 16), 0.9 + next() * 1.1, next() < 0.5 ? 'rgba(255,255,255,0.75)' : alpha(mix(deep, SHADOW, 0.45), 0.36));
    // Somebody's footprints, wandering off.
    for (let i = 0; i < 15; i++) { const x = 130 + i * 25, y = 46 + Math.sin(i * 0.5) * 8 + (i % 2) * 7; c.save(); c.translate(x, y); c.rotate(0.15); dot(c, 0, 0, 5.4, alpha(mix(deep, SHADOW, 0.4), 0.34), 2.4); dot(c, 7, -0.4, 1.9, alpha(mix(deep, SHADOW, 0.4), 0.34), 1.4); c.restore(); }
    for (const [x, y, colour] of [[70, 66, '#F7A98C'], [612, 34, '#FFFFFF'], [700, 72, '#F9C6BC'], [828, 48, '#F7A98C'], [905, 78, '#DCCDF0'], [540, 80, '#FFFFFF']]) {
      if (colour === '#F7A98C') { star(c, x + 1, y + 2, 8, alpha(SHADOW, 0.24)); star(c, x, y, 8, colour); }
      else { dot(c, x + 1, y + 2, 6, alpha(SHADOW, 0.24), 4); dot(c, x, y, 6, colour, 5); for (const d of [-0.5, 0, 0.5]) line(c, alpha(SHADOW, 0.24), 0.9, (p) => { p.moveTo(x, y + 4); p.lineTo(x + d * 6, y - 3); }); }
    }
    if (season === 'autumn') for (let i = 0; i < 26; i++) { c.fillStyle = LOOK.autumn.leaf[i % 3]; c.beginPath(); c.ellipse(20 + next() * 920, 18 + next() * (h - 26), 5, 2.4, next() * 3, 0, Math.PI * 2); c.fill(); }
  });
}

// The square: warm slabs with a pattern of blue and yellow tiles let into them.
export function plaza(ctx, view, g, season) {
  const low = view.height - g, period = 960, L = LOOK[season], stone = mix(L.path, '#F2C9A4', 0.4);
  strip(ctx, `spain-plaza-${season}`, view, { depth: 1, period, top: g - 6, height: low + 6 }, (c) => {
    const next = scatter(53); c.translate(0, 6);
    c.fillStyle = fade(c, 0, -6, 0, low, darker(stone, 0.1), stone, lighter(stone, 0.4)); c.fillRect(0, -6, period, low + 6);
    let y = 8;
    for (let row = 0; y < low; row++) {
      const h = 15 + row * 5, w = 60;
      for (let i = 0; i < period / w; i++) {
        const x = i * w; rr(c, x + 1.4, y, w - 2.8, h - 2.4, 5, next() < 0.5 ? 'rgba(255,251,242,0.42)' : alpha('#DB9A78', 0.15));
        if (row % 2 === 0) { const mx = x + w / 2, my = y + h / 2 - 1; c.fillStyle = i % 2 ? '#8FBFE4' : '#F6CE7C'; c.beginPath(); c.moveTo(mx, my - h * 0.32); c.lineTo(mx + 13, my); c.lineTo(mx, my + h * 0.32); c.lineTo(mx - 13, my); c.closePath(); c.fill(); dot(c, mx, my, 3.4, '#FFFDF6', 2); }
      }
      y += h;
    }
    c.fillStyle = fade(c, 0, -6, 0, 7, '#FFFBF2', '#E6D2CC'); c.fillRect(0, -5, period, 10); for (let x = 0; x < period; x += 48) rr(c, x, -5, 1.4, 10, 0.7, alpha(SHADOW, 0.18));
    const bits = { spring: 70, autumn: 74 }[season] ?? 0;
    for (let i = 0; i < bits; i++) { const big = season === 'autumn' ? 5.4 : 3; c.fillStyle = season === 'spring' && i % 2 ? '#FFFFFF' : L.leaf[i % 3]; c.beginPath(); c.ellipse(10 + next() * 940, 8 + next() * (low - 14), big, big * 0.5, next() * 3, 0, Math.PI * 2); c.fill(); }
  });
}
