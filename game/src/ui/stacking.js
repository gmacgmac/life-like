// Stacking shelves (D138), the Supervisor's work: four shelves on the wall, each named and
// numbered, and the thing on the trolley to put away. Drawing only; the rules are in
// engine/promotion.js.

import { drawCharacter } from '../art/character.js';
import { drawGroundShadow } from '../art/effects.js';
import { drawProduct } from '../art/product.js';
import { AISLE } from '../art/shop.js';
import { MAX_MISTAKES, SHIFTS } from '../engine/office.js';
import { productName } from '../engine/catalogue.js';
import { shelfName } from '../engine/promotion.js';
import { BOSS_LOOK, BODYGUARD_LOOK } from '../../data/jobs.js';
import { panel } from './hud.js';
import { roundRect, text, bubble } from './office.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
const FLOOR = 430;
const shelfX = (i) => 150 + i * 160;
const SHELF_W = 140, SHELF_Y = 250;

export function drawStacking(ctx, { work, job, look, view, t }) {
  ctx.fillStyle = '#F1E9DC';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = work.signColour;
  ctx.fillRect(0, 0, view.width, 8);
  ctx.fillStyle = '#CDBBA2';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);

  work.shelves.forEach((s, i) => shelf(ctx, s, i, work.placed?.[i] ?? [], work.flash?.shelf === i ? work.flash : null));
  hud(ctx, work, job, view);

  drawGroundShadow(ctx, 70, FLOOR + 4, 24, 0.22);
  drawCharacter(ctx, look, { x: 70, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 } });
  const cross = work.scold?.t > 0;
  const shake = cross ? Math.sin(t * 40) * 3 : 0;
  // As Boss you run the place: the old boss and the bodyguard step aside.
  if (!job.boss) {
    drawCharacter(ctx, BOSS_LOOK, { x: 820 + shake, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 }, mood: cross ? 'cross' : undefined });
    drawCharacter(ctx, BODYGUARD_LOOK, { x: 905, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 + 2 } });
  }

  // The trolley, with the next thing to put away on top.
  ctx.fillStyle = '#8A9099';
  ctx.fillRect(150, FLOOR - 70, 180, 10);
  ctx.fillRect(150, FLOOR - 70, 6, 60);
  ctx.fillRect(324, FLOOR - 70, 6, 60);
  ctx.fillStyle = '#3B3B40';
  for (const x of [168, 312]) { ctx.beginPath(); ctx.arc(x, FLOOR - 6, 7, 0, Math.PI * 2); ctx.fill(); }
  if (work.item) {
    drawProduct(ctx, work.item, 240, FLOOR - 72, 2.2);
    // A shop's things are named from their family; a counter's carry their own name.
    text(ctx, work.item.name ?? productName(work.item), 240, FLOOR - 140, { size: 14, weight: 700, align: 'center' });
  }

  if (cross) bubble(ctx, job.boss ? 90 : 820, 200, work.scold.text, { max: 280, cross: true });
  if (work.item && !work.bell) {
    panel(ctx, 360, FLOOR - 50, 420, 40);
    text(ctx, 'Which shelf does it go on? Press 1, 2, 3 or 4', 570, FLOOR - 25, { size: 14, weight: 600, align: 'center' });
  }
}

// A shelf on the wall with its number and name, and what has been put on it so far. It lights
// green or red for a moment after you choose it.
function shelf(ctx, s, i, placed, flash) {
  const x = shelfX(i);
  ctx.fillStyle = flash ? (flash.good ? '#CFEBD8' : '#F2C9C3') : '#FFFDF4';
  roundRect(ctx, x, 40, SHELF_W, 44, 8); ctx.fill();
  text(ctx, String(i + 1), x + 18, 70, { size: 22, weight: 800, colour: '#2B2620', align: 'center' });
  text(ctx, shelfName(s, AISLE), x + 80, 68, { size: 13, weight: 700, align: 'center', colour: flash ? (flash.good ? GOOD : BAD) : '#2B2620' });
  for (const y of [150, SHELF_Y]) {
    ctx.fillStyle = '#9C7248';
    ctx.fillRect(x, y, SHELF_W, 10);
  }
  placed.slice(-8).forEach((p, k) => drawProduct(ctx, p, x + 18 + (k % 4) * 34, k < 4 ? 150 : SHELF_Y, 0.9));
}

function hud(ctx, work, job, view) {
  const shift = SHIFTS.stack;
  // Along the floor, clear of the shelves above and the boss beside.
  const x = 150, y = FLOOR + 12;
  panel(ctx, x, y, 640, 34);
  const s = Math.floor(work.seconds);
  text(ctx, `Stacking ${Math.min(work.served + 1, shift.size)} of ${shift.size}  ·  Mistakes: ${job.mistakes} of ${MAX_MISTAKES}  ·  `
    + `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ·  Esc: go home early`, x + 320, y + 22,
    { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED, align: 'center' });
}
