// The fox cub (D153): trotting, sitting up and curled asleep. It is the last thing to spot on the
// walk home, and the friend who comes to live with you. `x`, `y` is the ground under it.

import { SHADOW, alpha, darker, lighter, dot, fade } from './paint.js';

const COAT = '#F0955C', CREAM = '#FFF3E2', SOCK = '#6B5470', NOSE = '#4A3F5C';
const shape = (c, fill, draw) => { c.fillStyle = fill; c.beginPath(); draw(c); c.closePath(); c.fill(); };
const coat = (c, top, bottom) => fade(c, 0, top, 0, bottom, lighter(COAT, 0.28), COAT, darker(COAT, 0.12));

// The tail from its root: a fat brush with a cream tip, swinging by `swing`.
function tail(c, x, y, angle, long = 50) {
  c.save(); c.translate(x, y); c.rotate(angle);
  const brush = (p) => { p.moveTo(0, -4); p.bezierCurveTo(-long * 0.3, -17, -long * 0.8, -17, -long, -2); p.bezierCurveTo(-long * 0.8, 13, -long * 0.3, 11, 0, 5); };
  shape(c, coat(c, -16, 12), brush);
  c.save(); c.beginPath(); brush(c); c.clip(); shape(c, CREAM, (p) => { p.moveTo(-long * 0.66, -22); p.quadraticCurveTo(-long * 0.8, -4, -long * 0.62, 2); p.quadraticCurveTo(-long * 0.8, 8, -long * 0.66, 20); p.lineTo(-long - 8, 20); p.lineTo(-long - 8, -22); }); c.restore();
  c.restore();
}

// The head, looking to the right: big ears, cream cheeks and a small dark nose.
function head(c, x, y, { nod = 0, shut = false, happy = false, twitch = 0 }) {
  c.save(); c.translate(x, y); c.rotate(nod);
  for (const [dx, lean] of [[-11, -0.28], [6, 0.12]]) {
    c.save(); c.translate(dx, -10); c.rotate(lean + (dx < 0 ? twitch : 0));
    shape(c, darker(COAT, 0.08), (p) => { p.moveTo(-9, 4); p.quadraticCurveTo(-7, -14, 0, -21); p.quadraticCurveTo(8, -13, 9, 4); });
    shape(c, '#FFD9CF', (p) => { p.moveTo(-4.6, 2); p.quadraticCurveTo(-3.6, -9, 0, -14); p.quadraticCurveTo(4.6, -8, 5, 2); });
    c.fillStyle = SOCK; c.beginPath(); c.moveTo(-3, -16); c.quadraticCurveTo(-1, -20, 0, -21); c.quadraticCurveTo(2.4, -19, 4, -15.4); c.quadraticCurveTo(0.4, -17.6, -3, -16); c.fill();
    c.restore();
  }
  shape(c, coat(c, -16, 16), (p) => { p.moveTo(-19, 1); p.bezierCurveTo(-19, -14, -8, -17, 1, -16); p.bezierCurveTo(11, -15, 16, -7, 19, 0); p.quadraticCurveTo(28, 3, 29, 7); p.quadraticCurveTo(28, 11, 20, 12); p.bezierCurveTo(8, 18, -18, 18, -19, 1); });
  shape(c, CREAM, (p) => { p.moveTo(29, 7); p.quadraticCurveTo(28, 11, 20, 12); p.bezierCurveTo(10, 17, -8, 18, -15, 10); p.quadraticCurveTo(-4, 11, 2, 5); p.quadraticCurveTo(9, 0, 18, 4); p.quadraticCurveTo(25, 6, 29, 7); });
  dot(c, 27.6, 5.6, 3.1, NOSE, 2.5);
  if (shut || happy) { c.strokeStyle = NOSE; c.lineWidth = 1.9; c.lineCap = 'round'; for (const ex of [4, 16]) { c.beginPath(); if (happy) c.arc(ex, 0.6, 3.2, Math.PI * 1.1, Math.PI * 1.9); else c.arc(ex, -2.4, 3.2, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); } }
  else for (const [ex, r] of [[4, 3.4], [16, 2.9]]) { dot(c, ex, -1.6, r, NOSE, r * 1.15); dot(c, ex + 1, -2.9, r * 0.36, '#FFFFFF'); }
  dot(c, 1, 6.4, 3.6, 'rgba(246,140,140,0.42)', 2.4);
  if (!shut) { c.strokeStyle = alpha(NOSE, 0.75); c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(25, 9.6); c.quadraticCurveTo(20, happy ? 14.4 : 12.4, 16, happy ? 11 : 10.6); c.stroke(); }
  c.restore();
}
function leg(c, x, y, long, swing, far) {
  c.save(); c.translate(x, y); c.rotate(swing); c.lineCap = 'round';
  c.strokeStyle = far ? darker(COAT, 0.26) : COAT; c.lineWidth = 8.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, long * 0.6); c.stroke();
  c.strokeStyle = far ? darker(SOCK, 0.2) : SOCK; c.lineWidth = 7.4; c.beginPath(); c.moveTo(0, long * 0.52); c.lineTo(0, long); c.stroke(); dot(c, 2, long + 1, 4.8, far ? darker(SOCK, 0.2) : SOCK, 3);
  c.restore();
}

