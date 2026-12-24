// The bus, the train and the Uber from the side (D153), soft and round, with their fronts to the
// left. Each is painted once for the season (snow lies on the roofs in winter); the wheels turn,
// and real people sit at the windows. `x` is the middle and `bottom` is where the wheels touch.

import { ROUNDED, SHADOW, alpha, lighter, darker, mix, rr, dot, fade, sprite } from './paint.js';
import { LOOK, halo, snowCap } from './scenery.js';
import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';

const GLASS = ['#BFDDF2', '#E4F2FA'];
const pane = (c, x, y, w, h, r) => { rr(c, x - 2, y - 2, w + 4, h + 4, r + 2, alpha(SHADOW, 0.34)); rr(c, x, y, w, h, r, fade(c, x, y, x + w, y + h, ...GLASS)); };
const glint = (c, x, y, w, h) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, 6); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineCap = 'round'; for (const [d, wide] of [[0.2, 4], [0.42, 2]]) { c.lineWidth = wide; c.beginPath(); c.moveTo(x + w * d, y + h * 0.72); c.lineTo(x + w * (d + 0.3), y + h * 0.12); c.stroke(); } c.restore(); };

// Somebody looking out: their head and shoulders inside the window, then the shine on the glass.
function rider(ctx, look, [x, y, w, h], height, t) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip();
  drawCharacter(ctx, look, { x: x + w / 2 + 2, y: y + 5 + height, height, facing: -1, pose: { breath: t } });
  ctx.restore();
  glint(ctx, x, y, w, h);
}
function wheel(ctx, x, y, r, turn) {
  dot(ctx, x, y, r, '#4C4562'); dot(ctx, x, y, r * 0.62, '#D9D4E4'); dot(ctx, x, y, r * 0.5, '#B7AFC9');
  ctx.save(); ctx.translate(x, y); ctx.rotate(-turn);
  for (let i = 0; i < 5; i++) { const a = i * 1.257; dot(ctx, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, r * 0.09, '#6E6484'); }
  ctx.restore();
  dot(ctx, x, y, r * 0.14, '#F4F0F8');
}
// The lit windows and headlamp after dark, laid over everything once the evening has been.
export function vehicleGlow(ctx, { windows, lamp }, lit) {
  if (lit <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const [x, y, w, h] of windows) { rr(ctx, x, y, w, h, 6, `rgba(255,190,104,${0.62 * lit})`); halo(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.1, '#FFB05E', 0.22 * lit); }
  const [lx, ly] = lamp;
  ctx.fillStyle = fade(ctx, lx, 0, lx - 210, 0, `rgba(255,236,180,${0.6 * lit})`, 'rgba(255,236,180,0)');
  ctx.beginPath(); ctx.moveTo(lx, ly - 5); ctx.lineTo(lx - 210, ly - 26); ctx.lineTo(lx - 210, ly + 34); ctx.lineTo(lx, ly + 5); ctx.closePath(); ctx.fill();
  halo(ctx, lx, ly, 34, '#FFF0C0', lit);
  ctx.restore();
}

