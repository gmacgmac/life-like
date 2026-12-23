// The countryside on the way into Paris (D152): the lavender, the river under its stone bridge with
// the boat to England, the picnic stall and the bench, and the cobbles of the city. The sky and
// the hills are in sunset.js.

import { LOOK, flowerBed, snowCap } from './scenery.js';
import { SUNSET } from './sunset.js';
import { signBoard, CREAM, BLUE } from './sign.js';
import { awning, croissant } from './parishouses.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, fade, sprite, strip, scatter } from './paint.js';

const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
// Always flowering, so there is always some to pick (D129): brightest in summer, frosty in winter.
const PURPLE = { winter: ['#B3A8D6', '#D8D0EE', '#FFFFFF'], spring: ['#A393D8', '#C3B2EC', '#E4D6FA'], summer: ['#8A62DA', '#AC82F2', '#D9BCFF'], autumn: ['#9A7CB8', '#BC9BD0', '#E2C6DC'] };
const STEM = { winter: '#A9BFC0', spring: '#8FC49A', summer: '#86B77E', autumn: '#B7A878' };

// Rows of lavender running back from the path, each row swaying a little after the one behind it.
export function lavender(ctx, [from, to], g, t, season, view) {
  const wide = 120;
  rr(ctx, from + 4, g - 74, to - from - 8, 76, 24, fade(ctx, 0, g - 74, 0, g, alpha(STEM[season], 0), STEM[season]));
  for (let row = 0; row < 5; row++) {
    const y = g - 50 + row * 13, tall = 22 + row * 6;
    for (let x = from + (row % 2) * 14, k = 0; x < to - 20; x += wide, k++) {
      if (x + wide < view.camera - 20 || x > view.camera + view.width + 20) continue;
      const w = Math.min(wide, to - x), full = w === wide;
      ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, Math.sin(t * 1.3 + k * 0.5 + row * 0.7) * 0.05, 1, 0, 0);
      sprite(ctx, `lavender-${season}-${row}-${full ? k % 3 : `end${w}`}`, -16, -tall - 12, w + 32, tall + 24, (c) => {
        c.translate(16, tall + 12); paintLavender(c, w, tall, season, row * 7 + k);
      });
      ctx.restore();
    }
  }
}
export function paintLavender(c, w, tall, season, seed) {
  const next = scatter(seed + 401), P = PURPLE[season];
  for (let x = 0; x < w; x += 30) dot(c, x + 15, 2, 19, darker(STEM[season], 0.12), tall * 0.2);
  for (let i = 0; i < w * 0.95; i++) {
    const x = next() * w, clump = Math.sin(((x % 30) / 30) * Math.PI), h = tall * (0.42 + clump * 0.42 + next() * 0.2), lean = ((x % 30) - 15) * 0.28, colour = P[Math.floor(next() * 3)];
    line(c, STEM[season], 1.1, (p) => { p.moveTo(x, 2); p.quadraticCurveTo(x, -h * 0.5, x + lean, -h * 0.7); });
    for (let k = 0; k < 5; k++) dot(c, x + lean * (0.8 + k * 0.1), -h * 0.62 - k * (tall / 13), (2.5 - k * 0.34) * (tall / 36 + 0.3), k > 2 ? lighter(colour, 0.28) : colour);
  }
  if (LOOK[season].snow) for (let x = 0; x < w; x += 30) dot(c, x + 15, -tall * 0.86, 9, 'rgba(255,255,255,0.85)', 3.4);
}
// Bees, busy over the field in the warm months.
export function bees(ctx, [from], g, t) {
  for (let k = 0; k < 5; k++) {
    const x = from + 90 + k * 140 + Math.sin(t * 1.3 + k * 2) * 34, y = g - 92 + Math.sin(t * 3.1 + k * 2) * 12, way = Math.cos(t * 1.3 + k * 2) > 0 ? 1 : -1;
    for (const s of [-1, 1]) dot(ctx, x + s * 1.6, y - 5.4, 2.8, 'rgba(255,255,255,0.8)', 3.6 * Math.abs(Math.sin(t * 30 + k)) + 0.8);
    dot(ctx, x, y, 5.6, '#FFD35C', 4.2); for (const d of [-1.6, 1.6]) rr(ctx, x + d - 0.8, y - 3.8, 1.6, 7.6, 0.8, '#7A5E62'); dot(ctx, x + way * 5, y - 0.6, 2.2, '#7A5E62');
  }
}

