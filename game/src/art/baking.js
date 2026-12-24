// What goes into a bake, and the secret bakes that come out (D157), painted soft. A thing from the
// pantry is drawn round its middle, about 44 across; a bake stands on y, about 80 across.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, scatter } from './paint.js';
import { drawIngredient, CHOCOLATE } from './food.js';

const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
const shape = (c, colour, path) => { c.fillStyle = colour; c.beginPath(); path(c); c.closePath(); c.fill(); };
const jar = (c, colour, lid) => {
  dot(c, 0, 19, 17, alpha(SHADOW, 0.22), 3.4);
  rr(c, -15, -10, 30, 29, 9, fade(c, -15, 0, 15, 0, lighter(colour, 0.4), colour, darker(colour, 0.15)));
  rr(c, -13, -17, 26, 9, 4, fade(c, 0, -17, 0, -8, lighter(lid, 0.4), lid)); rr(c, -10, -5, 4, 15, 2, 'rgba(255,255,255,0.5)'); rr(c, -9, 1, 18, 11, 4, '#FFFBF2');
};
function seed(c, x, y, turn, s = 1) { c.save(); c.translate(x, y); c.rotate(turn); dot(c, 0, 0, 3.4 * s, '#8E6B52', 1.9 * s); dot(c, -0.6, -0.5, 1.8 * s, '#EAD3A8', 0.8 * s); c.restore(); }
const pip = (c, x, y, r) => { line(c, '#9C7060', 2, (p) => { p.moveTo(x, y - r * 0.8); p.quadraticCurveTo(x, y - r * 1.25, x + 2, y - r * 1.5); }); c.save(); c.translate(x + r * 0.5, y - r * 1.2); c.rotate(-0.4); dot(c, 0, 0, r * 0.42, '#8FCB8C', r * 0.22); c.restore(); };
function apple(c, x, y, r, colour) { ball(c, x - r * 0.3, y, r * 0.8, colour, r * 0.92); ball(c, x + r * 0.3, y, r * 0.8, colour, r * 0.92); dot(c, x - r * 0.45, y - r * 0.35, r * 0.18, 'rgba(255,255,255,0.75)', r * 0.28); pip(c, x, y, r); }