const RED = '#E4696B';
export function bus(ctx, x, bottom, { t, moving, season, look }) {
  const L = x - 152, y = bottom - 148 + (moving ? Math.sin(t * 11) * 0.9 : 0), pick = (i) => [L + 62 + i * 45, y + 26, 37, 42];
  dot(ctx, x, bottom - 1, 150, alpha(SHADOW, 0.34), 8);
  sprite(ctx, `bus-${season}`, L - 8, y - 14, 320, 160, (c) => {
    c.translate(8, 14);
    rr(c, 0, 4, 304, 124, [30, 20, 14, 16], fade(c, 0, 4, 0, 128, lighter(RED, 0.3), RED, darker(RED, 0.18)));
    rr(c, 12, 8, 278, 7, 4, 'rgba(255,255,255,0.42)');
    rr(c, 0, 84, 304, 11, 3, '#FFF3E2'); rr(c, 0, 97, 304, 3, 1, 'rgba(255,243,226,0.55)');
    // The windscreen, wrapping round the front, and the doors behind it.
    pane(c, 5, 28, 26, 48, [16, 6, 6, 8]); glint(c, 5, 28, 26, 48);
    pane(c, 37, 28, 19, 88, 6); c.fillStyle = alpha(SHADOW, 0.4); c.fillRect(46, 28, 1.6, 88);
    for (let i = 0; i < 5; i++) { pane(c, 62 + i * 45, 26, 37, 42, 7); glint(c, 62 + i * 45, 26, 37, 42); }
    rr(c, 8, -5, 92, 20, 8, '#4C4562'); c.font = `700 12px ${ROUNDED}`; c.fillStyle = '#FFD98A'; c.fillText('7  HIGH ST', 18, 9.5);
    rr(c, -3, 98, 9, 14, 4, '#FFF3C4'); rr(c, 299, 96, 6, 16, 3, '#F9A08E'); rr(c, -4, 114, 312, 10, 5, darker(RED, 0.42));
    for (const wx of [66, 240]) { c.fillStyle = darker(RED, 0.5); c.beginPath(); c.arc(wx, 126, 27, Math.PI, 0); c.fill(); }
    // A round advert, and the mirror on its arm.
    rr(c, 114, 100, 82, 13, 6, 'rgba(255,255,255,0.28)'); c.strokeStyle = '#4C4562'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 26); c.quadraticCurveTo(-7, 28, -5, 38); c.stroke(); rr(c, -9, 36, 7, 14, 3, '#4C4562');
    if (LOOK[season]?.snow) snowCap(c, 104, 6, 190, 9, 3);
  });
  [[0, 14], [2, 33], [4, 21]].forEach(([i, seed]) => rider(ctx, lookFromSeed(seed), pick(i), 98, t + seed));
  if (look) rider(ctx, look, pick(1), 98, t);
  for (const wx of [66, 240]) wheel(ctx, L + wx, bottom - 20, 20, moving ? t * 9 : 0);
  return { windows: [0, 1, 2, 3, 4].map(pick).concat([[L + 5, y + 28, 26, 48], [L + 37, y + 28, 19, 88]]), lamp: [L - 2, y + 105] };
}

const BLUE = '#5E93CF';
export function train(ctx, x, bottom, { t, moving, season, look }) {
  const car = 262, L = x - car - 6, y = bottom - 136 + (moving ? Math.sin(t * 8) * 0.7 : 0), pick = (k, i) => [L + k * (car + 12) + 62 + i * 47, y + 25, 38, 40];
  for (const k of [0, 1]) {
    const cx = L + k * (car + 12);
    if (k) rr(ctx, cx - 14, y + 34, 16, 66, 3, '#6E6484');
    sprite(ctx, `train-${k}-${season}`, cx - 10, y - 12, car + 20, 148, (c) => {
      c.translate(10, 12);
      const nose = k === 0 ? [54, 10, 10, 26] : [10, 16, 12, 10];
      c.save(); c.beginPath(); c.roundRect(0, 2, car, 114, nose); c.clip();
      c.fillStyle = fade(c, 0, 2, 0, 116, lighter(BLUE, 0.42), BLUE, darker(BLUE, 0.24)); c.fillRect(0, 0, car, 120);
      if (k === 0) { c.fillStyle = fade(c, 0, 20, 40, 60, '#FFE59A', '#F6C460'); c.beginPath(); c.moveTo(-4, 50); c.quadraticCurveTo(36, 62, 40, 120); c.lineTo(-4, 120); c.closePath(); c.fill(); }
      rr(c, k ? 0 : 34, 82, car, 9, 3, '#FFF6E6'); rr(c, k ? 0 : 36, 94, car, 3, 1, 'rgba(255,246,230,0.6)');
      rr(c, k ? 14 : 46, 6, car - 70, 6, 3, 'rgba(255,255,255,0.45)');
      c.restore();
      if (k === 0) { c.fillStyle = fade(c, 6, 20, 50, 60, ...GLASS); c.beginPath(); c.moveTo(12, 48); c.quadraticCurveTo(20, 20, 46, 18); c.quadraticCurveTo(52, 18, 52, 26); c.lineTo(52, 50); c.quadraticCurveTo(32, 54, 12, 48); c.closePath(); c.fill(); }
      else { pane(c, 14, 25, 34, 86, 8); c.fillStyle = alpha(SHADOW, 0.4); c.fillRect(30, 25, 2, 86); }
      for (let i = 0; i < 4; i++) { pane(c, 62 + i * 47, 25, 38, 40, 8); glint(c, 62 + i * 47, 25, 38, 40); }
      if (k === 0) rr(c, 3, 86, 11, 11, 5, '#FFF8D8');
      rr(c, 26, 112, car - 52, 10, 4, '#5A5276');
      if (LOOK[season]?.snow) snowCap(c, k ? 6 : 50, 4, car - (k ? 14 : 62), 8, k + 4);
    });
    for (const wx of [48, 80, car - 80, car - 48]) wheel(ctx, cx + wx, bottom - 13, 13, moving ? t * 13 : 0);
  }
  [[0, 0, 25], [0, 3, 38], [1, 1, 47], [1, 2, 8]].forEach(([k, i, seed]) => rider(ctx, lookFromSeed(seed), pick(k, i), 94, t + seed));
  if (look) rider(ctx, look, pick(0, 1), 94, t);
  return { windows: [0, 1].flatMap((k) => [0, 1, 2, 3].map((i) => pick(k, i))), lamp: [L + 8, y + 91] };
}

