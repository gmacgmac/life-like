// The land behind the park (D144): hills, a line of trees, the lawn with its pond and bandstand,
// and the path you walk along. On the pond, ducks in the warm seasons and skaters in winter.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';
import { LOOK, drawHills, leafBall, flowerBed, halo, lampsLit, snowCap } from './scenery.js';

const LAWN = 344, FAR = 0.7, PONDS = [560, 1500], BANDSTAND = 1060, POND_Y = 392;
const POND = { rx: 178, ry: 19 };

export function drawParkland(ctx, view, ground, { season, time, shower, t }) {
  const L = LOOK[season], cam = view.camera;
  drawHills(ctx, view, ground - 46, season);
  strip(ctx, `treeline-${season}`, view, { depth: 0.42, period: 1200, top: LAWN - 96, height: 112 }, (c) => {
    const next = scatter(61), leaf = (L.snow ? ['#9FBFBC', '#C3D6D8', '#FFFFFF'] : L.leaf).map((k) => mix(k, L.sky[2], 0.3));
    for (let i = 0; i < 30; i++) {
      const x = 32 + (i / 30) * 1150 + next() * 14, r = 19 + next() * 15, y = 94 - r * 0.9 - next() * 20;
      rr(c, x - 3, y, 6, 112 - y, 2, mix('#A8806E', L.sky[2], 0.35));
      leafBall(c, x, y, r, leaf, next, 26);
    }
  });
  strip(ctx, `lawn-${season}`, view, { depth: FAR, period: 1200, top: LAWN - 14, height: ground - LAWN + 16 }, (c) => {
    const next = scatter(62), h = ground - LAWN + 16, grass = mix(L.grass, '#7CC98A', L.snow ? 0 : 0.12);
    c.fillStyle = fade(c, 0, 0, 0, h, mix(grass, L.sky[2], 0.42), grass, darker(grass, 0.04));
    c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= 1200; x += 10) c.lineTo(x, 10 + Math.sin((x / 1200) * Math.PI * 4) * 6 + Math.sin((x / 1200) * Math.PI * 10) * 2); c.lineTo(1200, h); c.closePath(); c.fill();
    // Light and shade lying over the grass, and flowers scattered in it.
    for (let i = 0; i < 70; i++) dot(c, 50 + next() * 1100, 26 + next() * 84, 14 + next() * 34, next() < 0.55 ? 'rgba(255,255,255,0.15)' : alpha(mix(L.grass, L.snow ? SHADOW : '#4F9A6A', 0.5), L.snow ? 0.1 : 0.15), 2 + next() * 3);
    if (!L.snow) for (let i = 0; i < 150; i++) { const y = 24 + next() * 88; dot(c, 5 + next() * 1190, y, 0.8 + (y / h) * 1.5, season === 'autumn' ? L.leaf[i % 3] : L.blooms[i % L.blooms.length], 0.7 + (y / h)); }
  });
  bandstand(ctx, BANDSTAND - cam * FAR, season);
  for (const [i, px] of PONDS.entries()) pond(ctx, px - cam * FAR, i, { season, time, shower, t });
}

