// The hills round the square in Italy (D150): blue mountains a long way off, then rolling hills
// with cypress trees, farmhouses and vines, changing with the seasons. In winter only the far
// mountains have snow on them, and just a dusting.

import { alpha, mix, lighter, darker, scatter, rr, dot, fade, strip } from './paint.js';
import { LOOK, leafBall } from './scenery.js';

const HILLS = {
  mild: { far: '#B9C6DE', near: ['#BFD0C0', '#A9C5A2', '#94B78E'], vine: '#8E8FA0' },
  spring: { far: '#BCCFE4', near: ['#CBE5CB', '#B3DEA2', '#98CF8E'], vine: '#7FBF7C' },
  summer: { far: '#B8CDE2', near: ['#DCE3B4', '#C6D98F', '#A9CB7E'], vine: '#7DB46A' },
  autumn: { far: '#CBC6DA', near: ['#F0D9AE', '#EBC27E', '#DDA765'], vine: '#C9703F' },
};

// A tall, thin cypress standing at x, y.
export function cypress(c, x, y, tall, colour = '#5E9176') {
  const w = tall * 0.13;
  c.fillStyle = fade(c, x - w, 0, x + w, 0, lighter(colour, 0.3), colour, darker(colour, 0.25));
  c.beginPath(); c.moveTo(x, y - tall); c.bezierCurveTo(x + w * 1.1, y - tall * 0.62, x + w * 1.5, y - tall * 0.2, x + w * 0.5, y); c.lineTo(x - w * 0.5, y); c.bezierCurveTo(x - w * 1.5, y - tall * 0.2, x - w * 1.1, y - tall * 0.62, x, y - tall); c.closePath(); c.fill();
  const next = scatter(Math.round(tall * 7 + x));
  for (let i = 0; i < tall / 4; i++) { const f = next(), half = w * (0.25 + 0.8 * f); c.fillStyle = alpha(next() < 0.5 ? lighter(colour, 0.45) : darker(colour, 0.3), 0.4); c.beginPath(); c.ellipse(x - half + next() * half * 1.7, y - tall * (1 - f) * 0.94 - 2, 1 + tall * 0.012, 2 + tall * 0.03, 0, 0, Math.PI * 2); c.fill(); }
}

function farmhouse(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -20, -20, 40, 21, 2, fade(c, -20, 0, 20, 0, '#FBE6C6', '#EFCBA0')); rr(c, 14, -34, 14, 35, 2, '#F2D2A8');
  c.fillStyle = '#D98F70'; c.lineJoin = 'round'; c.strokeStyle = '#D98F70'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-23, -20); c.lineTo(-14, -29); c.lineTo(12, -29); c.lineTo(15, -20); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(12, -34); c.lineTo(21, -41); c.lineTo(30, -34); c.closePath(); c.fill(); c.stroke();
  for (const [wx, wy] of [[-14, -14], [-3, -14], [18, -28]]) rr(c, wx, wy, 5, 6.5, 1.5, '#8E9CB8');
  rr(c, 6, -11, 6, 12, [3, 3, 0, 0], '#B98872');
  c.restore();
}

