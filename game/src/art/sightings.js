// The twelve things to spot on a ride (D153), each drawn round its own feet, so the ride and the
// spotting book paint the very same picture. Where each one goes on the screen is in `drawSighting`.

import { SHADOW, alpha, lighter, darker, mix, rr, dot, ball, fade, sprite, scatter } from './paint.js';
import { halo } from './scenery.js';
import { star } from './decorations.js';
import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { house, houseShape, passX } from './ridescape.js';
import { drawFox } from './fox.js';

const DARK = '#4A3F5C';
const shape = (c, fill, draw) => { c.fillStyle = fill; c.beginPath(); draw(c); c.closePath(); c.fill(); };
const line = (c, colour, width, draw) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); draw(c); c.stroke(); };
const shutEye = (c, x, y, r = 3) => line(c, DARK, 1.6, (p) => p.arc(x, y, r, Math.PI * 0.15, Math.PI * 0.85));

function cat(c, t) {
  const b = 1 + Math.sin(t * 1.7) * 0.03, coat = '#8F83AC';
  c.save(); c.scale(1, b);
  shape(c, fade(c, 0, -34, 0, 2, lighter(coat, 0.3), coat), (p) => { p.moveTo(-36, 0); p.bezierCurveTo(-44, -26, -16, -36, 4, -31); p.bezierCurveTo(34, -30, 40, -12, 34, 0); });
  for (const x of [-20, -8, 4]) line(c, alpha(darker(coat, 0.4), 0.5), 3, (p) => { p.moveTo(x, -30); p.quadraticCurveTo(x + 5, -22, x + 2, -16); });
  for (const dx of [13, 28]) shape(c, coat, (p) => { p.moveTo(dx - 6, -24); p.lineTo(dx, -38); p.lineTo(dx + 7, -24); });
  dot(c, 21, -16, 16, lighter(coat, 0.14), 13); dot(c, 24, -11, 8, '#F2ECF6', 6); shutEye(c, 16, -18); shutEye(c, 28, -18); dot(c, 23, -13, 2, '#F2A0AC', 1.5);
  line(c, 'rgba(255,255,255,0.8)', 1, (p) => { p.moveTo(30, -12); p.lineTo(41, -14); p.moveTo(30, -10); p.lineTo(41, -9); });
  c.restore();
  // The tail hangs down and flicks.
  line(c, coat, 7, (p) => { p.moveTo(-32, -5); p.quadraticCurveTo(-46, 6, -40 + Math.sin(t * 1.2) * 5, 22); });
  c.font = '700 13px ui-rounded, system-ui'; c.fillStyle = '#FFFFFF'; for (let k = 0; k < 2; k++) { const p = (t * 0.4 + k / 2) % 1; c.globalAlpha = Math.sin(p * Math.PI); c.fillText('z', 34 + p * 16, -34 - p * 24); } c.globalAlpha = 1;
}

