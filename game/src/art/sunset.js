// France, where it is always sunset (D127), with a sunset of its own for each season (D152): pink
// and purple in winter, peach in spring, golden in summer, deep orange in autumn. The clock never
// changes this sky, so the light, the lamps and the windows all use SUNSET_TIME instead of the time.

import { LOOK, halo } from './scenery.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, fade, sprite, strip, scatter } from './paint.js';

// Early enough that the lamps glow without hiding the sky's own colours.
export const SUNSET_TIME = 17.6 * 60, SUN_DOWN = 340;
// `sky` runs from the top down to the hills, `light` falls on everything, `far` and `near` are the
// hills, and `big` is the size of the sun.
export const SUNSET = {
  winter: { sky: ['#8F8ADB', '#DDA0DC', '#FFCBD6'], sun: '#FFF0EA', glow: '#FFC4DA', light: '#F6DDF2', far: '#C3AFDD', near: '#E4DBF2', big: 50 },
  spring: { sky: ['#A3BBF0', '#FFC9BE', '#FFE8C8'], sun: '#FFF8DC', glow: '#FFD9B0', light: '#FFE9DE', far: '#D3BEDB', near: '#C4D8B4', big: 54 },
  summer: { sky: ['#99A5EA', '#FFC296', '#FFE89C'], sun: '#FFFAD2', glow: '#FFDF86', light: '#FFEBC8', far: '#D9B4B8', near: '#DFCF8E', big: 68 },
  autumn: { sky: ['#9478C0', '#F68E6C', '#FFC26A'], sun: '#FFE9A8', glow: '#FFAA58', light: '#FFD9B6', far: '#C796AC', near: '#E2AE7A', big: 60 },
};
// In the rgb form the light layers read.
export const sunsetLight = (season) => mix(SUNSET[season].light, '#FFFFFF', 0);

// `sunX` moves the sun, for a window that would miss it.
export function drawSunset(ctx, view, { season, t, sunX = view.width * 0.64 }) {
  const S = SUNSET[season], x = sunX, y = SUN_DOWN - S.big * 0.46;
  ctx.fillStyle = fade(ctx, 0, 0, 0, SUN_DOWN, ...S.sky); ctx.fillRect(0, 0, view.width, SUN_DOWN + 40);
  // The first stars, high up.
  const next = scatter(17);
  for (let i = 0; i < 30; i++) { ctx.globalAlpha = Math.max(0, 0.35 + 0.35 * Math.sin(t * (0.6 + next()) + i)); dot(ctx, next() * view.width, next() * 92, 0.6 + next(), '#FFFFFF'); }
  ctx.globalAlpha = 1;
  // Long soft beams, turning so slowly you hardly see it.
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.06 + i * 0.11) + Math.sin(t * 0.07 + i) * 0.03, wide = 0.045 + (i % 3) * 0.014;
    ctx.fillStyle = fade(ctx, 0, 0, Math.cos(a) * 460, Math.sin(a) * 460, alpha(S.sun, 0.26), alpha(S.sun, 0));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - wide) * 470, Math.sin(a - wide) * 470); ctx.lineTo(Math.cos(a + wide) * 470, Math.sin(a + wide) * 470); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  halo(ctx, x, y, 330, S.glow, 0.85); halo(ctx, x, y, S.big * 2, lighter(S.sun, 0.4), 0.9);
  dot(ctx, x, y, S.big, fade(ctx, 0, y - S.big, 0, y + S.big, lighter(S.sun, 0.6), S.sun, mix(S.sun, S.glow, 0.7)));
  streaks(ctx, view, season, t);
}

// Long clouds, lilac on top and lit from underneath, some of them crossing the sun.
function streaks(ctx, view, season, t) {
  const S = SUNSET[season], span = view.width + 520;
  for (const [i, [at, y, size]] of [[60, 76, 1], [420, 128, 0.8], [800, 54, 0.7], [1120, 178, 0.95], [640, 226, 0.6], [250, 262, 0.72]].entries()) {
    const x = (((at + t * (2 + size * 2) - view.camera * 0.03 * size) % span) + span) % span - 380;
    ctx.globalAlpha = 0.9 - i * 0.05;
    sprite(ctx, `sunset-cloud-${season}-${i % 3}`, x, y - 34 * size, 360 * size, 72 * size, (c) => {
      const next = scatter(i % 3 + 91); c.scale(size, size);
      const puffs = Array.from({ length: 15 }, (_, k) => { const f = k / 14, up = Math.sin(f * Math.PI); return [22 + f * 316, 42 - up * (4 + next() * 13), 10 + up * (18 + next() * 16), 4 + up * (6 + next() * 7)]; });
      for (const [px, py, w, h] of puffs) dot(c, px, py - 3, w, mix(S.sky[0], S.sky[1], 0.55), h);
      for (const [px, py, w, h] of puffs) dot(c, px + 2, py, w * 0.96, mix(S.sky[1], '#FFFFFF', 0.3), h * 0.9);
      for (const [px, py, w, h] of puffs) dot(c, px + 3, py + 3.4, w * 0.8, mix(S.glow, '#FFFFFF', 0.42), h * 0.5);
    }, 2);
  }
  ctx.globalAlpha = 1;
}