function pond(ctx, x, i, { season, time, shower, t }) {
  if (x < -POND.rx - 60 || x > 1200) return;
  const { rx, ry } = POND, ice = season === 'winter', L = LOOK[season];
  sprite(ctx, `pond-${season}`, x - rx - 24, POND_Y - 44, rx * 2 + 48, 80, (c) => {
    c.translate(rx + 24, 44);
    const next = scatter(63);
    dot(c, 0, 1, rx + 8, ice ? '#FFFFFF' : mix(L.grass, '#B9A07E', 0.55), ry + 5);
    dot(c, 0, 2, rx, fade(c, 0, -ry, 0, ry, ...(ice ? ['#E6F1FA', '#C9DDF2'] : ['#B9E0F4', '#7DBDE2'])), ry);
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineCap = 'round';
    if (ice) for (let k = 0; k < 12; k++) { const px = next() * 260 - 130, py = next() * 20 - 8; c.lineWidth = 1.1; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 20, py - 4, px + 38, py + 1); c.stroke(); }
    if (season === 'summer') for (const [px, py] of [[-112, 7], [-94, 11], [104, 9], [122, 4]]) { dot(c, px, py, 8, '#7FC08A', 2.8); dot(c, px + 2, py - 2.4, 3, '#F9B4C8', 2); dot(c, px + 2, py - 3, 1.3, '#FFE08A'); }
    if (season === 'autumn') for (let k = 0; k < 14; k++) { c.fillStyle = L.leaf[k % 3]; c.beginPath(); c.ellipse(next() * 270 - 135, next() * 20 - 7, 4, 1.7, next(), 0, Math.PI * 2); c.fill(); }
    // Reeds at each end, standing on the bank.
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) {
      const px = s * (rx - 12 + k * 3.4), tall = 16 + next() * 20, py = 4 + next() * 5;
      c.strokeStyle = ice ? '#C9B79E' : mix(L.grass, '#5F9A62', 0.7); c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px, py - tall * 0.6, px + s * 4, py - tall); c.stroke();
      if (k % 3 === 0) rr(c, px + s * 4 - 2, py - tall - 7, 4, 10, 2, '#A97C66');
    }
  });
  if (ice) {
    if (lampsLit(time) > 0.9) return;
    for (const [k, seed] of [[0, 52], [1, 61]]) {
      const a = t * 0.5 + k * Math.PI + i, px = x + Math.sin(a) * rx * 0.62, py = POND_Y + 2 + Math.cos(a) * ry * 0.45;
      dot(ctx, px, py + 1, 11, alpha(SHADOW, 0.25), 2);
      drawCharacter(ctx, lookFromSeed(seed), { x: px, y: py + 1, height: 66, facing: Math.cos(a) > 0 ? 1 : -1, pose: { phase: t * 2.2 + k, walk: 0.7, breath: t } });
    }
    return;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath();
  for (let k = 0; k < 7; k++) { const px = x - 116 + k * 36 + Math.sin(t * 0.8 + k) * 6, py = POND_Y - 6 + (k % 3) * 7; ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 10, py - 2.4, px + 20, py); } ctx.stroke();
  if (shower > 0) for (let k = 0; k < 6; k++) { const p = (t * 1.2 + k * 0.29) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - p) * shower})`; ctx.beginPath(); ctx.ellipse(x - 110 + k * 44, POND_Y - 3 + (k % 2) * 8, 12 * p, 2.6 * p, 0, 0, Math.PI * 2); ctx.stroke(); }
  // A duck swims up and down, with her ducklings behind her in spring.
  const swim = (late) => ({ x: x + Math.sin((t - late) * 0.24 + i * 2) * 104, dir: Math.cos((t - late) * 0.24 + i * 2) > 0 ? 1 : -1 });
  if (season === 'spring') for (let k = 4; k > 0; k--) { const d = swim(0.55 + k * 0.62); duck(ctx, d.x, POND_Y + 4 + Math.sin(t * 3 + k) * 0.7, d.dir, 0.5, true); }
  const d = swim(0); duck(ctx, d.x, POND_Y + 4 + Math.sin(t * 2) * 0.8, d.dir, 1, false);
  if (season !== 'spring') { const e = swim(2.6); duck(ctx, e.x, POND_Y - 2 + Math.sin(t * 2.2 + 1) * 0.8, e.dir, 0.86, false, '#FFFFFF'); }
}

export function duck(ctx, x, y, dir, size, baby, coat = '#D9B79C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * size, size);
  sprite(ctx, `duck-${baby}-${coat}`, -22, -26, 46, 32, (c) => {
    c.translate(22, 26);
    const body = baby ? '#FFDF7A' : coat, head = baby ? '#FFE48E' : coat === '#FFFFFF' ? '#FFFFFF' : '#6DB08E';
    dot(c, 0, 1, 18, 'rgba(255,255,255,0.6)', 3);
    c.fillStyle = fade(c, 0, -13, 0, 1, lighter(body, 0.3), darker(body, 0.12)); c.beginPath(); c.moveTo(-19, -12); c.quadraticCurveTo(-14, 1, 0, 1); c.quadraticCurveTo(14, 1, 14, -7); c.quadraticCurveTo(10, -12, 2, -11); c.quadraticCurveTo(-8, -13, -19, -12); c.fill();
    c.fillStyle = darker(body, 0.1); c.beginPath(); c.ellipse(-3, -7, 8, 4, -0.1, 0, Math.PI * 2); c.fill();
    ball(c, 11, -16, baby ? 7.5 : 6.4, head); if (!baby && coat !== '#FFFFFF') rr(c, 7, -11, 8, 2, 1, '#FFFFFF');
    c.fillStyle = '#F5A94E'; c.beginPath(); c.moveTo(16, -17); c.quadraticCurveTo(23, -16, 23, -14); c.lineTo(16, -13); c.closePath(); c.fill(); dot(c, 13, -17.4, 1.2, '#4A3F5C');
  }, 3);
  ctx.restore();
}

function bandstand(ctx, x, season) {
  if (x < -110 || x > 1100) return;
  sprite(ctx, `bandstand-${season}`, x - 84, LAWN - 88, 168, 124, (c) => {
    c.translate(84, 118);
    dot(c, 0, 0, 74, alpha(SHADOW, 0.24), 6);
    rr(c, -66, -14, 132, 14, 4, fade(c, 0, -14, 0, 0, '#FFF6EA', '#D9C7CC')); for (const s of [0, 1]) rr(c, -18 + s * 4, -7 * (1 - s) - 7, 36 - s * 8, 7, 2, '#EBDCD8');
    for (const px of [-50, 50]) rr(c, px - 2, -62, 4, 50, 1.5, '#D9CFE4');
    c.strokeStyle = '#EFE8F2'; c.lineWidth = 1.6; c.beginPath(); for (let px = -58; px < 60; px += 8) if (Math.abs(px) > 18) { c.moveTo(px, -30); c.lineTo(px, -14); } c.stroke(); for (const s of [-1, 1]) rr(c, s > 0 ? 18 : -60, -32, 42, 3, 1.5, '#FFFFFF');
    for (const px of [-60, -20, 20, 60]) rr(c, px - 2.6, -64, 5.2, 52, 2, fade(c, px - 3, 0, px + 3, 0, '#FFFFFF', '#CFC2DA'));
    c.fillStyle = fade(c, -70, 0, 70, 0, '#A9DCCB', '#7DBFA9', '#5F9F92'); c.beginPath(); c.moveTo(-74, -62); c.quadraticCurveTo(-46, -76, -28, -92); c.quadraticCurveTo(-8, -104, 0, -110); c.quadraticCurveTo(8, -104, 28, -92); c.quadraticCurveTo(46, -76, 74, -62); c.closePath(); c.fill();
    for (let k = 0; k < 10; k++) { c.fillStyle = k % 2 ? '#FFFBF4' : '#8FCBB6'; c.beginPath(); c.arc(-66.6 + k * 14.8, -62, 7.4, 0, Math.PI); c.fill(); }
    dot(c, 0, -112, 3.6, '#F6C75A'); if (LOOK[season].snow) snowCap(c, -62, -70, 124, 9, 14);
  });
}

// Lamplight in the bandstand after dark.
export function parklandGlow(ctx, view, t, time) {
  const lit = lampsLit(time);
  if (lit > 0) halo(ctx, BANDSTAND - view.camera * FAR, LAWN - 22, 70, '#FFC77E', 0.42 * lit);
}

// The path: soft pinkish gravel with grass growing over its edges, and grass again in front.
export function parkPath(ctx, view, ground, { season, shower, t }) {
  const period = 960, low = view.height - ground;
  strip(ctx, `park-path-${season}`, view, { depth: 1, period, top: ground - 22, height: low + 22 }, (c) => {
    const L = LOOK[season], next = scatter(64);
    c.translate(0, 22);
    c.fillStyle = fade(c, 0, 0, 0, 40, darker(L.path, 0.07), L.path, lighter(L.path, 0.3)); c.fillRect(0, -2, period, 46);
    for (let i = 0; i < 150; i++) dot(c, 4 + next() * 952, 6 + next() * 30, 0.9 + next() * 1.3, next() < 0.5 ? 'rgba(255,255,255,0.6)' : alpha(SHADOW, 0.17), 0.8 + next() * 0.6);
    // Grass over both edges. It ends as it begins, so the strips join up.
    const edge = (x, k) => Math.sin((x / period) * Math.PI * 8 + k) * 1.6 + Math.sin((x / period) * Math.PI * 22 + k) * 1.1;
    c.fillStyle = fade(c, 0, -14, 0, 6, L.grass, darker(L.grass, L.snow ? 0.02 : 0.08)); c.beginPath(); c.moveTo(0, -12); for (let x = 0; x <= period; x += 6) c.lineTo(x, -12 + edge(x, 1)); for (let x = period; x >= 0; x -= 6) c.lineTo(x, 3 + edge(x, 2)); c.closePath(); c.fill();
    c.fillStyle = fade(c, 0, 38, 0, low, lighter(L.grass, 0.14), mix(L.grass, L.snow ? '#CFCBE8' : '#5FA36E', 0.3)); c.beginPath(); c.moveTo(0, low); for (let x = 0; x <= period; x += 6) c.lineTo(x, 39 + edge(x, 3)); c.lineTo(period, low); c.closePath(); c.fill();
    for (let i = 0; i < 26; i++) dot(c, 40 + next() * 880, 54 + next() * 26, 18 + next() * 26, next() < 0.5 ? 'rgba(255,255,255,0.15)' : alpha(L.snow ? SHADOW : '#4F9A6A', 0.12), 2.4 + next() * 2.4);
    if (L.snow) { for (let i = 0; i < 14; i++) dot(c, 50 + next() * 860, 12 + next() * 18, 22 + next() * 28, 'rgba(255,255,255,0.62)', 3 + next() * 2); return; }
    for (const [y, n, tall] of [[3, 190, 7], [42, 170, 8], [70, 80, 11]]) for (let i = 0; i < n; i++) { const x = 4 + next() * 950, h = tall * (0.5 + next() * 0.7); c.strokeStyle = mix(L.grass, '#4F9A6A', 0.15 + next() * 0.4); c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 1); c.quadraticCurveTo(x, y - h * 0.6, x + next() * 5 - 2.5, y - h); c.stroke(); }
    const bits = { spring: 60, summer: 34, autumn: 130 }[season];
    for (let i = 0; i < bits; i++) {
      const x = 8 + next() * 944, y = season === 'summer' ? 46 + next() * 36 : -8 + next() * (low - 2);
      if (season === 'summer') { for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * 2.2, y + Math.sin(k * 1.257) * 1.6, 1.5, '#FFFFFF'); dot(c, x, y, 1.3, '#FFD04D'); continue; }
      c.fillStyle = L.leaf[Math.floor(next() * 3)]; c.beginPath(); c.ellipse(x, y, season === 'autumn' ? 5.4 : 3, season === 'autumn' ? 2.6 : 1.7, next() * 3, 0, Math.PI * 2); c.fill();
    }
    for (const x of [120, 470, 800]) flowerBed(c, x, -2, 74, season, x);
  });
  if (shower > 0) for (let i = 0; i < 5; i++) { const span = view.width + 240, x = (((i * 257 - view.camera) % span) + span) % span - 120; dot(ctx, x, ground + 22, 30, `rgba(196,220,244,${0.7 * shower})`, 4.6); const p = (t * 1.3 + i * 0.37) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - p) * shower})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, ground + 22, 22 * p, 3.4 * p, 0, 0, Math.PI * 2); ctx.stroke(); }
}