// Five in a row in red coats, stepping together: a flag, a trumpet, cymbals, and a big drum.
const MARCH = { top: 'jacket', topColour: 'red', trimColour: 'mustard', legs: 'trousers', legColour: 'navy', shoes: 'shoe', hat: null };
function band(c, t, only = null) {
  for (let i = 0; i < 5; i++) {
    if (only !== null && i !== only) continue;
    const x = only === null ? i * 64 - 128 : 0, step = t * 6, bob = Math.abs(Math.sin(step)) * 3;
    dot(c, x, 1, 19, alpha(SHADOW, 0.28), 4);
    drawCharacter(c, { ...lookFromSeed(60 + i * 7), ...MARCH, extras: [], mood: 'glad' }, { x, y: 0, height: 132, facing: -1, pose: { phase: step, walk: 0.8, breath: t }, busy: true, hold: [12, -66] });
    // A tall hat with a plume.
    const hy = -132 - bob * 0.4;
    rr(c, x - 13, hy - 14, 25, 24, [6, 6, 3, 3], fade(c, x - 13, 0, x + 12, 0, '#F08A8E', '#C8505F')); rr(c, x - 19, hy + 7, 32, 5, 2.5, DARK); dot(c, x - 2, hy - 1, 4, '#FFD66E'); dot(c, x, hy - 21, 5, '#FFFBF2', 10);
    const hx = x - 15, my = -66 - bob * 0.5;
    if (i === 0) { line(c, '#D9B08C', 4, (p) => { p.moveTo(hx, my + 30); p.lineTo(hx, -190); }); shape(c, '#FFD66E', (p) => { p.moveTo(hx, -190); p.quadraticCurveTo(hx + 18, -198 + Math.sin(t * 5) * 4, hx + 42, -186); p.lineTo(hx + 40, -160); p.quadraticCurveTo(hx + 18, -170 + Math.sin(t * 5 + 1) * 4, hx, -162); }); star(c, hx + 20, -177, 8, '#FFFBF2'); }
    else if (i === 1 || i === 3) { line(c, '#F2BE4B', 5, (p) => { p.moveTo(x - 10, -104); p.lineTo(x - 38, -108); }); shape(c, '#FFD66E', (p) => { p.moveTo(x - 36, -111); p.lineTo(x - 52, -120); p.quadraticCurveTo(x - 46, -108, x - 52, -96); p.lineTo(x - 36, -105); }); }
    else if (i === 2) { const open = Math.max(0, Math.sin(step)) * 9; for (const s of [-1, 1]) dot(c, hx + s * open, my, 4, fade(c, hx - 5, my - 16, hx + 5, my + 16, '#FFE9A8', '#E0A848'), 17); }
    else { ball(c, hx - 12, my + 6, 27, '#FFFBF2'); line(c, '#6FA8D8', 6, (p) => p.arc(hx - 12, my + 6, 26, 0, Math.PI * 2)); star(c, hx - 12, my + 6, 12, '#F58FA0'); }
  }
}
function notes(c, x, y, t) {
  for (let k = 0; k < 6; k++) { const p = (t * 0.5 + k / 6) % 1; c.globalAlpha = Math.sin(p * Math.PI); c.font = '700 22px ui-rounded, system-ui'; c.fillStyle = ['#F58FA0', '#7CC4B0', '#F2BE62'][k % 3]; c.fillText(k % 2 ? '♪' : '♫', x - 150 + k * 60 + Math.sin(p * 6 + k) * 8, y - p * 46); }
  c.globalAlpha = 1;
}

function redBalloon(c, t) {
  line(c, '#A99BC4', 1.8, (p) => { p.moveTo(0, -46); p.bezierCurveTo(8 + Math.sin(t * 3) * 5, -26, -8, -8, Math.sin(t * 3 + 1) * 6, 14); });
  shape(c, '#E0637A', (p) => { p.moveTo(-5, -42); p.lineTo(5, -42); p.lineTo(0, -50); });
  ball(c, 0, -78, 26, '#F27F93', 31); dot(c, -9, -92, 6, 'rgba(255,255,255,0.75)', 9);
}

// Any house from the ride, with every edge of it strung with coloured lights.
const BULBS = ['#FF8FA3', '#FFD66E', '#8FE0AE', '#8FCBF7', '#D3A9F5'];
const LIGHTS = 14;   // which house: it has a pointed roof
function lights(c, t, { season = 'winter' } = {}) {
  house(c, LIGHTS, 0, 0, season, false);
  bulbs(c, t);
}
function bulbs(c, t) {
  const { w, tall } = houseShape(LIGHTS, false), half = w / 2, top = -tall - 66, strung = [];
  const edge = (x, y, x2, y2, n) => { for (let i = 0; i <= n; i++) strung.push([x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n + Math.sin((i / n) * Math.PI) * 3]); };
  edge(-half - 5, -tall + 3, 0, top, 10); edge(0, top, half + 5, -tall + 3, 10); edge(-half + 3, -tall + 12, -half + 3, -6, 9); edge(half - 3, -tall + 12, half - 3, -6, 9); edge(-half + 4, -70, half - 4, -70, 12);
  strung.forEach(([x, y], i) => { const on = 0.55 + 0.45 * Math.sin(t * 4 + i * 1.9), colour = BULBS[i % 5]; halo(c, x, y, 13, colour, 0.85 * on); dot(c, x, y, 3.4, lighter(colour, 0.3)); });
  halo(c, 0, top - 14, 40, '#FFE08A', 0.8); star(c, 0, top - 13, 14, '#FFE48A');
}

