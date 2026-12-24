// The rooms you work in, in the soft look (D155): papered walls and a striped valance in the shop's
// own colour, so you always know where you work, with a window on the season outside. Also the boss
// and the bodyguard, the slip that says how the shift is going, and the answers you choose from.

import { drawHotelWindow } from './interior.js';
import { lampLight } from './hotelstyle.js';
import { drawCharacter } from './character.js';
import { drawGroundShadow } from './effects.js';
import { lampsLit } from './scenery.js';
import { ROUNDED, SHADOW, alpha, mix, lighter, darker, rr, dot, fade, sprite, scatter, grain } from './paint.js';
import { BOSS_LOOK, BODYGUARD_LOOK } from '../../data/jobs.js';
import { paper } from '../ui/card.js';
import { MAX_MISTAKES } from '../engine/office.js';

export const FLOOR = 430, PLUM = '#5A4B6C', GOOD = '#2B7F5F', BAD = '#B8475A';
export const WOOD = '#D9B392';
const CREAM = '#FFF6EA';

export function write(ctx, words, x, y, { size = 14, weight = 700, colour = PLUM, align = 'left', most } = {}) {
  ctx.font = `${weight} ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = align;
  ctx.fillText(words, x, y, most); ctx.textAlign = 'left';
}

// Walls, a skirting board and big soft tiles, painted once for each shop's colour.
export function workWalls(ctx, view, colour) {
  const wall = mix(colour, CREAM, 0.7), w = view.width, h = view.height;
  sprite(ctx, `work-walls-${colour}`, 0, 0, w, h, (c) => {
    c.fillStyle = fade(c, 0, 0, 0, FLOOR, lighter(wall, 0.6), lighter(wall, 0.2), wall); c.fillRect(0, 0, w, FLOOR);
    for (let x = 0; x < w; x += 60) { c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x, 0, 30, FLOOR); }
    for (let row = 0; row < 9; row++) for (let x = 45 + (row % 2) * 60; x < w; x += 120) {
      const y = 58 + row * 42, leaf = alpha(mix(colour, wall, 0.35), 0.34);
      c.fillStyle = leaf; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 5, y, 4.6, 2, -s * 0.7, 0, Math.PI * 2); c.fill(); }
      dot(c, x, y - 6, 2.4, leaf);
    }
    // The floor, its tiles wider the nearer they are.
    const floor = mix(colour, '#F4E8E4', 0.86), next = scatter(155);
    c.fillStyle = fade(c, 0, FLOOR, 0, h, darker(floor, 0.05), lighter(floor, 0.3)); c.fillRect(0, FLOOR, w, h - FLOOR);
    [[0, 24], [24, 60], [60, 116]].forEach(([a, b], r) => {
      for (let k = -1; k < 14; k++) if ((k + r) % 2) {
        const at = (x, y) => [480 + (x - 480) * (1 + y / 260), FLOOR + y];
        c.fillStyle = alpha(next() < 0.5 ? darker(floor, 0.22) : '#FFFFFF', 0.42); c.beginPath();
        c.moveTo(...at(k * 80 + 3, a + 2)); c.lineTo(...at(k * 80 + 77, a + 2)); c.lineTo(...at(k * 80 + 77, b - 2)); c.lineTo(...at(k * 80 + 3, b - 2)); c.closePath(); c.fill();
      }
    });
    c.fillStyle = fade(c, 0, FLOOR, 0, FLOOR + 22, alpha(SHADOW, 0.26), alpha(SHADOW, 0)); c.fillRect(0, FLOOR, w, 22);
    rr(c, -8, FLOOR - 15, w + 16, 17, 6, fade(c, 0, FLOOR - 15, 0, FLOOR, '#FFFDF8', '#E9DCE4'));
    grain(c, w, h, 156, 0.028);
    valance(c, w, colour);
  });
}
// A striped cloth edge along the top, the way the shop's own awning looks outside.
function valance(c, w, colour) {
  const n = 24, step = w / n;
  c.fillStyle = alpha(SHADOW, 0.2); for (let k = 0; k < n; k++) { c.beginPath(); c.arc((k + 0.5) * step, 17, step / 2, 0, Math.PI); c.fill(); }
  for (let k = 0; k < n; k++) {
    c.fillStyle = k % 2 ? '#FFFBF4' : mix(colour, '#FFFFFF', 0.24);
    c.fillRect(k * step, 0, step + 0.5, 14); c.beginPath(); c.arc((k + 0.5) * step, 13, step / 2, 0, Math.PI); c.fill();
  }
  c.fillStyle = fade(c, 0, 0, 0, 9, alpha(SHADOW, 0.24), alpha(SHADOW, 0)); c.fillRect(0, 0, w, 9);
}

// The street outside, always the same town, in its season and light.
export const workWindow = (ctx, box, air) => drawHotelWindow(ctx, 'high', box, air);

const SHADES = ['#F2A9B4', '#9CCFC0', '#F5C983', '#B9A6E0'];
export function hangingLamps(ctx, view, xs) {
  xs.forEach((x, k) => sprite(ctx, `work-lamp-${k % 4}`, x - 34, 0, 68, 72, (c) => {
    c.translate(34, 0); const colour = SHADES[k % 4];
    rr(c, -1, 0, 2, 40, 1, '#A98FA8'); dot(c, 0, 61, 8.5, '#FFF6D2', 9);
    c.fillStyle = fade(c, -29, 0, 29, 0, lighter(colour, 0.4), colour, darker(colour, 0.2));
    c.beginPath(); c.moveTo(-29, 60); c.quadraticCurveTo(-28, 37, 0, 36); c.quadraticCurveTo(28, 37, 29, 60); c.quadraticCurveTo(0, 67, -29, 60); c.fill();
  }));
}
export const evening = (ctx, view, xs, time) => lampLight(ctx, view.width, view.height, xs.map((x) => [x, 62, 330]), lampsLit(time));

// Somebody standing on the shop floor.
export function person(ctx, look, x, t, { facing = 1, height = 186, mood, ...more } = {}) {
  drawGroundShadow(ctx, x, FLOOR + 5, 26, 0.22);
  drawCharacter(ctx, look, { x, y: FLOOR + 5, height, facing, pose: { breath: t * 2 + x }, mood, ...more });
}
// The boss shakes when cross. Once you are the Boss, the old one and the bodyguard step aside.
export function bosses(ctx, { job, work, t }, x = 826, guardX = 910) {
  if (job.boss) return;
  const cross = work.scold?.t > 0;
  person(ctx, BODYGUARD_LOOK, guardX, t, { facing: -1, height: 192 });
  person(ctx, BOSS_LOOK, x + (cross ? Math.sin(t * 40) * 3 : 0), t, { facing: -1, height: 192, mood: cross ? 'cross' : undefined });
}

// How the shift is going, along the bottom of the screen.
export function shiftSlip(ctx, view, first, { work, job }) {
  const s = Math.floor(work.seconds), near = job.mistakes >= MAX_MISTAKES - 3;
  paper(ctx, view, view.height - 46, `${first}  ·  Mistakes: ${job.mistakes} of ${MAX_MISTAKES}  ·  Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ·  Esc: go home early`,
    { h: 34, size: 13, tone: near ? 'peach' : 'cream' });
}

// Something to choose, each on its own soft card with its number, the one you are on in gold.
export function options(ctx, items, index, x, y, w, { row = 34, muted = () => false } = {}) {
  items.forEach((item, i) => {
    const ry = y + i * row, on = i === index, h = row - 6;
    rr(ctx, x, ry + 2, w, h, 12, alpha(SHADOW, 0.18));
    rr(ctx, x, ry, w, h, 12, on ? '#FFF1C4' : '#FFFDF8');
    if (on) { ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 2.4; ctx.stroke(); }
    badge(ctx, x + 18, ry + h / 2, i + 1, 9.5, on ? '#F2B84B' : '#C9B9DE');
    write(ctx, item, x + 38, ry + h / 2 + 5, { size: 14, weight: on ? 700 : 500, colour: muted(i) ? '#9A8DAA' : PLUM, most: w - 48 });
  });
}
export function badge(ctx, x, y, n, r = 11, colour = '#F2B84B') {
  dot(ctx, x, y + 1.5, r, alpha(SHADOW, 0.3)); dot(ctx, x, y, r, fade(ctx, 0, y - r, 0, y + r, lighter(colour, 0.35), colour));
  write(ctx, String(n), x, y + r * 0.45, { size: r * 1.3, weight: 800, colour: '#FFFFFF', align: 'center' });
}
// A card of paper for a question or a list, rounded, with a soft shadow.
export function card(ctx, x, y, w, h, top = '#FFFDF8', bottom = '#FFF0F2') {
  rr(ctx, x, y + 5, w, h, 20, alpha(SHADOW, 0.28)); rr(ctx, x, y, w, h, 20, fade(ctx, 0, y, 0, y + h, top, bottom));
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 18); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
}