// The river: a ribbon from the hills, wide where it goes under the bridge, with the low sun in it.
export function river(ctx, [from, to], g, bottom, t, season) {
  const S = SUNSET[season], mid = (from + to) / 2, w = to - from;
  ctx.save();
  ctx.fillStyle = fade(ctx, 0, g - 92, 0, bottom, mix(S.sky[1], '#FFFFFF', 0.4), mix(S.sky[0], '#B4D4F4', 0.55), mix(S.sky[0], '#7FA8D8', 0.35));
  ctx.beginPath(); ctx.moveTo(mid + 96, g - 92); ctx.bezierCurveTo(mid + 60, g - 70, from + 40, g - 62, from - 6, g - 14); ctx.lineTo(from - 6, bottom); ctx.lineTo(to + 6, bottom); ctx.lineTo(to + 6, g - 14); ctx.bezierCurveTo(to - 10, g - 60, mid + 150, g - 66, mid + 122, g - 92); ctx.closePath(); ctx.fill(); ctx.clip();
  for (let k = 0; k < 34; k++) {
    const f = (k % 17) / 17, y = g - 84 + f * f * (bottom - g + 84), span = 30 + f * w, x = mid + 40 * (1 - f) + (((k * 0.618) % 1) - 0.5) * span + Math.sin(t * 0.8 + k) * 9, on = 0.25 + 0.25 * Math.sin(t * 1.7 + k * 2.1);
    rr(ctx, x - (8 + f * 22), y, 16 + f * 44, 1.4 + f * 2, 1.4, alpha(k % 3 ? '#FFF6E0' : S.glow, on + 0.12));
  }
  ctx.restore();
}
// The stone bridge the road goes over: three arches, and a low wall to look over.
export function bridgeWall(ctx, [from, to], g, season) {
  sprite(ctx, `france-bridge-wall-${season}`, from - 24, g - 44, to - from + 48, 50, (c) => {
    c.translate(24, 44);
    const w = to - from; rr(c, 0, -32, w, 36, 0, fade(c, 0, -32, 0, 4, '#F1DDC8', '#D9BDB2')); blocks(c, 0, -30, w, 32, 88); rr(c, -6, -38, w + 12, 9, 4, fade(c, 0, -38, 0, -29, '#FFF6E6', '#E6CFC0'));
    for (const x of [-14, w - 10]) { rr(c, x, -42, 24, 46, 5, fade(c, x, 0, x + 24, 0, '#FFF6E8', '#E0C5B8')); if (LOOK[season].snow) snowCap(c, x - 1, -39, 26, 5, 3); }
    if (LOOK[season].snow) snowCap(c, 8, -35, w - 14, 6, 5);
  });
}
export function bridge(ctx, [from, to], g, bottom, season) {
  const w = to - from, h = bottom - g, span = w / 3, r = Math.min(span / 2 - 13, h - 26);
  sprite(ctx, `france-bridge-${season}`, from - 10, g - 4, w + 20, h + 4, (c) => {
    c.translate(10, 4);
    c.beginPath(); c.rect(-8, -2, w + 16, h + 2); for (let k = 0; k < 3; k++) { const ax = span * (k + 0.5); c.moveTo(ax + r, h); c.arc(ax, h, r, 0, Math.PI, true); c.closePath(); }
    c.save(); c.fillStyle = fade(c, 0, 0, 0, h, '#F3DFC8', '#DDC0B2', '#BD9DA8'); c.fill('evenodd'); c.clip('evenodd'); blocks(c, -8, 20, w + 16, h - 20, 61); c.restore();
    for (let k = 0; k < 3; k++) { const ax = span * (k + 0.5); for (let i = 0; i < 13; i++) { const a = Math.PI * (1 + (i + 0.5) / 13); c.save(); c.translate(ax + Math.cos(a) * (r + 6), h + Math.sin(a) * (r + 6)); c.rotate(a + Math.PI / 2); rr(c, -7, -6, 14, 12, 3, i % 2 ? '#FFF1DE' : '#EDD3C0'); c.restore(); } }
    // The road over the top.
    rr(c, -8, -2, w + 16, 21, 0, fade(c, 0, -2, 0, 19, lighter('#EBD6C2', LOOK[season].snow ? 0.7 : 0.2), LOOK[season].snow ? '#F4F1FA' : '#F6E6D2')); rr(c, -8, 17, w + 16, 5, 2.5, '#D3B4A8');
  });
}
function blocks(c, x, y, w, h, seed) {
  const next = scatter(seed);
  for (let row = 0; row * 12 < h; row++) for (let bx = (row % 2) * -13; bx < w; bx += 27) { const tint = next(); if (tint < 0.62) { const l = Math.max(x + 1, x + bx + 1), r = Math.min(x + w - 1, x + bx + 25); if (r - l > 5) rr(c, l, y + row * 12 + 1, r - l, 10, 3.4, tint < 0.32 ? 'rgba(255,252,240,0.4)' : alpha(SHADOW, 0.09)); } }
}
// A landing stage in front of the bridge, with the boat to England tied up to it.
export function dock(ctx, x, g, t) {
  sprite(ctx, 'france-dock', x - 72, g + 2, 130, 56, (c) => { c.translate(72, -2); for (const dx of [-56, -20, 22]) rr(c, dx - 4, 8, 8, 48, 3, fade(c, dx - 4, 0, dx + 4, 0, '#C99C80', '#8E6C70')); rr(c, -66, 4, 112, 11, 4, fade(c, 0, 4, 0, 15, '#EBC7A2', '#BE8F7C')); for (let k = -54; k < 40; k += 15) rr(c, k, 5, 1.4, 9, 0.7, alpha(SHADOW, 0.25)); });
  boat(ctx, x - 10, g + 70, Math.sin(t * 1.6) * 0.06);
  signBoard(ctx, x, g - 122, '⛵ BOAT TO ENGLAND €7', { h: 26, colour: CREAM, ink: '#4A5C9E', post: 98 });
}