function lamb(c, x, t, seed) {
  const hop = Math.max(0, Math.sin(t * 5 + seed * 2.1)) * 17, lean = Math.cos(t * 5 + seed * 2.1) * 0.12;
  dot(c, x, 0, 17 - hop * 0.3, alpha(SHADOW, 0.26), 3);
  c.save(); c.translate(x, -hop); c.rotate(-lean);
  for (const lx of [-9, -4, 6, 11]) line(c, '#6B5F7E', 4, (p) => { p.moveTo(lx, -12); p.lineTo(lx + (hop > 4 ? (lx > 0 ? 5 : -5) : 0), 0); });
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; dot(c, Math.cos(a) * 11, -20 + Math.sin(a) * 6, 8, k > 0 && k < 5 ? '#E6DEEF' : '#FFFFFF'); } dot(c, 0, -21, 12, '#FFFFFF', 9);
  dot(c, -19, -29, 8, '#6B5F7E', 7); dot(c, -14, -34, 6, '#FFFFFF', 5); c.save(); c.translate(-11, -30); c.rotate(0.6); dot(c, 0, 0, 6, '#6B5F7E', 2.6); c.restore(); dot(c, -21, -30, 1.7, '#FFFFFF'); dot(c, -21.4, -30, 0.9, '#2F2840');
  dot(c, 15, -24, 5, '#FFFFFF');
  c.restore();
}
function lambs(c, t) { for (const [x, s] of [[-62, 0], [-14, 1.3], [32, 2.6], [74, 0.6]]) lamb(c, x, t, s); }

function steam(c, t) {
  for (let i = 0; i < 9; i++) { const p = (t * 0.55 + i / 9) % 1; dot(c, -88 + p * 190, -92 - p * 46 + Math.sin(i * 2 + p * 4) * 5, 9 + p * 23, `rgba(255,253,255,${0.85 * (1 - p)})`); }
  sprite(c, 'steam-train', -142, -96, 300, 100, (s) => {
    s.translate(142, 96); const G = '#5FA387';
    for (const [x, w] of [[44, 104]]) { rr(s, x, -56, w, 42, 7, fade(s, 0, -56, 0, -14, lighter('#D97F7A', 0.3), '#C8696C')); rr(s, x - 5, -62, w + 10, 9, 5, '#FFF3E2'); for (let k = 0; k < 4; k++) rr(s, x + 9 + k * 24, -47, 16, 18, 5, '#FFEBB4'); }
    rr(s, -112, -56, 92, 36, [16, 8, 4, 6], fade(s, 0, -56, 0, -20, lighter(G, 0.4), G, darker(G, 0.25))); for (const x of [-84, -58, -34]) rr(s, x, -57, 4, 38, 2, '#F6C75A');
    rr(s, -26, -78, 56, 62, 8, fade(s, 0, -78, 0, -16, lighter(G, 0.3), darker(G, 0.1))); rr(s, -32, -84, 68, 10, 5, '#D97F7A'); rr(s, -16, -68, 30, 24, 6, '#FFEBB4');
    rr(s, -98, -82, 17, 28, 3, '#5A5276'); rr(s, -103, -88, 27, 10, 4, '#6E6490'); ball(s, -46, -58, 10, '#F6C75A'); dot(s, -113, -38, 6, '#FFF3C4', 8);
    shape(s, '#D97F7A', (p) => { p.moveTo(-120, -18); p.lineTo(-96, -18); p.lineTo(-96, -3); p.lineTo(-134, -3); }); rr(s, -108, -22, 258, 7, 3, '#5A5276');
  }, 3);
  for (const [x, r] of [[-84, 10], [-54, 16], [-14, 16], [66, 11], [126, 11]]) { dot(c, x, -r, r, '#C8696C'); dot(c, x, -r, r * 0.72, '#F4E6DC'); for (let k = 0; k < 4; k++) { const a = -t * 7 + (k * Math.PI) / 2; line(c, '#C8696C', 2.2, (p) => { p.moveTo(x, -r); p.lineTo(x + Math.cos(a) * r * 0.72, -r + Math.sin(a) * r * 0.72); }); } dot(c, x, -r, 2.6, '#F6C75A'); }
  line(c, '#D9D2E6', 4, (p) => { const a = -t * 7; p.moveTo(-54 + Math.cos(a) * 8, -16 + Math.sin(a) * 8); p.lineTo(-14 + Math.cos(a) * 8, -16 + Math.sin(a) * 8); });
}