// `mode` is trot, sit or sleep; `happy` is being stroked, or pleased to see you.
export function drawFox(ctx, x, y, { mode = 'sit', t = 0, facing = 1, scale = 1, happy = false }) {
  ctx.save();
  ctx.translate(x, y);
  dot(ctx, 0, 1, (mode === 'sleep' ? 38 : 33) * scale, alpha(SHADOW, 0.26), 5 * scale);
  ctx.scale(facing * scale, scale);
  const c = ctx, twitch = Math.max(0, Math.sin(t * 1.3)) ** 14 * 0.4;
  if (mode === 'sleep') {
    // A round of fox with its tail over its nose, breathing slowly.
    const breath = 1 + Math.sin(t * 1.5) * 0.025;
    c.scale(1, breath);
    shape(c, coat(c, -36, 0), (p) => { p.moveTo(-36, -2); p.bezierCurveTo(-44, -26, -18, -39, 4, -36); p.bezierCurveTo(30, -34, 42, -14, 33, -2); });
    head(c, 18, -15, { nod: 0.3, shut: true, twitch });
    c.save(); c.translate(-30, -9); c.scale(-1, 1); tail(c, -2, 2, 0.05, 60); c.restore();
  } else if (mode === 'trot') {
    const s = t * 11, up = Math.abs(Math.sin(s)) * 2.6;
    c.translate(0, -up);
    leg(c, -15, -23, 21, Math.sin(s + 2.6) * 0.6, true); leg(c, 15, -23, 21, Math.sin(s) * 0.6, true);
    tail(c, -24, -29, 0.32 + Math.sin(s * 0.5) * 0.16);
    shape(c, coat(c, -42, -16), (p) => { p.moveTo(-29, -28); p.bezierCurveTo(-28, -43, 8, -42, 24, -42); p.bezierCurveTo(33, -34, 29, -17, 17, -17); p.bezierCurveTo(0, -14, -28, -13, -29, -28); });
    shape(c, CREAM, (p) => { p.moveTo(27, -36); p.bezierCurveTo(31, -26, 26, -17, 17, -17); p.quadraticCurveTo(17, -30, 27, -36); });
    leg(c, -18, -23, 21, Math.sin(s) * 0.6); leg(c, 18, -23, 21, Math.sin(s + 2.6) * 0.6);
    head(c, 29, -48, { nod: Math.sin(s) * 0.05, happy, twitch });
  } else {
    const wag = Math.sin(t * (happy ? 13 : 2.2)) * (happy ? 0.3 : 0.12);
    tail(c, -14, -8, -0.12 + wag, 52);
    shape(c, coat(c, -46, 0), (p) => { p.moveTo(-23, -2); p.bezierCurveTo(-29, -24, -10, -34, 0, -46); p.bezierCurveTo(12, -50, 20, -38, 19, -22); p.lineTo(18, -1); });
    shape(c, CREAM, (p) => { p.moveTo(17, -42); p.bezierCurveTo(22, -30, 20, -18, 14, -13); p.bezierCurveTo(6, -22, 6, -34, 17, -42); });
    dot(c, -10, -11, 13, lighter(COAT, 0.08), 11); dot(c, -5, -2, 9, SOCK, 3.4);
    leg(c, 11, -20, 18, 0.03, true); leg(c, 16, -20, 18, -0.05);
    head(c, 11, -56, { nod: happy ? -0.16 + Math.sin(t * 6) * 0.05 : Math.sin(t * 0.8) * 0.06, happy, twitch });
  }
  ctx.restore();
}