// A little wooden rowing boat with a red stripe, `rock` tipping it side to side.
export function boat(ctx, x, y, rock = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rock);
  sprite(ctx, 'rowing-boat', -82, -40, 164, 56, (c) => {
    c.translate(82, 40);
    c.beginPath(); c.moveTo(-73, -29); c.quadraticCurveTo(0, -21, 73, -29); c.quadraticCurveTo(62, 7, 32, 9); c.lineTo(-32, 9); c.quadraticCurveTo(-62, 7, -73, -29); c.closePath();
    c.save(); c.clip();
    c.fillStyle = fade(c, 0, -30, 0, 9, '#D9A67E', '#A87862'); c.fillRect(-76, -32, 152, 44);
    c.strokeStyle = alpha(SHADOW, 0.24); c.lineWidth = 1.6; for (const d of [-6, 1]) { c.beginPath(); c.moveTo(-76, d - 5); c.quadraticCurveTo(0, d + 3, 76, d - 5); c.stroke(); }
    c.strokeStyle = '#E27B78'; c.lineWidth = 6; c.beginPath(); c.moveTo(-76, -22); c.quadraticCurveTo(0, -13, 76, -22); c.stroke();
    c.restore();
    c.strokeStyle = '#F2D3AE'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-73, -30); c.quadraticCurveTo(0, -21, 73, -30); c.stroke();
  });
  ctx.restore();
}

