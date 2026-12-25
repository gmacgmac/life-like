// The things in Rae's story (D159): the toys, a present, her delivery scooter, the gold star over
// somebody waiting for her, and the photos in her memory book.

import { SHADOW, alpha, darker, lighter, rr, dot, fade, sprite } from './paint.js';
import { drawCharacter } from './character.js';
import { drawSky, drawHills, drawTree, flowerBed, halo, LOOK } from './scenery.js';
import { star } from './decorations.js';
import { CAST } from '../../data/story.js';
import { TOYS } from '../../data/toys.js';

const RED = '#E8736C', BLUE = '#7DB4E6', CREAM = '#FFF6E8', INK = '#4A3F5C';
const oval = (c, x, y, rx, ry, colour, turn = 0) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); c.fill(); };
const eyes = (c, x, y, gap = 7) => { for (const s of [-1, 1]) { dot(c, x + s * gap, y, 2.8, INK); dot(c, x + s * gap + 0.9, y - 1, 0.9, '#FFFFFF'); } };
const smile = (c, x, y, r = 4) => { c.strokeStyle = INK; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, 0.3, Math.PI - 0.3); c.stroke(); };
const wheel = (c, x, y, r) => { dot(c, x, y, r, '#5D5570'); dot(c, x, y, r * 0.55, '#FFE3A0'); };

// Stripes or spots over the body, cut to its shape. `shape` traces the body.
function patterned(c, shape, colour, pattern, light) {
  c.save();
  c.beginPath(); shape(c); c.fillStyle = fade(c, 0, -34, 0, 34, lighter(colour, 0.28), colour, darker(colour, 0.12)); c.fill(); c.clip();
  if (pattern === 'stripes') for (let x = -60; x < 60; x += 17) { c.fillStyle = light; c.beginPath(); c.moveTo(x, -50); c.lineTo(x + 7, -50); c.lineTo(x + 1, 50); c.lineTo(x - 6, 50); c.fill(); }
  else for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) dot(c, -50 + k * 17 + (r % 2) * 8.5, -38 + r * 15, 4.1, light);
  c.restore();
}

