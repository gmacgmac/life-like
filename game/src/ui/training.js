// Training new staff (D140), the Boss's work: the new worker serves at the till while you
// watch beside them. Their words show in a bubble with a bar for the time left to stop them;
// when you do, they ask what they should have done. Drawing only; the rules are in
// engine/training.js.

import { drawCharacter } from '../art/character.js';
import { drawGroundShadow } from '../art/effects.js';
import { drawProduct } from '../art/product.js';
import { lookFromSeed } from '../art/looks.js';
import { MAX_MISTAKES, SHIFT_CUSTOMERS } from '../engine/office.js';
import { STEP_SECONDS, TRAIN_SHIFTS } from '../engine/training.js';
import { panel } from './hud.js';
import { text, bubble, choices, shopWall } from './office.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
const FLOOR = 430;
const BELT = 330;

export function drawTraining(ctx, { work, job, look, view, t }) {
  const c = work.customer, step = work.step, who = work.trainee;
  shopWall(ctx, view, work.signColour);
  if (c) {
    drawGroundShadow(ctx, 110, FLOOR + 4, 26, 0.2);
    drawCharacter(ctx, lookFromSeed(c.look), { x: 110, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 } });
  }
  ctx.fillStyle = '#BFA887';
  ctx.fillRect(180, BELT + 6, 470, FLOOR - BELT - 6);
  ctx.fillStyle = '#44464B';
  ctx.fillRect(186, BELT - 6, 360, 8);
  ctx.fillStyle = '#9C8768';
  ctx.fillRect(556, BELT - 86, 84, 86);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(564, BELT - 78, 68, 40);
  // Scanned things go past the till; one the new worker forgot stays behind on the belt.
  const n = c?.items.length ?? 0;
  const scanned = step?.kind === 'scan' && step.wrong && !work.asking ? n - 1 : n;
  c?.items.forEach((item, i) => drawProduct(ctx, item.product, i < scanned ? 520 - i * 56 : 240, BELT - 6, 1.4));
  if (c) {
    text(ctx, 'TOTAL', 570, BELT - 64, { size: 9, weight: 700, colour: '#7FD4A8' });
    text(ctx, `£${c.total.toFixed(2)}`, 627, BELT - 46, { size: 14, weight: 700, colour: '#7FD4A8', align: 'right' });
  }

  // The new worker behind the till, and you, the Boss, watching beside them.
  drawGroundShadow(ctx, 690, FLOOR + 4, 27, 0.24);
  drawCharacter(ctx, who.look, { x: 690, y: FLOOR + 4, height: 190, facing: -1, pose: { breath: t * 2 } });
  drawGroundShadow(ctx, 830, FLOOR + 4, 27, 0.24);
  drawCharacter(ctx, look, { x: 830, y: FLOOR + 4, height: 196, facing: -1, pose: { breath: t * 2 + 1 } });

  // Your own "Oops", above everyone so it never covers the new worker's words.
  if (work.scold?.t > 0) bubble(ctx, 700, 110, work.scold.text, { max: 320, cross: true });
  if (work.asking) bubble(ctx, 690, 190, `${work.asking.tip.question}`, { max: 240 });
  else if (work.praise > 0) bubble(ctx, 690, 190, 'Thanks, Boss! I will remember that.', { max: 240 });
  else if (step && !(work.scold?.t > 0)) {
    bubble(ctx, 690, 190, step.says, { max: 240 });
    // The time left to stop them, shrinking under their words.
    ctx.fillStyle = '#E4DACA';
    ctx.fillRect(600, 206, 180, 6);
    ctx.fillStyle = work.stepT < 1 ? BAD : GOOD;
    ctx.fillRect(600, 206, 180 * Math.max(0, work.stepT / STEP_SECONDS), 6);
  }
  if (step?.paid) text(ctx, step.paid, 410, BELT - 70, { size: 14, weight: 700, align: 'center' });

  panel(ctx, 16, 14, 300, 100);
  text(ctx, `Training ${who.name}  ·  Customer ${Math.min(work.served + 1, SHIFT_CUSTOMERS)} of ${SHIFT_CUSTOMERS}`, 32, 40, { size: 15, weight: 600 });
  text(ctx, `Training shift ${who.shift} of ${TRAIN_SHIFTS}  ·  Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, 32, 64,
    { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED });
  const s = Math.floor(work.seconds);
  text(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 32, 86, { size: 13, colour: MUTED });
  text(ctx, 'Esc: go home early (half pay)', 32, 106, { size: 11, colour: MUTED });

  if (work.bell || !c) return;
  const y = FLOOR + 14;
  if (work.asking) {
    panel(ctx, 180, y - 30, 600, 26);
    text(ctx, `Teach ${who.name}: pick the right way`, 480, y - 12, { size: 13, weight: 600, align: 'center' });
    choices(ctx, work.asking.tip.choices, work.index, 180, y - 4, 600, { row: 32 });
  } else {
    panel(ctx, 180, y, 600, 34);
    text(ctx, `Watch ${who.name}. Is that wrong? Press Space to stop them!`, 480, y + 22, { size: 14, weight: 600, align: 'center' });
  }
}