function heart(c) {
  const next = scatter(77), puffs = [];
  for (let i = 0; i < 74; i++) { const a = (i / 74) * Math.PI * 2, far = 0.52 + 0.48 * next(), hx = 16 * Math.sin(a) ** 3, hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); puffs.push([hx * 4.6 * far, hy * 4.4 * far - 62, 12 + next() * 9]); }
  for (let i = 0; i < 14; i++) puffs.push([next() * 50 - 25, -92 + next() * 48, 19]);
  for (const [x, y, r] of puffs) dot(c, x + 1, y + 6, r, '#F0C4DA');
  for (const [x, y, r] of puffs) dot(c, x, y, r, '#FBE3EE');
  for (const [x, y, r] of puffs) dot(c, x - r * 0.25, y - r * 0.3, r * 0.66, '#FFFFFF');
}

function shootingStar(c, t) {
  c.save(); c.translate(0, -30); c.rotate(-0.38);
  shape(c, fade(c, 0, 0, 230, 0, 'rgba(255,244,190,0.95)', 'rgba(255,214,150,0.35)', 'rgba(255,214,150,0)'), (p) => { p.moveTo(0, -10); p.quadraticCurveTo(120, -6, 240, 0); p.quadraticCurveTo(120, 6, 0, 10); });
  for (let k = 0; k < 9; k++) { const p = (t * 1.1 + k / 9) % 1; star(c, 16 + p * 190, Math.sin(k * 2.4) * 16 * p, 5 * (1 - p) + 1.5, ['#FFFDF0', '#FFE08A', '#F9C6E4'][k % 3]); }
  halo(c, 0, 0, 62, '#FFF0B4', 0.95); c.rotate(t * 3); star(c, 0, 0, 20, '#FFF6CE');
  c.restore();
}

// On its back with its paws on its tummy, holding a shell. The water is at y = 0.
function otter(c, t) {
  const C = '#A67A66', bob = Math.sin(t * 2) * 2, wave = Math.max(0, Math.sin(t * 1.4)) * 0.9;
  dot(c, 4, 4, 68, 'rgba(255,255,255,0.5)', 8);
  c.save(); c.translate(0, bob); c.rotate(-0.04);
  shape(c, darker(C, 0.12), (p) => { p.moveTo(40, -8); p.quadraticCurveTo(66, -18, 82, -9 + Math.sin(t * 3) * 5); p.quadraticCurveTo(66, 3, 40, 3); });
  shape(c, fade(c, 0, -24, 0, 6, lighter(C, 0.24), C, darker(C, 0.16)), (p) => { p.moveTo(-36, -4); p.bezierCurveTo(-30, -24, 26, -26, 50, -6); p.bezierCurveTo(40, 7, -26, 9, -36, -4); });
  shape(c, '#F1DCC6', (p) => { p.moveTo(-28, -8); p.bezierCurveTo(-22, -21, 18, -23, 36, -9); p.bezierCurveTo(18, -4, -16, -3, -28, -8); });
  for (const x of [44, 52]) { c.save(); c.translate(x, -11); c.rotate(-0.5 + Math.sin(t * 3 + x) * 0.2); dot(c, 0, 0, 5, darker(C, 0.2), 8); c.restore(); }
  dot(c, -46, -14, 18, C, 16); dot(c, -56, -26, 5, darker(C, 0.15)); dot(c, -34, -28, 5, darker(C, 0.15)); dot(c, -47, -9, 11, '#F1DCC6', 8); dot(c, -47, -14, 4, DARK, 3);
  dot(c, -55, -19, 2.4, DARK); dot(c, -39, -19, 2.4, DARK); line(c, DARK, 1.4, (p) => { p.arc(-50, -9.5, 3, 0.2, 2.6); p.moveTo(-41, -9); p.arc(-44, -9.5, 3, 0.4, 2.9); });
  dot(c, -4, -21, 8, '#FFE3D4', 7); for (const d of [-3, 0, 3]) line(c, '#EFB3A6', 1.2, (p) => { p.moveTo(-4, -15); p.lineTo(-4 + d * 1.6, -26); });
  line(c, C, 7, (p) => { p.moveTo(10, -14); p.lineTo(2, -21); }); line(c, C, 7, (p) => { p.moveTo(-20, -14); p.lineTo(-18 - wave * 4, -22 - wave * 22); });
  c.restore();
  line(c, 'rgba(255,255,255,0.8)', 2, (p) => { p.moveTo(-70, 4); p.quadraticCurveTo(-30, 12, 10, 6); p.moveTo(28, 9); p.quadraticCurveTo(54, 12, 78, 5); });
}