const PANTRY = {
  dough(c) { dot(c, 0, 14, 22, alpha(SHADOW, 0.22), 4); ball(c, 0, 1, 20, '#F3DFB6', 14); line(c, alpha('#C79C62', 0.4), 2, (p) => { p.moveTo(-9, -3); p.quadraticCurveTo(0, 3, 9, -4); }); dot(c, 13, 10, 2, '#FFFFFF'); dot(c, -14, 9, 1.6, '#FFFFFF'); },
  pastry(c) {
    dot(c, 0, 15, 23, alpha(SHADOW, 0.22), 4);
    for (const [k, w] of [[0, 40], [1, 38], [2, 40]]) rr(c, -w / 2, 7 - k * 8, w, 8, 4, fade(c, 0, 7 - k * 8, 0, 15 - k * 8, '#FFF0C9', '#E9C78C'));
    c.save(); c.translate(0, -15); c.rotate(-0.12); rr(c, -15, -5, 30, 10, 5, fade(c, 0, -5, 0, 5, '#E9BE97', '#C08E68')); for (const s of [-1, 1]) rr(c, s * 20 - 5, -2.6, 10, 5.2, 2.6, '#F28C98'); c.restore();
  },
  cakemix(c) {
    dot(c, 0, 19, 18, alpha(SHADOW, 0.22), 3.6);
    shape(c, fade(c, -16, 0, 16, 0, '#FFF1F4', '#F9C3D0', '#E9A0B4'), (p) => { p.moveTo(-15, -13); p.lineTo(15, -13); p.quadraticCurveTo(18, 4, 16, 19); p.lineTo(-16, 19); p.quadraticCurveTo(-18, 4, -15, -13); });
    rr(c, -16, -18, 32, 8, 3, '#FFFBF4'); dot(c, 0, 4, 9.5, '#FFFBF4'); shape(c, '#F2B84B', (p) => { p.moveTo(-6, 9); p.lineTo(-4, 1); p.quadraticCurveTo(0, -6, 4, 1); p.lineTo(6, 9); }); dot(c, 0, -3, 1.8, '#E4526A');
  },
  jam(c) { jar(c, '#E4526A', '#F6A6B4'); ball(c, 0, 6.5, 3.6, '#E4526A'); },
  honey(c) { jar(c, '#F6B73C', '#C08E68'); line(c, '#E39A2C', 2, (p) => { p.moveTo(0, 2); p.lineTo(4, 4.4); p.lineTo(4, 8.8); p.lineTo(0, 11); p.lineTo(-4, 8.8); p.lineTo(-4, 4.4); p.closePath(); }); },
  chocolate: (c) => drawIngredient(c, 'chocolate', 0, 0), cinnamon: (c) => drawIngredient(c, 'cinnamon', 0, -2),
  butter(c) { dot(c, 0, 13, 25, '#E6DDEE', 6); dot(c, 0, 11, 25, '#FFFFFF', 5.6); rr(c, -17, -6, 34, 16, 4, fade(c, 0, -6, 0, 10, '#FFF0A8', '#F6CF5C')); shape(c, '#FFF7CF', (p) => { p.moveTo(-15, -6); p.lineTo(-9, -12); p.lineTo(21, -12); p.lineTo(17, -6); }); rr(c, 6, -8, 3, 17, 1, 'rgba(214,160,60,0.35)'); },
  icing(c) { shape(c, fade(c, -14, 0, 14, 0, '#FFFFFF', '#FBD3E0', '#EBA9C2'), (p) => { p.moveTo(-15, -14); p.quadraticCurveTo(0, -20, 15, -14); p.lineTo(4, 11); p.lineTo(-4, 11); }); rr(c, -16, -19, 32, 7, 3.5, '#F59DB0'); shape(c, '#C9B9DE', (p) => { p.moveTo(-4, 11); p.lineTo(4, 11); p.lineTo(0, 17); }); dot(c, 0, 19, 4, '#FFFFFF', 2.6); dot(c, 6, 20, 2, '#FFFFFF', 1.4); dot(c, -5, -7, 2.2, 'rgba(255,255,255,0.8)', 5); },
  candles(c) { for (const [x, h, colour] of [[-12, 24, '#8FC3EA'], [0, 30, '#F59DB0'], [12, 22, '#9FD9B4']]) { rr(c, x - 4, 17 - h, 8, h, 3, fade(c, x - 4, 0, x + 4, 0, lighter(colour, 0.5), colour)); for (let k = 0; k < 3; k++) line(c, 'rgba(255,255,255,0.7)', 2, (p) => { p.moveTo(x - 3, 13 - k * 7); p.lineTo(x + 3, 10 - k * 7); }); line(c, '#8E7BA8', 1.4, (p) => { p.moveTo(x, 17 - h); p.lineTo(x, 13 - h); }); dot(c, x, 10 - h, 3, '#FFB74D', 4.6); dot(c, x, 11 - h, 1.5, '#FFF3B0', 2.4); } },
  seeds(c) { dot(c, 0, 16, 20, alpha(SHADOW, 0.22), 4); shape(c, fade(c, -18, 0, 18, 0, '#F4DDC0', '#D9B392'), (p) => { p.moveTo(-14, -4); p.quadraticCurveTo(-21, 16, -12, 17); p.lineTo(12, 17); p.quadraticCurveTo(21, 16, 14, -4); }); dot(c, 0, -4, 14, '#C49A76', 6); const next = scatter(9); for (let i = 0; i < 16; i++) seed(c, (next() - 0.5) * 22, -5 - next() * 7, next() * 3); shape(c, '#FFF8E8', (p) => { p.roundRect(-8, 3, 16, 10, 3); }); seed(c, 0, 8, 0.6, 1.2); },
  sausage(c) { dot(c, 0, 15, 23, '#E6DDEE', 5.4); dot(c, 0, 13, 23, '#FFFFFF', 5); for (const [y, r, x] of [[5, 0.12, 2], [-6, -0.15, -1]]) { c.save(); c.translate(x, y); c.rotate(r); rr(c, -19, -6, 38, 12, 6, fade(c, 0, -6, 0, 6, '#F0A48C', '#C56F5E')); rr(c, -13, -4, 22, 2.6, 1.3, 'rgba(255,255,255,0.4)'); c.restore(); } },
  meat(c) { dot(c, 0, 16, 19, alpha(SHADOW, 0.22), 4); rr(c, -19, -9, 38, 26, [6, 6, 15, 15], fade(c, 0, -9, 0, 17, '#A8D0EC', '#7FA9D6')); for (const s of [-1, 1]) rr(c, s * 21 - 4, -5, 8, 7, 3.5, '#7FA9D6'); dot(c, 0, -9, 19, '#7A4C40', 7); for (const [x, y] of [[-9, -10], [2, -12], [10, -8], [-1, -7]]) ball(c, x, y, 4.4, '#A66B54', 3.4); dot(c, -5, -14, 5, 'rgba(255,240,220,0.4)', 1.6); },
  apples(c) { dot(c, 0, 15, 22, alpha(SHADOW, 0.22), 4); apple(c, -9, 3, 12, '#EE6A72'); apple(c, 11, 5, 10.5, '#A9D06E'); },
  cheese(c) { dot(c, 0, 14, 22, alpha(SHADOW, 0.22), 4); shape(c, fade(c, 0, -14, 0, 0, '#FFF3B4', '#FFE07A'), (p) => { p.moveTo(-20, 0); p.lineTo(8, -15); p.quadraticCurveTo(20, -12, 20, 0); }); rr(c, -20, -1, 40, 15, [1, 1, 5, 5], fade(c, 0, -1, 0, 14, '#FFD75E', '#F0B73C')); for (const [x, y, r] of [[-9, 6, 3.6], [4, 9, 2.6], [12, 4, 3.2], [6, -7, 2.4]]) dot(c, x, y, r, '#E3A233', r * 0.85); },
};
export function drawPantry(ctx, id, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); PANTRY[id](ctx); ctx.restore(); }