// The Uber: a plum cab with its yellow sign, the driver in front and you in the back.
const PLUM = '#6A5F8C';
export function taxi(ctx, x, bottom, { t, moving, season, look }) {
  const L = x - 116, y = bottom - 112 + (moving ? Math.sin(t * 10) * 1 : 0), front = [L + 66, y + 22, 44, 34], back = [L + 118, y + 22, 50, 34];
  dot(ctx, x, bottom - 1, 116, alpha(SHADOW, 0.36), 7);
  sprite(ctx, `uber-${season}`, L - 8, y - 22, 250, 126, (c) => {
    c.translate(8, 22);
    c.fillStyle = fade(c, 0, 6, 0, 60, lighter(PLUM, 0.34), PLUM); c.beginPath(); c.moveTo(38, 60); c.quadraticCurveTo(58, 10, 86, 9); c.lineTo(166, 9); c.quadraticCurveTo(194, 10, 204, 60); c.closePath(); c.fill();
    rr(c, 0, 52, 232, 44, [26, 22, 13, 13], fade(c, 0, 52, 0, 96, lighter(PLUM, 0.24), PLUM, darker(PLUM, 0.2)));
    rr(c, 14, 55, 204, 5, 3, 'rgba(255,255,255,0.32)');
    c.fillStyle = fade(c, 60, 20, 110, 56, ...GLASS); c.beginPath(); c.moveTo(56, 56); c.quadraticCurveTo(68, 22, 88, 21); c.lineTo(110, 21); c.lineTo(110, 56); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(118, 21); c.lineTo(160, 21); c.quadraticCurveTo(178, 24, 186, 56); c.lineTo(118, 56); c.closePath(); c.fill();
    c.strokeStyle = alpha('#4C4562', 0.5); c.lineWidth = 1.6; for (const dx of [56, 114, 172]) { c.beginPath(); c.moveTo(dx, 58); c.lineTo(dx + 2, 90); c.stroke(); } rr(c, 124, 66, 15, 4, 2, '#CFC8DE'); rr(c, 66, 66, 15, 4, 2, '#CFC8DE');
    rr(c, -2, 64, 12, 13, 6, '#FFF3C4'); rr(c, 225, 62, 8, 15, 4, '#F9A08E'); rr(c, -4, 86, 240, 8, 4, darker(PLUM, 0.45));
    rr(c, 98, -9, 62, 19, 9, fade(c, 0, -9, 0, 10, '#FFE59A', '#F6C152')); c.font = `800 13px ${ROUNDED}`; c.textAlign = 'center'; c.fillStyle = '#4C4562'; c.fillText('UBER', 129, 5.5);
    if (LOOK[season]?.snow) { snowCap(c, 74, 12, 24, 5, 3); snowCap(c, 161, 13, 22, 5, 4); snowCap(c, 8, 56, 44, 5, 5); }
  });
  rider(ctx, lookFromSeed(52), front, 88, t + 3);
  if (look) rider(ctx, look, back, 88, t);
  for (const wx of [54, 180]) wheel(ctx, L + wx, bottom - 18, 18, moving ? t * 10 : 0);
  return { windows: [front, back, [L + 90, y - 9, 62, 19]], lamp: [L, y + 70] };
}

// Two rails on sleepers in a bed of stones, sliding along with the ground.
export function rails(ctx, view, y, season) {
  const from = -(((view.camera % 26) + 26) % 26), snow = LOOK[season]?.snow;
  ctx.fillStyle = fade(ctx, 0, y - 5, 0, y + 24, mix('#B9AEC4', snow ? '#FFFFFF' : '#E6D2C0', 0.5), mix('#A79BB8', snow ? '#FFFFFF' : '#C9A890', 0.45)); ctx.fillRect(0, y - 5, view.width, 28);
  for (let x = from; x < view.width + 26; x += 26) rr(ctx, x, y + 1, 15, 9, 3, '#A07F78');
  for (const [dy, h] of [[-2, 3.4], [9, 4]]) { rr(ctx, -4, y + dy + 1.6, view.width + 8, h, 1.5, alpha(SHADOW, 0.5)); rr(ctx, -4, y + dy, view.width + 8, h - 1, 1.5, '#DAD4E6'); }
}
