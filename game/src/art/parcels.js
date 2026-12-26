// Rae's own parcel shop (D159): the things to pack, the cardboard boxes and the labels. Everything is
// painted as big as data/parcels.js says it is, so a box that looks too small is too small.

import { SHADOW, alpha, lighter, darker, rr, dot, fade, sprite } from './paint.js';
import { heart } from '../ui/spotting.js';
import { drawToy } from './story.js';
import { PLUM, write } from './workroom.js';

const oval = (c, x, y, rx, ry, colour, turn = 0) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); c.fill(); };
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };

// Each stands on 0 with its middle at 0.
const PAINT = {
  ring(c) {
    line(c, '#F2BE4B', 4.5, (p) => p.ellipse(0, -9, 9, 8.5, 0, 0, Math.PI * 2));
    c.fillStyle = fade(c, -9, -30, 9, -16, '#E4F8FF', '#7FC4EC'); c.beginPath(); c.moveTo(-9, -25); c.lineTo(-5, -30); c.lineTo(5, -30); c.lineTo(9, -25); c.lineTo(0, -16); c.fill();
  },
  watch(c) { rr(c, -20, -17, 40, 10, 5, fade(c, -20, 0, 20, 0, '#E79BB0', '#D97C96')); dot(c, 0, -12, 12, '#F2BE4B'); dot(c, 0, -12, 9, '#FFFDF6'); line(c, PLUM, 1.8, (p) => { p.moveTo(0, -18); p.lineTo(0, -12); p.lineTo(4.5, -10); }); },
  cupcake(c) {
    c.fillStyle = fade(c, 0, -17, 0, 0, '#F3C98E', '#D9A469'); c.beginPath(); c.moveTo(-14, -17); c.lineTo(14, -17); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill();
    for (const [x, y, r] of [[-9, -18, 8], [9, -18, 8], [0, -20, 10], [0, -27, 6]]) dot(c, x, y, r, '#F9B7CB'); dot(c, 0, -32, 4, '#E45A6C');
    for (const [x, y] of [[-8, -20], [6, -22], [1, -17]]) dot(c, x, y, 1.6, '#FFF6D6');
  },
  mug(c) { line(c, '#74B3D8', 6, (p) => p.arc(20, -25, 9, -1.3, 1.3)); rr(c, -29, -48, 46, 48, [5, 5, 13, 13], fade(c, -29, 0, 17, 0, '#B5DDF2', '#7DBDE0')); heart(c, -6, -23, 11); oval(c, -6, -47, 20, 3, '#5F9FC4'); },
  book(c) {
    rr(c, -25, -64, 50, 64, 5, fade(c, -25, 0, 25, 0, '#8E7CC8', '#A996DC')); rr(c, 18, -61, 5, 58, 1, '#FFFBEF'); rr(c, -25, -64, 8, 64, [5, 0, 0, 5], '#7665B0');
    dot(c, 2, -38, 13, '#FFE08A'); dot(c, 7, -41, 11, '#9A88D0'); rr(c, -9, -18, 22, 4, 2, '#F3ECFF'); rr(c, -6, -11, 16, 3, 1.5, '#F3ECFF');
  },
  hat(c) {
    oval(c, 0, -7, 40, 7, '#E3BC76'); oval(c, 0, -9, 40, 7, '#F6DA9C'); c.fillStyle = fade(c, 0, -38, 0, -8, '#FBE6B6', '#EFCB85'); c.beginPath(); c.moveTo(-23, -10); c.quadraticCurveTo(-22, -38, 0, -38); c.quadraticCurveTo(22, -38, 23, -10); c.fill();
    rr(c, -23.5, -17, 47, 8, 2, '#EC7892'); dot(c, 17, -14, 5, '#FFFDF6'); dot(c, 17, -14, 2, '#F2BE4B');
  },
  lamp(c) {
    rr(c, -17, -7, 34, 7, 3.5, '#B98A72'); rr(c, -4, -54, 8, 50, 3, fade(c, -4, 0, 4, 0, '#E3BE94', '#B98A72')); dot(c, 0, -30, 9, '#F7A8C0');
    c.fillStyle = fade(c, -31, 0, 31, 0, '#FFF1C8', '#FFDD8E', '#F2BE62'); c.beginPath(); c.moveTo(-17, -106); c.lineTo(17, -106); c.lineTo(31, -52); c.lineTo(-31, -52); c.fill(); rr(c, -31, -55, 62, 5, 2.5, '#EC7892');
  },
  guitar(c) {
    rr(c, -2, -30, 52, 11, 3, '#A8745A'); rr(c, 44, -33, 16, 17, 5, '#8A5C48'); for (const x of [8, 18, 28, 38]) rr(c, x, -30, 1.6, 11, 0, '#F6E2B8');
    oval(c, -36, -24, 24, 24, '#E79A5A'); oval(c, -12, -24, 18, 18, '#E79A5A'); oval(c, -38, -27, 15, 14, '#F6B878'); dot(c, -20, -24, 7.5, '#7A4C3C'); rr(c, -45, -30, 4, 12, 2, '#7A4C3C');
    for (const y of [-28, -25, -22]) line(c, 'rgba(255,255,255,0.8)', 1, (p) => { p.moveTo(-42, y); p.lineTo(50, y); });
  },
  ball(c) {
    dot(c, 0, -49, 49, '#FFFDF8'); c.save(); c.beginPath(); c.arc(0, -49, 49, 0, Math.PI * 2); c.clip();
    ['#F28C98', '#FFD66B', '#8CCBE8'].forEach((colour, k) => { c.fillStyle = colour; c.beginPath(); c.moveTo(-8, -68); const a = k * 2.09 + 0.3; c.arc(-8, -68, 96, a, a + 1.05); c.fill(); });
    dot(c, 26, -20, 60, alpha(SHADOW, 0.1)); c.restore(); dot(c, -8, -68, 7, '#FFFDF8'); oval(c, -24, -78, 10, 5, 'rgba(255,255,255,0.7)', -0.6);
  },
};
const TOY = { cat: 0.72, dinosaur: 1 };
export function drawThing(ctx, thing, x, y, f = 1) {
  if (thing.toy) { const size = Math.round(96 * TOY[thing.id] * f); drawToy(ctx, thing.id, x, y - (thing.tall * f) / 2, size); return; }
  const w = thing.wide + 12, h = thing.tall + 12;
  sprite(ctx, `parcel-${thing.id}-${f}`, x - (w / 2) * f, y - (h - 6) * f, w * f, h * f, (c) => { c.scale(f, f); c.translate(w / 2, h - 6); PAINT[thing.id](c); });
}