// Each toy is painted about 90 across, round its own middle.
const PAINT = {
  tiger(c, p) {
    for (const s of [-1, 1]) { dot(c, s * 17, -34, 9, RED); dot(c, s * 17, -33, 4.6, '#F9C6BE'); oval(c, s * 22, 34, 11, 8, darker(RED, 0.12)); }
    p((q) => q.ellipse(0, 18, 27, 24, 0, 0, Math.PI * 2)); p((q) => q.ellipse(0, -14, 29, 24, 0, 0, Math.PI * 2));
    oval(c, 0, -5, 13, 9, CREAM); dot(c, 0, -9, 3.2, INK); eyes(c, 0, -18, 12); smile(c, 0, -7);
  },
  octopus(c, p) {
    c.strokeStyle = RED; c.lineWidth = 9; c.lineCap = 'round';
    for (let k = 0; k < 6; k++) { const x = -30 + k * 12; c.beginPath(); c.moveTo(x * 0.7, 6); c.quadraticCurveTo(x * 1.5, 22, x * 1.1 + (k % 2 ? 7 : -7), 36); c.stroke(); }
    p((q) => q.ellipse(0, -10, 32, 29, 0, 0, Math.PI * 2)); eyes(c, 0, -8, 10); smile(c, 0, -1, 5);
  },
  cat(c, p) {
    c.fillStyle = BLUE; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 27, -22); c.lineTo(s * 24, -46); c.lineTo(s * 7, -34); c.fill(); oval(c, s * 20, 35, 11, 7, darker(BLUE, 0.12)); }
    c.strokeStyle = BLUE; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, 28); c.quadraticCurveTo(48, 24, 41, 2); c.stroke();
    p((q) => q.ellipse(0, 18, 26, 23, 0, 0, Math.PI * 2)); p((q) => q.ellipse(0, -14, 30, 23, 0, 0, Math.PI * 2));
    oval(c, 0, -6, 11, 7, CREAM); dot(c, 0, -9, 2.6, '#F29DB0'); eyes(c, 0, -18, 12); smile(c, 0, -8);
  },
  dinosaur(c, p) {
    c.fillStyle = '#FFD98A'; for (const [x, y] of [[-34, 2], [-22, -13], [-7, -23], [8, -37]]) { c.beginPath(); c.moveTo(x - 8, y + 6); c.lineTo(x - 5, y - 12); c.lineTo(x + 8, y + 2); c.fill(); }
    for (const x of [-16, 12]) rr(c, x - 7, 22, 15, 19, 6, darker(BLUE, 0.15));
    p((q) => { q.moveTo(-52, 26); q.quadraticCurveTo(-30, 18, -26, 0); q.quadraticCurveTo(-8, -26, 6, -24); q.quadraticCurveTo(10, -44, 30, -42); q.quadraticCurveTo(48, -40, 46, -26); q.quadraticCurveTo(42, -15, 26, -16); q.quadraticCurveTo(32, 32, 4, 32); q.quadraticCurveTo(-30, 36, -52, 26); });
    dot(c, 29, -31, 3.2, INK); dot(c, 30, -32, 1, '#FFFFFF'); smile(c, 38, -26, 4);
  },
  'fire-engine'(c, p) {
    rr(c, -40, -30, 60, 6, 3, '#D9B392'); for (let x = -36; x < 18; x += 9) rr(c, x, -34, 3, 13, 1.5, '#D9B392');
    p((q) => q.roundRect(-46, -20, 92, 40, [8, 16, 8, 8])); rr(c, 20, -14, 19, 15, 5, '#E3F3FA'); rr(c, 22, -28, 11, 8, 4, BLUE); eyes(c, 30, -6, 4.6);
    wheel(c, -26, 24, 12); wheel(c, 26, 24, 12);
  },
  car(c, p) {
    rr(c, -46, -20, 7, 22, 3, darker(RED, 0.2)); dot(c, -2, -16, 15, '#FFE3C4'); rr(c, -17, -32, 30, 14, [14, 14, 3, 3], '#FFD04D');
    p((q) => { q.moveTo(-44, 18); q.lineTo(-42, -4); q.quadraticCurveTo(10, -14, 48, 8); q.quadraticCurveTo(50, 18, 44, 18); q.closePath(); });
    eyes(c, 0, -14, 5); wheel(c, -26, 20, 13); wheel(c, 28, 21, 12);
  },
  train(c, p) {
    rr(c, 16, -38, 12, 24, 3, '#5D5570'); rr(c, 12, -42, 20, 8, 4, '#FFD04D'); rr(c, -44, -36, 34, 9, 4, '#FFD04D');
    p((q) => { q.roundRect(-40, -30, 28, 48, 6); q.roundRect(-16, -16, 58, 34, [6, 17, 17, 6]); });
    rr(c, -34, -23, 15, 15, 4, '#FFF1C8'); eyes(c, 28, -3, 5); smile(c, 28, 2, 4); for (const x of [-28, 2, 28]) wheel(c, x, 24, 10);
  },
  bus(c, p) {
    p((q) => q.roundRect(-46, -34, 92, 54, 12)); for (const x of [-37, -14, 9]) rr(c, x, -26, 18, 17, 5, '#FFF1C8'); rr(c, 31, -26, 12, 30, 4, '#E3F3FA');
    for (const x of [-28, 5]) { eyes(c, x, -18, 4); smile(c, x, -16, 3); } wheel(c, -25, 24, 12); wheel(c, 25, 24, 12);
  },
};
export function drawToy(ctx, id, x, y, size) {
  const toy = TOYS.find((t) => t.id === id), f = size / 96;
  sprite(ctx, `toy-${id}-${size}`, x - size * 0.65, y - size * 0.65, size * 1.3, size * 1.3, (c) => {
    c.translate(size * 0.65, size * 0.65); c.scale(f, f);
    dot(c, 0, 40, 40, alpha(SHADOW, 0.25), 6);
    PAINT[id](c, (shape) => patterned(c, shape, toy.colour === 'red' ? RED : BLUE, toy.pattern, CREAM));
  });
}

