// A shift at work: which screen to draw, and the words, boxes and lists the plainer screens share.
// Drawing only: the rules are in engine/office.js.

import { drawSpeech } from '../art/effects.js';
import { drawTill } from './till.js';
import { drawLunchRoom } from './lunchroom.js';
import { drawBell } from './bell.js';
import { drawSorting } from './sorting.js';
import { drawStacking } from './stacking.js';
import { drawDeliveries } from './deliveries.js';
import { drawTraining } from './training.js';
import { drawBoxAtWork, drawSurpriseCard } from './surprises.js';
import { drawBaking } from './bakery.js';
import { drawVanRound } from './van.js';
import { drawDressing } from './dressing.js';
import { money } from '../engine/catalogue.js';
export { drawOffice } from './joboffice.js';
export { calcButtons } from './calculator.js';

const INK = '#2B2620';
const MUTED = '#6B6257';
const FONT = 'ui-sans-serif, system-ui, sans-serif';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, { size = 14, weight = 400, colour = INK, align = 'left' } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
  ctx.textAlign = 'left';
}

// A numbered list of choices, the chosen one highlighted. Used for jobs, answers and sayings.
export function choices(ctx, items, index, x, y, w, { row = 34, label = (c) => c.text, muted = () => false } = {}) {
  items.forEach((c, i) => {
    const ry = y + i * row;
    const on = i === index;
    ctx.fillStyle = on ? '#FFF1C8' : 'rgba(255,255,255,0.7)';
    roundRect(ctx, x, ry, w, row - 6, 8); ctx.fill();
    if (on) { ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, String(i + 1), x + 16, ry + row / 2 + 2, { size: 13, weight: 700, colour: MUTED });
    text(ctx, label(c), x + 38, ry + row / 2 + 2, { size: 14, weight: on ? 600 : 400, colour: muted(c) ? MUTED : INK });
  });
}

// Interview questions and the boss telling you off: the shared speech bubble, a size up.
export const bubble = (ctx, x, y, words, { max = 300, cross = false } = {}) =>
  drawSpeech(ctx, x, y, words, { max, cross, size: 14, weight: 600 });

const SCREENS = { sort: drawSorting, van: drawVanRound, bake: drawBaking, dress: drawDressing, stack: drawStacking, deliveries: drawDeliveries, train: drawTraining };

export function drawWork(ctx, { work, job, look, view, t, hunger, day, energy, time, air, go = null, cash = money }) {
  if (work.lunch) { drawLunchRoom(ctx, { lunch: work.lunch, look, view, t, hunger, day, energy, time, air }); return; }
  const screen = SCREENS[work.kind];
  if (!screen) { drawTill(ctx, { work, job, look, view, t, air, cash }); return; }
  screen(ctx, { work, job, look, view, t, air, go });
  if (work.kind === 'stack' || work.kind === 'deliveries') { drawBoxAtWork(ctx, view, { work, t }); drawSurpriseCard(ctx, view, { work, look, t }); }
  if (work.bell) drawBell(ctx, work.bell, view, cash);
}