export function drawItalianHills(ctx, view, ground, season) {
  const H = HILLS[season], L = LOOK[season], haze = L.sky[2];
  strip(ctx, `italy-far-${season}`, view, { depth: 0.08, period: 1280, top: ground - 290, height: 200 }, (c) => {
    const peak = (x) => 96 - Math.sin((x / 1280) * Math.PI * 4 + 0.6) * 34 - Math.sin((x / 1280) * Math.PI * 10) * 16 - Math.sin((x / 1280) * Math.PI * 22 + 1) * 5;
    c.fillStyle = fade(c, 0, 40, 0, 200, mix(H.far, L.sky[1], 0.2), mix(H.far, L.sky[1], 0.6));
    c.beginPath(); c.moveTo(0, 200); for (let x = 0; x <= 1280; x += 8) c.lineTo(x, peak(x)); c.lineTo(1280, 200); c.closePath(); c.fill();
    if (season !== 'mild') return;
    // The dusting: only on the very tops, and thin enough to see through.
    c.save(); c.clip();
    const next = scatter(71);
    for (let x = 0; x < 1280; x += 6) { const y = peak(x); const deep = (80 - y) * 0.55; for (let k = 0; k < 5 && deep > 0; k++) { const f = next(); dot(c, x + next() * 6, y + f * deep, 3 + next() * 4, `rgba(255,255,255,${0.6 * (1 - f)})`, 1.4 + next() * 1.8); } }
    c.restore();
  });
  strip(ctx, `italy-near-${season}`, view, { depth: 0.24, period: 1440, top: ground - 210, height: 212 }, (c) => {
    const next = scatter(72);
    H.near.forEach((colour, k) => {
      const y = (x) => 62 + k * 40 - Math.sin((x / 1440) * Math.PI * (4 + k * 2) + k * 1.9) * (27 - k * 4) - Math.sin((x / 1440) * Math.PI * 12 + k) * 4;
      const near = mix(colour, haze, 0.3 - k * 0.14);
      c.fillStyle = fade(c, 0, 30 + k * 40, 0, 212, lighter(near, 0.35), near, darker(near, 0.06));
      c.beginPath(); c.moveTo(0, 212); for (let x = 0; x <= 1440; x += 8) c.lineTo(x, y(x)); c.lineTo(1440, 212); c.closePath(); c.fill();
      c.save(); c.clip();
      if (k === 1) for (const at of [90, 560, 1060]) vines(c, at, y, season, next);
      if (k && season === 'summer') for (const at of k === 1 ? [300, 860, 1280] : [40, 330, 700, 980, 1250]) sunflowers(c, at, y, next, k);
      if (k === 2 && season !== 'summer') for (const at of [300, 800, 1240]) meadow(c, at, y, L, next, season);
      c.restore();
      // Cypress trees in little rows, and a farmhouse at the end of one of them.
      for (const [at, n] of [[[230, 5], [900, 4], [1290, 3]], [[420, 4], [780, 5]], [[120, 3], [640, 3], [1130, 4]]][k]) {
        for (let i = 0; i < n; i++) { const x = at + i * (17 + k * 5); cypress(c, x, y(x) + 5, 26 + k * 15 + next() * 12, mix('#5E9176', haze, 0.42 - k * 0.15)); }
        if (at === 230 || at === 780 || at === 1130) { const x = at + n * (17 + k * 5) + 26; farmhouse(c, x, y(x) + 4, 0.7 + k * 0.28); }
      }
      for (let i = 0; i < 12; i++) { const x = 20 + next() * 1400, r = 5 + k * 3 + next() * 5; leafBall(c, x, y(x) + 2, r, (season === 'autumn' ? L.leaf : ['#7FA886', '#9CC29A', '#C6DDB4']).map((l) => mix(l, haze, 0.32 - k * 0.12)), next, 10); }
    });
    c.fillStyle = fade(c, 0, 110, 0, 212, alpha(haze, 0), alpha(haze, 0.45)); c.fillRect(0, 110, 1440, 102);
  });
}

// Rows of vines following the hill.
function vines(c, at, y, season, next) {
  for (let row = 0; row < 6; row++) for (let i = 0; i < 26; i++) {
    const x = at + i * 7 + row * 5; if (x > 1430) continue;
    dot(c, x, y(x) + 13 + row * 7.5, 2.7, alpha(i % 3 ? HILLS[season].vine : lighter(HILLS[season].vine, 0.4), 0.75), 2.1);
    if (season === 'autumn' && next() < 0.2) dot(c, x + 2, y(x) + 15 + row * 7.5, 1.3, '#8E6FB4');
  }
}
function sunflowers(c, at, y, next, k) {
  for (let row = 0; row < 9; row++) for (let i = 0; i < 25; i++) {
    const x = at + i * (5.5 + k * 1.6) + (row % 2) * 4, py = y(x) + 6 + row * (4 + k * 1.6), r = 1 + k * 0.75 + row * 0.16;
    if (x > 1434) continue;
    dot(c, x, py + 2.6, r * 1.5, '#8FBF6E', r * 1.3); dot(c, x + next(), py, r * 1.3, next() < 0.75 ? '#FFCE45' : '#FFE07A'); dot(c, x + 0.4, py, r * 0.5, '#A8704A');
  }
}
function meadow(c, at, y, L, next, season) {
  for (let i = 0; i < (season === 'spring' ? 130 : 46); i++) { const x = at + next() * 190; dot(c, x, y(x) + 10 + next() * 46, 1.2 + next() * 1.3, alpha(L.blooms[Math.floor(next() * L.blooms.length)], 0.85)); }
}