const CRUST = ['#FFE3A6', '#F0BD74', '#CE8F52'];
const crumbs = (c, n, wide, seedAt) => { const next = scatter(seedAt); for (let i = 0; i < n; i++) dot(c, (next() - 0.5) * wide, -next() * 3, 0.9 + next() * 1.3, '#E3B06C'); };
function plate(c, w = 50) { dot(c, 0, 4, w + 3, alpha(SHADOW, 0.24), 8); dot(c, 0, 0, w, '#E6DDEE', 9); dot(c, 0, -2, w, '#FFFFFF', 8.4); dot(c, 0, -2.6, w * 0.76, '#F6F0F8', 5.6); }
// A round sponge from the side: x is its middle, y its foot.
const sponge = (c, x, y, w, h, colours) => { rr(c, x - w / 2, y - h, w, h, [h * 0.5, h * 0.5, h * 0.32, h * 0.32], fade(c, 0, y - h, 0, y, ...colours)); };

const BAKE = {
  applepuffs(c) {
    for (const [x, y, s] of [[-18, -5, 0.92], [16, -3, 1]]) {
      c.save(); c.translate(x, y); c.scale(s, s);
      shape(c, fade(c, 0, -34, 0, 0, ...CRUST), (p) => { p.moveTo(-26, 0); p.quadraticCurveTo(-22, -32, 0, -35); p.quadraticCurveTo(22, -32, 26, 0); p.quadraticCurveTo(0, 6, -26, 0); });
      for (const k of [-1, 0, 1]) { line(c, '#A8673A', 4.4, (p) => { p.moveTo(k * 10 - 4, -11); p.lineTo(k * 9 + 3, -23); }); line(c, '#F7D98C', 2.4, (p) => { p.moveTo(k * 10 - 4, -11); p.lineTo(k * 9 + 3, -23); }); }
      for (let k = 0; k < 7; k++) dot(c, -21 + k * 7, -2 + Math.sin(k * 0.52) * 2.6, 3.6, '#E3A967', 3); c.restore();
    }
    ball(c, 0, 0, 5, '#A9D06E', 4.2); crumbs(c, 10, 74, 3);
  },
  cinnamonswirls(c) {
    for (const [x, y, r] of [[-20, -16, 19], [20, -15, 18], [0, -31, 19]]) {
      ball(c, x, y, r, '#F0C382', r * 0.94); c.save(); c.translate(x, y);
      line(c, '#A8673F', 3.2, (p) => { for (let a = 0; a < 15; a += 0.35) { const d = 1 + a * r * 0.055; p.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.92); } });
      line(c, 'rgba(255,255,255,0.9)', 2.4, (p) => { p.moveTo(-r * 0.7, -r * 0.3); p.quadraticCurveTo(-r * 0.2, r * 0.2, 0, -r * 0.4); p.quadraticCurveTo(r * 0.4, -r * 0.7, r * 0.7, r * 0.1); }); c.restore();
    }
  },
  cheesetwists(c) {
    for (const [x, turn] of [[-22, -0.32], [22, 0.32], [-7, -0.1], [9, 0.12]]) {
      c.save(); c.translate(x * 0.6, -2); c.rotate(turn);
      rr(c, -6.5, -66, 13, 68, 6.5, fade(c, -6, 0, 6, 0, ...CRUST));
      for (let k = 0; k < 6; k++) { line(c, '#C98547', 2, (p) => { p.moveTo(-6, -8 - k * 9.6); p.quadraticCurveTo(0, -16 - k * 9.6, 6, -15 - k * 9.6); }); line(c, '#FFD24F', 2.6, (p) => { p.moveTo(-5, -11.5 - k * 9.6); p.quadraticCurveTo(0, -19 - k * 9.6, 5, -18 - k * 9.6); }); } c.restore();
    }
    rr(c, -18, -24, 36, 24, [5, 5, 10, 10], fade(c, -18, 0, 18, 0, '#CFE8F6', '#8FC3DC')); rr(c, -20, -27, 40, 7, 3.5, '#E3F2FA'); rr(c, -14, -17, 4, 12, 2, 'rgba(255,255,255,0.6)');
  },
  volcanocake(c) {
    shape(c, fade(c, -30, 0, 30, 0, '#A9745E', CHOCOLATE, '#6A4038'), (p) => { p.moveTo(-34, 0); p.quadraticCurveTo(-26, -8, -17, -38); p.quadraticCurveTo(0, -46, 17, -38); p.quadraticCurveTo(26, -8, 34, 0); p.quadraticCurveTo(0, 6, -34, 0); });
    dot(c, 0, -40, 16, '#5A332E', 5);
    shape(c, fade(c, 0, -46, 0, 4, '#C27A4E', '#9A5438', '#6E3A30'), (p) => { p.moveTo(-15, -41); p.quadraticCurveTo(0, -50, 15, -41); p.quadraticCurveTo(17, -26, 22, -20); p.quadraticCurveTo(23, -12, 17, -14); p.quadraticCurveTo(11, -22, 9, -29); p.quadraticCurveTo(7, -10, 11, -2); p.quadraticCurveTo(4, 5, -2, -2); p.quadraticCurveTo(-1, -18, -5, -28); p.quadraticCurveTo(-10, -20, -14, -12); p.quadraticCurveTo(-21, -11, -20, -20); p.quadraticCurveTo(-16, -28, -15, -41); });
    for (const [x, y, r] of [[-9, -56, 3.4], [2, -64, 4.4], [11, -55, 2.8]]) ball(c, x, y, r, '#B06A48'); dot(c, -5, -42, 6, 'rgba(255,236,214,0.45)', 1.8);
  },
  bumblebeecake(c) {
    ball(c, 0, -21, 31, '#F9C84F', 22);
    c.save(); c.beginPath(); c.ellipse(0, -21, 31, 22, 0, 0, Math.PI * 2); c.clip(); for (const x of [-13, 4, 21]) rr(c, x - 4.5, -46, 9, 50, 4, '#7A5146'); dot(c, -9, -34, 14, 'rgba(255,255,255,0.28)', 6); c.restore();
    for (const s of [-1, 1]) { c.save(); c.translate(-2 + s * 9, -43); c.rotate(s * 0.55); dot(c, 0, -5, 8, 'rgba(236,244,255,0.95)', 12); dot(c, -2, -9, 3, '#FFFFFF', 5); c.restore(); }
    for (const x of [-26, -19]) { dot(c, x, -23, 2, '#4C4562', 2.6); line(c, '#7A5146', 1.8, (p) => { p.moveTo(x + 2, -37); p.quadraticCurveTo(x, -44, x - 4, -45); }); dot(c, x - 4, -45, 2, '#7A5146'); }
    line(c, '#4C4562', 1.6, (p) => { p.arc(-22.5, -18, 3.4, 0.3, 2.8); }); dot(c, -28, -18, 2.4, 'rgba(240,120,120,0.55)', 1.6);
  },
  snowybuns(c) {
    for (const [x, y, r] of [[-20, -15, 20], [20, -14, 19], [0, -31, 20]]) {
      ball(c, x, y, r, '#EDB878', r * 0.86);
      shape(c, fade(c, 0, y - r, 0, y, '#FFFFFF', '#EEEAF8'), (p) => { p.moveTo(x - r * 0.92, y - r * 0.12); p.quadraticCurveTo(x - r * 0.8, y - r * 0.98, x, y - r * 0.98); p.quadraticCurveTo(x + r * 0.8, y - r * 0.98, x + r * 0.92, y - r * 0.12); p.quadraticCurveTo(x + r * 0.7, y + r * 0.34, x + r * 0.45, y - r * 0.02); p.quadraticCurveTo(x + r * 0.2, y + r * 0.42, x - r * 0.1, y); p.quadraticCurveTo(x - r * 0.4, y + r * 0.36, x - r * 0.55, y - r * 0.02); p.quadraticCurveTo(x - r * 0.8, y + r * 0.24, x - r * 0.92, y - r * 0.12); });
      for (const [dx, dy, colour] of [[-8, -11, '#8FC3EA'], [2, -13, '#F59DB0'], [9, -8, '#9FD9B4']]) dot(c, x + dx, y + dy, 1.6, colour);
    }
  },
  cloudcake(c) {
    sponge(c, 0, 0, 74, 21, ['#FFE3A6', '#F3C680', '#E0A661']);
    shape(c, '#E4526A', (p) => { p.moveTo(-36, -24); p.lineTo(36, -24); p.quadraticCurveTo(39, -19, 33, -17); p.quadraticCurveTo(27, -10, 21, -17); p.quadraticCurveTo(12, -13, 5, -17); p.quadraticCurveTo(-3, -8, -11, -17); p.quadraticCurveTo(-20, -13, -25, -17); p.quadraticCurveTo(-34, -13, -36, -24); });
    for (let k = 0; k < 8; k++) dot(c, -31 + k * 8.9, -25, 5.6, '#FFFDF8', 4); sponge(c, 0, -26, 72, 20, ['#FFEBBE', '#F6CE8C', '#E3AC66']);
    for (const [x, r] of [[-20, 9], [-7, 12], [9, 12], [22, 8.5]]) { dot(c, x, -46, r, '#FBC5D4', r * 0.8); dot(c, x - 2, -48, r * 0.7, '#FFE2EA', r * 0.5); }
    ball(c, 1, -59, 5, '#E4526A'); dot(c, -1, -61, 1.4, 'rgba(255,255,255,0.8)');
  },
  hedgehogs(c) {
    for (const [x, y, s] of [[-19, -2, 0.92], [20, 0, 1]]) {
      c.save(); c.translate(x, y); c.scale(s, s);
      shape(c, fade(c, 0, -32, 0, 0, '#D9A268', '#B57A48'), (p) => { p.moveTo(-14, 0); p.quadraticCurveTo(-15, -31, 6, -32); p.quadraticCurveTo(25, -29, 24, 0); });
      shape(c, fade(c, -28, 0, 0, 0, '#FFE6B4', '#F0C488'), (p) => { p.moveTo(-6, 0); p.quadraticCurveTo(-20, 1, -27, -5); p.quadraticCurveTo(-16, -11, -11, -20); p.quadraticCurveTo(0, -14, -2, 0); });
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) seed(c, -5 + k * 7.4 + (r % 2) * 3 - r * 0.6, -26 + r * 7.4 + k * 0.8, -0.7, 1.15);
      dot(c, -27, -5, 2.6, '#4C4562'); dot(c, -14, -10, 1.8, '#4C4562', 2.2); dot(c, -13, -4, 2.6, 'rgba(240,120,120,0.5)', 1.6); c.restore();
    }
  },
};
export function drawBake(ctx, id, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); plate(ctx); ctx.translate(0, -3); BAKE[id](ctx); ctx.restore(); }