// The hills, each a paler step into the sunset, with hedges and little round trees along them.
// `between` draws what stands between the far hills and the near ones.
export function drawPlains(ctx, view, ground, season, between) {
  const S = SUNSET[season], L = LOOK[season], top = SUN_DOWN - 60, h = ground - top + 6;
  strip(ctx, `france-hills-${season}`, view, { depth: 0.16, period: 1280, top, height: h }, (c) => {
    const next = scatter(71), y = (x) => 46 - Math.sin((x / 1280) * Math.PI * 4 + 1) * 15 - Math.sin((x / 1280) * Math.PI * 10) * 5;
    c.fillStyle = fade(c, 0, 20, 0, h, mix(S.far, S.sky[2], 0.35), S.far); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= 1280; x += 8) c.lineTo(x, y(x)); c.lineTo(1280, h); c.closePath(); c.fill();
    for (let i = 0; i < 44; i++) { const x = 16 + next() * 1248, r = 3 + next() * 5; dot(c, x, y(x) + 2, r, alpha(darker(S.far, 0.2), 0.6), r * 1.1); }
  });
  between?.();
  strip(ctx, `france-plains-${season}`, view, { depth: 0.5, period: 1440, top: top + 40, height: h - 40 }, (c) => {
    const next = scatter(83), high = h - 40, y = (x) => 40 - Math.sin((x / 1440) * Math.PI * 4) * 12 - Math.sin((x / 1440) * Math.PI * 8 + 1) * 5, grass = mix(S.near, L.grass, 0.35);
    c.fillStyle = fade(c, 0, 20, 0, high, mix(S.near, S.sky[2], 0.3), grass); c.beginPath(); c.moveTo(0, high); for (let x = 0; x <= 1440; x += 8) c.lineTo(x, y(x)); c.lineTo(1440, high); c.closePath(); c.fill(); c.save(); c.clip();
    // Fields in stripes, going away from you.
    for (const [x, w, colour] of [[120, 210, '#F3DE96'], [520, 250, '#B584F2'], [900, 190, '#F6C9A8'], [1160, 220, '#D8E2A0']]) {
      c.fillStyle = alpha(L.snow ? mix(colour, '#FFFFFF', 0.72) : colour, 0.6); c.beginPath(); c.moveTo(x, y(x) + 14); c.lineTo(x + w * 0.62, y(x + w * 0.6) + 12); c.lineTo(x + w, high); c.lineTo(x - w * 0.3, high); c.closePath(); c.fill();
      for (let k = 0; k < 9; k++) { c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + (w * 0.62 * k) / 8, y(x) + 13); c.lineTo(x - w * 0.3 + (w * 1.3 * k) / 8, high); c.stroke(); }
    }
    c.restore();
    for (let i = 0; i < 26; i++) { const x = 24 + next() * 1390, r = 6 + next() * 7, leaf = mix(L.leaf[1], S.near, 0.35); dot(c, x + 2, y(x) + 5, r * 1.1, alpha(SHADOW, 0.18), 3); dot(c, x, y(x) - r * 0.3, r, darker(leaf, 0.12)); dot(c, x + r * 0.25, y(x) - r * 0.55, r * 0.7, lighter(leaf, 0.25)); if (L.snow) dot(c, x, y(x) - r * 0.95, r * 0.7, '#FFFFFF', r * 0.35); }
  });
}

// Paris on the horizon: its roofs, the domes on the hill and the tower, all in the haze. `x` is the
// foot of the tower. Its little lights are drawn each frame by `parisTwinkles`.
export function drawFarParis(ctx, x, season) {
  const S = SUNSET[season], g = SUN_DOWN + 6;
  sprite(ctx, `far-paris-${season}`, x - 50, g - 146, 420, 150, (c) => {
    c.translate(50, 146);
    const haze = (f) => mix(mix(S.sky[0], SHADOW, 0.35), S.sky[2], f), next = scatter(12);
    dot(c, 236, 0, 74, haze(0.5), 34); c.fillStyle = haze(0.36);
    for (const [dx, r, up] of [[236, 11, 46], [216, 6, 36], [256, 6, 36]]) { c.beginPath(); c.arc(dx, -up, r, Math.PI, 0); c.fill(); rr(c, dx - r, -up, r * 2, 14, 0, haze(0.36)); rr(c, dx - 0.8, -up - r - 6, 1.6, 8, 0.8, haze(0.36)); }
    for (let k = 0; k < 24; k++) { const w = 13 + next() * 8, h = 12 + next() * 20, rx = 36 + k * 14; rr(c, rx, -h, w, h + 4, [4, 4, 0, 0], haze(0.18 + next() * 0.16)); if (S === SUNSET.winter) rr(c, rx, -h, w, 2.6, 1.3, 'rgba(255,255,255,0.75)'); }
    c.fillStyle = haze(0.08); c.beginPath(); c.moveTo(-31, 2); c.quadraticCurveTo(-9, -48, -4, -104); c.lineTo(-1, -136); c.lineTo(1, -136); c.lineTo(4, -104); c.quadraticCurveTo(9, -48, 31, 2); c.lineTo(18, 2); c.quadraticCurveTo(0, -36, -18, 2); c.closePath(); c.fill();
    rr(c, -19, -37, 38, 4, 2, haze(0.02)); rr(c, -10, -74, 20, 3.4, 1.7, haze(0.02));
  });
}
export function parisTwinkles(ctx, x, t, strength) {
  const g = SUN_DOWN + 6, next = scatter(12);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i++) { const on = strength * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7)); if (i < 12) { const f = i / 12; halo(ctx, x + (i % 2 ? 1 : -1) * 15 * (1 - f) ** 1.5, g - 6 - f * 122, 7, '#FFE9A0', on); } else halo(ctx, x + 44 + next() * 320, g - 5 - next() * 13, 6, '#FFD98A', on * 0.9); }
  ctx.restore();
}