// Coming up out of the sea at `up` (0 to 1), blowing, then waving its tail as it goes.
function whale(c, t, { p = 0.4 } = {}) {
  const rise = Math.min(1, p / 0.2, Math.max(0, (0.66 - p) / 0.16)), wave = Math.min(1, Math.max(0, (p - 0.6) / 0.12), Math.max(0, (1 - p) / 0.1)), W = '#6F92C8';
  c.save(); c.beginPath(); c.rect(-170, -210, 340, 210); c.clip();
  if (rise > 0) {
    c.save(); c.translate(0, (1 - rise) * 84);
    if (p > 0.2) { const blow = Math.min(1, (p - 0.2) * 7); for (let i = 0; i < 26; i++) { const q = (t * 1.1 + i / 26) % 1, s = i % 2 ? 1 : -1; dot(c, -32 + s * q * (14 + (i % 5) * 7), -74 - Math.sin(q * 2.5) * 62 * blow, 5 - q * 2.5, `rgba(240,250,255,${0.95 * blow * (1 - q * 0.6)})`); } }
    shape(c, fade(c, 0, -76, 0, 0, lighter(W, 0.32), W, darker(W, 0.16)), (q) => { q.moveTo(-104, 6); q.bezierCurveTo(-112, -52, -66, -78, -10, -74); q.bezierCurveTo(48, -70, 84, -34, 112, 8); });
    shape(c, '#EAF1FA', (q) => { q.moveTo(-105, 6); q.quadraticCurveTo(-108, -18, -98, -30); q.quadraticCurveTo(-60, -14, 2, -14); q.quadraticCurveTo(30, -10, 40, 8); });
    for (let k = 0; k < 4; k++) line(c, alpha(W, 0.4), 1.8, (q) => { q.moveTo(-94 + k * 5, -21 + k * 6); q.quadraticCurveTo(-52, -6 + k * 5, 0, -6 + k * 5); });
    dot(c, -76, -36, 4.6, DARK); dot(c, -77.6, -37.6, 1.6, '#FFFFFF'); line(c, DARK, 2, (q) => { q.moveTo(-98, -30); q.quadraticCurveTo(-88, -23, -78, -24); }); dot(c, -66, -28, 7, 'rgba(246,150,160,0.4)', 4);
    c.save(); c.translate(-14, -12); c.rotate(0.5); dot(c, 12, 6, 24, darker(W, 0.1), 9); c.restore();
    c.restore();
  }
  if (wave > 0) {
    c.save(); c.translate(74, (1 - wave) * 100); c.rotate(Math.sin(t * 3.2) * 0.14);
    shape(c, fade(c, 0, -98, 0, 8, lighter(W, 0.2), darker(W, 0.1)), (q) => { q.moveTo(-17, 10); q.quadraticCurveTo(-11, -36, -8, -56); q.bezierCurveTo(-22, -66, -50, -70, -56, -96); q.bezierCurveTo(-34, -96, -10, -90, 0, -72); q.bezierCurveTo(10, -90, 34, -96, 56, -96); q.bezierCurveTo(50, -70, 22, -66, 8, -56); q.quadraticCurveTo(11, -36, 17, 10); });
    c.restore();
  }
  c.restore();
  for (let i = 0; i < 11; i++) dot(c, -112 + i * 22, 1 + Math.sin(t * 4 + i) * 2, 15, 'rgba(255,255,255,0.85)', 4 + Math.abs(Math.sin(t * 3 + i * 2)) * 3);
}