export function giftBox(ctx, x, y, size) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 60, size / 60);
  rr(ctx, -26, -18, 52, 42, 6, fade(ctx, 0, -18, 0, 24, '#CDB4EE', '#A98FD6')); rr(ctx, -30, -24, 60, 14, 5, '#DCC8F4');
  rr(ctx, -5, -24, 10, 48, 2, '#FFD75E');
  for (const s of [-1, 1]) oval(ctx, s * 10, -32, 11, 6.5, '#FFD75E', s * -0.5); dot(ctx, 0, -28, 5, '#F2B84B');
  ctx.restore();
}

// Her delivery scooter, its middle at x, wheels on the ground. `rider` is drawn between the seat and
// the front, so she stands on the footplate behind the handlebar.
export const SCOOTER = { hold: [27, -76], step: 21 };
export function drawScooter(ctx, x, ground, facing, { roll = 0, rider = null } = {}) {
  const MINT = '#8FD3B8', tyre = (wx) => { dot(ctx, wx, -15, 15, '#5D5570'); dot(ctx, wx, -15, 8.5, '#EFEAF4'); ctx.strokeStyle = '#B9B0CC'; ctx.lineWidth = 2; ctx.beginPath(); for (const a of [0, Math.PI / 2]) { ctx.moveTo(wx + Math.cos(roll + a) * 7, -15 + Math.sin(roll + a) * 7); ctx.lineTo(wx - Math.cos(roll + a) * 7, -15 - Math.sin(roll + a) * 7); } ctx.stroke(); };
  ctx.save(); ctx.translate(x, ground); ctx.scale(facing, 1);
  dot(ctx, 0, 1, 62, alpha(SHADOW, 0.3), 7);
  tyre(-40);
  rr(ctx, -66, -52, 52, 34, [16, 14, 12, 12], fade(ctx, 0, -52, 0, -18, lighter(MINT, 0.35), MINT, darker(MINT, 0.14)));
  rr(ctx, -58, -61, 46, 11, 5.5, '#8A6A5C');
  rr(ctx, -72, -100, 42, 40, 7, fade(ctx, 0, -100, 0, -60, '#F3D2A8', '#D9AC7E')); rr(ctx, -55, -100, 8, 40, 1, '#F7A8C0');
  dot(ctx, -67, -38, 4, '#EE6F6F');
  if (rider) { ctx.save(); ctx.scale(facing, 1); rider(); ctx.restore(); }
  rr(ctx, -20, -25, 58, 9, 4, darker(MINT, 0.1));
  tyre(42);
  ctx.fillStyle = fade(ctx, 0, -80, 0, -18, lighter(MINT, 0.4), MINT); ctx.beginPath(); ctx.moveTo(24, -20); ctx.quadraticCurveTo(26, -58, 30, -78); ctx.quadraticCurveTo(41, -80, 42, -70); ctx.quadraticCurveTo(44, -44, 58, -30); ctx.quadraticCurveTo(50, -36, 38, -26); ctx.closePath(); ctx.fill();
  dot(ctx, 40, -68, 7, '#FFF1B0'); dot(ctx, 40, -68, 4.4, '#FFFBE6');
  ctx.strokeStyle = '#6E6382'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(34, -78); ctx.lineTo(28, -95); ctx.lineTo(20, -97); ctx.stroke();
  ctx.restore();
}
// Standing for sale, with its price swinging from the handlebar.
export function drawForSale(ctx, x, ground, price, t) {
  drawScooter(ctx, x, ground, -1);
  ctx.save(); ctx.translate(x - 20, ground - 94); ctx.rotate(Math.sin(t * 1.8) * 0.1);
  ctx.strokeStyle = '#8A7AA0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 13); ctx.stroke();
  rr(ctx, -19, 12, 38, 21, 7, '#FFF1B8'); ctx.strokeStyle = '#F2B84B'; ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '800 12px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(price.replace('.00', ''), 0, 27);
  ctx.restore();
}
export function drawRider(ctx, look, x, ground, { facing = 1, roll = 0, breath = 0, mood }) {
  const bump = Math.sin(roll * 2) * 0.8;
  drawScooter(ctx, x, ground, facing, { roll, rider: () => drawCharacter(ctx, look, { x: 2 * facing, y: -SCOOTER.step + bump, height: 184, facing, pose: { breath }, hold: SCOOTER.hold, mood }) });
}