// A mix that went wrong: a sad, wobbly heap, with whatever went in sticking out of the top.
export function drawFlop(ctx, picked, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); plate(ctx); ctx.translate(0, -3);
  const wob = Math.sin(t * 5) * 2;
  picked.forEach((id, i) => { ctx.save(); ctx.translate((i ? 15 : -14) + wob, -47); ctx.rotate(i ? 0.4 : -0.35); drawPantry(ctx, id, 0, 0, 0.62); ctx.restore(); });
  shape(ctx, fade(ctx, 0, -46, 0, 2, '#D9C49A', '#B99A78', '#8E7A78'), (p) => { p.moveTo(-40, 0); p.bezierCurveTo(-47, -18, -29, -18, -28 + wob, -31); p.bezierCurveTo(-24 + wob, -48, -8 + wob, -36, 2 + wob, -44); p.bezierCurveTo(20 + wob, -50, 30 + wob, -34, 27, -22); p.bezierCurveTo(44, -20, 46, -4, 39, 0); p.quadraticCurveTo(0, 7, -40, 0); });
  dot(ctx, -14 + wob, -33, 8, 'rgba(255,255,255,0.3)', 3.6); for (const [bx, by, r] of [[18, -12, 4], [-26, -9, 3], [6, -8, 2.4]]) ball(ctx, bx, by, r, '#C9AE8E');
  for (const e of [-8, 8]) { dot(ctx, e + wob, -25, 5, '#FFFFFF', 5.6); dot(ctx, e + wob, -23.4, 2.6, '#4C4562'); line(ctx, '#7E6A6E', 2, (p) => { p.moveTo(e + wob - 5, -32 + (e > 0 ? 0 : 3)); p.lineTo(e + wob + 5, -32 + (e > 0 ? 3 : 0)); }); }
  line(ctx, '#6E5A62', 2.4, (p) => { p.arc(wob, -9, 6, Math.PI * 1.15, Math.PI * 1.85); });
  ctx.restore();
}