// A bench facing the sunset, seen from the front.
export function bench(ctx, x, g, season) {
  sprite(ctx, `france-bench-${season}`, x - 62, g - 84, 124, 92, (c) => {
    c.translate(62, 84);
    dot(c, 0, 1, 52, alpha(SHADOW, 0.28), 5);
    for (const s of [-1, 1]) line(c, '#8478A4', 5, (p) => { p.moveTo(s * 40, 0); p.lineTo(s * 40, -72); p.moveTo(s * 40, -30); p.quadraticCurveTo(s * 54, -36, s * 51, -48); });
    for (const y of [-74, -62, -50]) rr(c, -50, y, 100, 9, 4.5, fade(c, 0, y, 0, y + 9, '#EFC9A2', '#C8967E'));
    rr(c, -52, -31, 104, 10, 5, fade(c, 0, -31, 0, -21, '#F6D6B0', '#CE9C80'));
    if (LOOK[season].snow) snowCap(c, -51, -72, 102, 5, 6);
  });
}

// The picnic stall: croissants in a basket on the left, baguettes in a crate on the right.
export function stall(ctx, x, g, season) {
  sprite(ctx, `france-stall-${season}`, x - 124, g - 214, 248, 222, (c) => {
    c.translate(124, 214);
    dot(c, 0, 0, 108, alpha(SHADOW, 0.28), 6);
    for (const s of [-1, 1]) rr(c, s * 90 - 3.5, -184, 7, 184, 3, fade(c, s * 90 - 3, 0, s * 90 + 3, 0, '#FFF6E8', '#CFA892'));
    for (let k = 0; k < 5; k++) { c.save(); c.translate(44 + k * 10, -76); c.rotate(-0.12 + k * 0.06); rr(c, -4, -46, 8, 52, 4, fade(c, -4, 0, 4, 0, '#F8D298', '#CE955C')); for (const d of [-38, -28, -18]) line(c, '#FFEBCB', 1.5, (p) => { p.moveTo(-2.4, d); p.lineTo(2.4, d - 3); }); c.restore(); }
    rr(c, 32, -88, 62, 24, 5, fade(c, 0, -88, 0, -64, '#E3B48E', '#B98672')); for (const y of [-81, -73]) rr(c, 32, y, 62, 1.6, 0.8, alpha(SHADOW, 0.26));
    for (const [dx, dy] of [[-80, -92], [-60, -93], [-40, -92], [-70, -99], [-50, -100]]) croissant(c, dx, dy, 1.05);
    c.fillStyle = fade(c, -94, 0, -28, 0, '#EBC9A4', '#B78A74'); c.beginPath(); c.moveTo(-96, -90); c.lineTo(-26, -90); c.lineTo(-33, -66); c.lineTo(-89, -66); c.closePath(); c.fill(); for (let k = 0; k < 10; k++) rr(c, -90 + k * 6.2, -86, 4.4, 18, 2, k % 2 ? 'rgba(255,248,230,0.4)' : alpha('#8E6470', 0.16));
    for (const [dx, colour] of [[-10, '#F0808A'], [4, '#A8D07A'], [17, '#F6C75A']]) { rr(c, dx - 5.5, -84, 11, 17, 3.5, colour); rr(c, dx - 6.5, -88, 13, 5, 2.5, '#FFFBF2'); }
    rr(c, -102, -68, 204, 68, [8, 8, 4, 4], fade(c, 0, -68, 0, 0, '#FFFDF4', '#F6E2D2')); c.save(); rr(c, -102, -68, 204, 68, [8, 8, 4, 4]); c.clip();
    c.fillStyle = 'rgba(126,168,214,0.34)'; for (let k = 0; k < 11; k++) c.fillRect(-102 + k * 20, -68, 10, 68); for (let k = 0; k < 4; k++) c.fillRect(-102, -68 + k * 20, 204, 10); c.restore();
    rr(c, -106, -72, 212, 9, 4.5, fade(c, 0, -72, 0, -63, '#F6D6B0', '#D3A083'));
    awning(c, -112, -196, 224, 10, '#7FA8DA', 24); rr(c, -114, -201, 228, 8, 4, '#6F93C6');
    if (LOOK[season].snow) snowCap(c, -114, -198, 228, 8, 8);
  });
  signBoard(ctx, x, g - 50, 'PIQUE-NIQUE', { w: 132, h: 26, colour: CREAM, ink: BLUE });
}