function hedgehog(c, t) {
  const S = '#8E7488', bob = Math.abs(Math.sin(t * 7)) * 1.6, next = scatter(12);
  dot(c, 0, 1, 30, alpha(SHADOW, 0.28), 4);
  for (const [x, a] of [[-14, 0], [-6, 2], [8, 3], [16, 1]]) line(c, '#C99A86', 5.4, (p) => { p.moveTo(x, -7); p.lineTo(x + Math.sin(t * 9 + a) * 4, 0); });
  c.translate(0, -bob);
  shape(c, '#F0CFB4', (p) => { p.moveTo(-12, -4); p.quadraticCurveTo(-34, -5, -41, -9); p.quadraticCurveTo(-34, -20, -18, -25); p.lineTo(10, -4); });
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 17; i++) { const a = Math.PI * (1.06 + (i / 16) * 0.98), r = 31 - ring * 8 + next() * 3, x = 4 + Math.cos(a) * r, y = -5 + Math.sin(a) * r; line(c, [darker(S, 0.3), S, lighter(S, 0.34)][ring], 4.4, (p) => { p.moveTo(4 + Math.cos(a) * r * 0.55, -5 + Math.sin(a) * r * 0.55); p.lineTo(x, y); }); }
  shape(c, S, (p) => { p.moveTo(-16, -4); p.bezierCurveTo(-18, -22, 24, -26, 27, -4); });
  dot(c, -41, -10, 3.6, DARK, 3); dot(c, -26, -15, 2.6, DARK); dot(c, -26.8, -15.8, 0.9, '#FFFFFF'); dot(c, -21, -8, 4, 'rgba(246,140,140,0.4)', 2.6); dot(c, -14, -20, 5, '#E2B49C');
  // It has picked up a leaf on the way.
  c.save(); c.translate(8, -34); c.rotate(0.4); dot(c, 0, 0, 9, '#F0A04B', 4.4); line(c, '#C9743F', 1.3, (p) => { p.moveTo(-9, 0); p.lineTo(8, 0); }); c.restore();
}

const PAINT = { cat, band, balloon: redBalloon, lights, lambs, steam, heart, star: shootingStar, otter, whale, hedgehog, fox: (c, t) => drawFox(c, 0, 0, { t }) };