const CARD = '#E2B989';
// An empty box with its flaps open. What it holds is the space between its sides.
export function openBox(ctx, box, x, y, { on = false, t = 0 } = {}) {
  const { wide: w, tall: h } = box, lift = on ? Math.abs(Math.sin(t * 4)) * 4 : 0, top = y - h - lift;
  dot(ctx, x, y + 2, w * 0.62, alpha(SHADOW, 0.28), 6);
  for (const s of [-1, 1]) { ctx.fillStyle = darker(CARD, 0.1); ctx.beginPath(); ctx.moveTo(x + s * (w / 2 + 4), top + 2); ctx.lineTo(x + s * (w / 2 + 22), top - 12); ctx.lineTo(x + s * (w / 2 + 18), top + 10); ctx.closePath(); ctx.fill(); }
  rr(ctx, x - w / 2 - 5, top - 7, w + 10, 16, 3, darker(CARD, 0.32));
  rr(ctx, x - w / 2 - 5, top, w + 10, h + 1, [2, 2, 7, 7], fade(ctx, 0, top, 0, y, lighter(CARD, 0.28), CARD, darker(CARD, 0.08)));
  heart(ctx, x, top + h / 2, Math.min(15, h * 0.24));
}
// Taped shut, with room for the label. `label` is stuck on once it is chosen.
export function shutBox(ctx, box, x, y, { label = null, f = 1 } = {}) {
  const w = (box.wide + 10) * f, h = (box.tall + 5) * f, top = y - h;
  dot(ctx, x, y + 2, w * 0.58, alpha(SHADOW, 0.28), 6 * f);
  rr(ctx, x - w / 2, top, w, h, 6 * f, fade(ctx, 0, top, 0, y, lighter(CARD, 0.34), CARD, darker(CARD, 0.1)));
  rr(ctx, x - w * 0.09, top, w * 0.18, h, 1, 'rgba(255,240,214,0.75)'); rr(ctx, x - w / 2, top + h * 0.16, w, 2 * f, 1, darker(CARD, 0.18));
  if (label) { rr(ctx, x - w * 0.34, top + h * 0.36, w * 0.68, h * 0.42, 3 * f, '#FFFDF8'); for (const k of [0, 1]) rr(ctx, x - w * 0.26, top + h * (0.46 + k * 0.14), w * (k ? 0.36 : 0.5), 2.4 * f, 1, '#A995C4'); }
}

// A label to stick on: a pink edge, a stamp, who it is for and where they live, big enough to check.
export function labelCard(ctx, label, x, y, w, h, { on = false } = {}) {
  rr(ctx, x, y + 4, w, h, 13, alpha(SHADOW, 0.25)); rr(ctx, x, y, w, h, 13, on ? '#FFF1C4' : '#FFFDF8');
  ctx.strokeStyle = on ? '#F2B84B' : '#F2C3CF'; ctx.lineWidth = on ? 3 : 1.8; ctx.stroke();
  rr(ctx, x + w - 42, y + 11, 27, 32, 3, '#CFE6F4'); heart(ctx, x + w - 28.5, y + 28, 9);
  write(ctx, label.who, x + 46, y + 28, { size: 16 }); write(ctx, `${label.number} ${label.road}`, x + 46, y + 51, { size: 18, weight: 800 });
}