// Paris underfoot: small pale stones laid in fans, and the kerb along the houses.
export function cobbles(ctx, view, g, season) {
  const low = view.height - g, period = 960, L = LOOK[season], stone = mix(L.path, '#EAD0CC', 0.45);
  strip(ctx, `paris-cobbles-${season}`, view, { depth: 1, period, top: g - 6, height: low + 6 }, (c) => {
    const next = scatter(133);
    c.translate(0, 6);
    c.fillStyle = fade(c, 0, -6, 0, low, darker(stone, 0.12), stone, lighter(stone, 0.35)); c.fillRect(0, -6, period, low + 6);
    for (let row = 0, y = 10; y < low + 20; row++, y += 9 + row * 1.2) { const step = period / Math.round(period / (26 + row * 4)); for (let x = (row % 2) * step * 0.5; x < period - 1; x += step) for (const [r, tint] of [[0.5, 0.34], [0.33, 0.24], [0.17, 0.2]]) { c.strokeStyle = next() < 0.5 ? `rgba(255,252,244,${tint + 0.16})` : alpha(SHADOW, tint * 0.36); c.lineWidth = 2.2; for (const dx of [0, x + step > period ? -period : 0]) { c.beginPath(); c.ellipse(x + step / 2 + dx, y, step * r, (7 + row) * r * 1.9, 0, Math.PI, 0); c.stroke(); } } }
    c.fillStyle = fade(c, 0, -5, 0, 7, '#FFF8EE', '#DCC9CC'); c.fillRect(0, -4, period, 9); for (let x = 0; x < period; x += 60) rr(c, x, -4, 1.4, 9, 0.7, alpha(SHADOW, 0.2));
    if (L.snow) { for (let i = 0; i < 22; i++) dot(c, 60 + next() * 840, 12 + next() * (low - 16), 30 + next() * 34, 'rgba(255,255,255,0.66)', 3 + next() * 4); return; }
    const bits = { spring: 90, autumn: 120 }[season] ?? 0;
    for (let i = 0; i < bits; i++) { const big = season === 'autumn' ? 5.8 : 3.2; c.fillStyle = L.leaf[Math.floor(next() * 3)]; c.beginPath(); c.ellipse(10 + next() * 940, 8 + next() * (low - 14), big, big * 0.5, next() * 3, 0, Math.PI * 2); c.fill(); }
  });
}

// A clipped hedge with flowers at its foot, round the garden under the tower.
export function hedge(ctx, x, w, g, season) {
  sprite(ctx, `paris-hedge-${w}-${season}`, x - 6, g - 48, w + 12, 54, (c) => {
    c.translate(6, 48);
    const next = scatter(77), L = LOOK[season], green = L.snow ? '#8FB5A8' : season === 'autumn' ? '#B9B070' : '#7DB98A';
    rr(c, 0, -32, w, 33, [13, 13, 3, 3], fade(c, 0, -32, 0, 0, lighter(green, 0.28), green, darker(green, 0.16)));
    for (let i = 0; i < w * 0.9; i++) dot(c, 4 + next() * (w - 8), -29 + next() * 27, 2.4 + next() * 2.4, next() < 0.5 ? alpha(lighter(green, 0.5), 0.5) : alpha(darker(green, 0.25), 0.3));
    if (L.snow) snowCap(c, -1, -29, w + 2, 6, 14);
    flowerBed(c, 2, 1, w - 4, season, w);
  });
}