// Where each one is on the screen, `p` of the way (0 to 1) through going past. `y` is the ground,
// or the water; `night` is how dark it is, for the things that shine.
const PLACE = {
  cat: (c, view, p, { t, y, season }) => {
    // On the flat top of a house of its own, high enough to see over the bus.
    const x = passX(view, p), windows = house(c, 1, x, y, season, true);
    c.save(); c.translate(x - 6, y - 247); cat(c, t); c.restore();
    return windows;
  },
  lights: (c, view, p, { t, y, season }) => { c.save(); c.translate(passX(view, p), y); lights(c, t, { season }); c.restore(); },
  band: (c, view, p, { t, y }) => { const x = p * (view.width + 380) - 190; c.save(); c.translate(x, y + 12); band(c, t); c.restore(); notes(c, x, y - 160, t); },
  balloon: (c, view, p, { t }) => { c.save(); c.translate(-50 + p * (view.width + 110), 340 - p * 210 + Math.sin(t * 2.2) * 9); c.rotate(Math.sin(t * 1.8) * 0.16); c.scale(1.15, 1.15); redBalloon(c, t); c.restore(); },
  lambs: (c, view, p, { t, y }) => { c.save(); c.translate(passX(view, p), y - 8); c.scale(1.2, 1.2); lambs(c, t); c.restore(); },
  steam: (c, view, p, { t, y }) => { c.save(); c.translate(p * (view.width + 420) - 200, y - 6); c.scale(1.12, 1.12); steam(c, t); c.restore(); },
  heart: (c, view, p, { y }) => { c.save(); c.translate(passX(view, p), y); c.scale(1.15, 1.15); sprite(c, 'heart-cloud', -110, -150, 220, 200, (s) => { s.translate(110, 150); heart(s); }, 2.4); c.restore(); },
  star: (c, view, p, { t }) => { c.save(); c.globalAlpha = Math.min(1, p * 8, (1 - p) * 6); c.translate(view.width + 60 - p * (view.width + 120), 90 + p * 150); shootingStar(c, t); c.restore(); },
  otter: (c, view, p, { t, y }) => {
    // Up it comes, has a look at you, and goes under again.
    const up = Math.min(1, p * 9, (1 - p) * 8), x = view.width * 0.74 - p * 90;
    c.save(); c.beginPath(); c.rect(x - 110, y - 80, 220, 92); c.clip(); c.translate(x, y + (1 - up) * 44); otter(c, t); c.restore();
    dot(c, x, y + 8, 74, `rgba(255,255,255,${0.5 * (1 - up)})`, 7);
  },
  whale: (c, view, p, { t, y }) => { c.save(); c.translate(view.width * 0.75, y); whale(c, t, { p }); c.restore(); },
  hedgehog: (c, view, p, { t, y }) => { c.save(); c.translate(view.width + 60 - p * (view.width + 130), y + 42); c.scale(1.25, 1.25); hedgehog(c, t); c.restore(); },
  fox: (c, view, p, { t, y }) => {
    // It trots in, stops to look at you, and is off again.
    const out = view.width + 70, stop = view.width * 0.7, still = p > 0.26 && p < 0.72;
    const x = p <= 0.26 ? out + (stop - out) * (p / 0.26) : still ? stop : stop + (out - stop) * ((p - 0.72) / 0.28);
    drawFox(c, x, y + 26, { mode: still ? 'sit' : 'trot', t, facing: p < 0.72 ? -1 : 1, scale: 1.2 });
  },
};
export const drawSighting = (ctx, view, spot, where) => { if (spot && spot.id !== 'star') PLACE[spot.id](ctx, view, spot.p, where); };
// What shines is drawn again once the dark of the evening has been laid over everything.
export function drawShining(ctx, view, spot, where) {
  if (spot?.id === 'star') PLACE.star(ctx, view, spot.p, where);
  if (spot?.id === 'lights') { ctx.save(); ctx.translate(passX(view, spot.p), where.y); bulbs(ctx, where.t); ctx.restore(); }
}

// A little picture for the book, `size` across, in the middle of x, y. One you have not seen is a
// grey shape.
const FIT = { cat: [96, 60, -8], band: [150, 210, -8], balloon: [70, 134, 16], lights: [180, 230, 4], lambs: [66, 62, 6], steam: [312, 150, 2], heart: [200, 165, 8], star: [250, 130, 20], otter: [170, 80, 14], whale: [250, 160, 8], hedgehog: [92, 56, 4], fox: [106, 90, 4] };
const SHIFT = { cat: 2, star: -76, steam: -8, otter: -8, band: 14, whale: 0 };
export function sightingIcon(ctx, id, x, y, size, seen) {
  const [w, h, foot] = FIT[id], k = size / Math.max(w, h * 1.12);
  sprite(ctx, `spot-${id}-${seen}`, x - size / 2, y - size / 2, size, size, (c) => {
    c.translate(size / 2 + (SHIFT[id] ?? 0) * k, size / 2 + (h / 2 - foot) * k); c.scale(k, k);
    // One lamb and one drummer are enough at this size, and the star needs its night sky.
    if (id === 'star' && seen) dot(c, -SHIFT.star, -45, 118, '#8C8FD8');
    if (id === 'band') band(c, 0.4, 4); else if (id === 'lambs') lamb(c, 2, 0.3, 0); else PAINT[id](c, 0.6, { p: 0.4 });
    if (seen) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#C9BFD6'; c.fillRect(0, 0, 4000, 4000);
  }, 4);
}