// Somebody has a mission for you: a gold star, bobbing, with a soft glow.
export function drawMissionStar(ctx, x, y, t) {
  const bob = Math.sin(t * 3) * 4;
  halo(ctx, x, y + bob, 44, '#FFE08A', 0.8);
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(t * 1.6) * 0.14); star(ctx, 0, 1.5, 17, '#E0A23A'); star(ctx, 0, 0, 16, '#FFD04D'); star(ctx, -2, -3, 6, '#FFF1B8'); ctx.restore();
}

// What the photo shows beside the two of them.
const BESIDE = {
  present: (c, { toy }) => { if (toy) drawToy(c, toy, 268, 158, 66); },
  freepost: (c) => { for (let k = 0; k < 5; k++) { c.save(); c.translate(262 + (k % 2) * 6, 184 - k * 9); c.rotate((k % 2 ? 1 : -1) * 0.07); rr(c, -23, -14, 46, 28, 4, '#FFFDF8'); c.strokeStyle = '#D9BDD4'; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.moveTo(-21, -12); c.lineTo(0, 2); c.lineTo(21, -12); c.stroke(); dot(c, 0, 2, 3.4, '#EC7892'); c.restore(); } },
  scooter: (c) => { c.save(); c.translate(252, 196); c.scale(0.8, 0.8); drawScooter(c, 0, 0, -1); c.restore(); },
};
// A photo with a white edge, `w` wide, its middle at x, y.
export function drawPhoto(ctx, mission, x, y, w, { look, season = 'summer', toy = null, tilt = 0 }) {
  const f = w / 340, L = LOOK[season];
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(f, f); ctx.translate(-170, -140);
  rr(ctx, 3, 6, 340, 280, 10, alpha(SHADOW, 0.35)); rr(ctx, 0, 0, 340, 280, 10, '#FFFDF8');
  ctx.save(); rr(ctx, 14, 14, 312, 206, 6); ctx.clip(); ctx.translate(14, 14);
  const view = { width: 312, height: 206, camera: 200 };
  drawSky(ctx, view, 150, { season, time: 15 * 60, t: 0 }); drawHills(ctx, view, 150, season);
  drawTree(ctx, 34, 160, season, 3, 0, 0.7);
  ctx.fillStyle = fade(ctx, 0, 146, 0, 206, lighter(L.grass, 0.25), L.grass); ctx.fillRect(0, 152, 312, 60);
  flowerBed(ctx, 4, 206, 70, season, 4); flowerBed(ctx, 220, 206, 80, season, 9);
  BESIDE[mission.id]?.(ctx, { toy });
  const them = CAST[mission.who].look, small = (them.height ?? 1) < 0.85, gap = small ? 34 : 50, arms = [gap + 8, -164 * (them.height ?? 1) * 0.6];
  drawCharacter(ctx, { ...them, mood: 'glad' }, { x: 138 + gap, y: 202, height: 164, facing: -1, pose: {}, hold: arms });
  drawCharacter(ctx, { ...look, feel: null, mood: 'glad' }, { x: 138, y: 202, height: 164, facing: 1, pose: {}, hold: arms });
  ctx.restore();
  ctx.restore();
}
