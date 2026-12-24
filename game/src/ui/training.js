// Training new staff (D140, D155), the Boss's work: the new worker serves at a cosy till while you
// watch beside them. Their words show in a bubble with a bar for the time left to stop them; when
// you do, they ask what they should have done. Drawing only; the rules are in engine/training.js.

import { drawProduct } from '../art/product.js';
import { drawCounter, drawRegister } from '../art/shop.js';
import { lookFromSeed } from '../art/looks.js';
import { star } from '../art/decorations.js';
import { MAX_MISTAKES, SHIFT_CUSTOMERS } from '../engine/office.js';
import { STEP_SECONDS, TRAIN_SHIFTS } from '../engine/training.js';
import { FLOOR, GOOD, BAD, workWalls, workWindow, hangingLamps, evening, person, write, card, options } from '../art/workroom.js';
import { SHADOW, alpha, rr, dot, fade } from '../art/paint.js';
import { bubble } from './office.js';
import { paper } from './card.js';

const BELT = 330, LAMPS = [400, 900], TRAINEE = 696;
const SHELF = { x: 196, w: 190, rows: [186, 246] };

export function drawTraining(ctx, { work, job, look, view, t, air }) {
  const c = work.customer, step = work.step, who = work.trainee, cross = work.scold?.t > 0;
  workWalls(ctx, view, work.signColour);
  workWindow(ctx, { x: 448, y: 96, w: 108, h: 120 }, air);
  wallShelf(ctx, work.catalogue);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);

  if (c) person(ctx, lookFromSeed(c.look), 104, t);
  // The new worker behind the till, and you, the Boss, watching beside them.
  person(ctx, who.look, TRAINEE, t, { facing: -1, height: 190, mood: feeling(work) });
  if (nervous(work)) worry(ctx, TRAINEE + 26, FLOOR - 176, t);
  person(ctx, look, 838, t + 0.5, { facing: -1, height: 196 });

  drawCounter(ctx, 176, BELT, 476, FLOOR);
  // Scanned things go past the till; one the new worker forgot stays behind on the belt.
  const n = c?.items.length ?? 0;
  const scanned = step?.kind === 'scan' && step.wrong && !work.asking ? n - 1 : n;
  c?.items.forEach((item, i) => drawProduct(ctx, item.product, i < scanned ? 520 - i * 56 : 240, BELT - 6, 1.4));
  drawRegister(ctx, 562, BELT, c ? `£${c.total.toFixed(2)}` : '');

  // Your own "Oops", above everyone so it never covers the new worker's words.
  if (cross) bubble(ctx, 700, 110, work.scold.text, { max: 320, cross: true });
  if (work.asking) bubble(ctx, TRAINEE, 196, work.asking.tip.question, { max: 240 });
  else if (work.praise > 0) bubble(ctx, TRAINEE, 196, 'Thanks, Boss! I will remember that.', { max: 240 });
  else if (step && !cross) {
    bubble(ctx, TRAINEE, 190, step.says, { max: 240 });
    // The time left to stop them, shrinking under their words.
    rr(ctx, TRAINEE - 90, 204, 180, 9, 4.5, '#FFFFFF');
    const left = 180 * Math.max(0, work.stepT / STEP_SECONDS);
    if (left > 9) rr(ctx, TRAINEE - 90, 204, left, 9, 4.5, work.stepT < 1 ? '#F08C9C' : '#8FD9B0');
  }
  if (step?.paid) paper(ctx, view, BELT - 86, step.paid, { cx: 404, h: 34, size: 14, tone: 'mint' });

  progress(ctx, work, job);
  if (work.bell || !c) return;
  if (work.asking) {
    card(ctx, 176, FLOOR - 18, 608, 124);
    write(ctx, `Teach ${who.name}: pick the right way`, 480, FLOOR + 1, { size: 14, align: 'center' });
    options(ctx, work.asking.tip.choices.map((o) => o.text), work.index, 188, FLOOR + 9, 584, { row: 31 });
  } else paper(ctx, view, FLOOR + 32, `Watch ${who.name}. Is that wrong? Press Space to stop them!`, { least: 560 });
}

// Nervous for the first customers of the first two shifts, worried when you stop them, and proud
// once you have taught them something or they have got the hang of it.
const nervous = (work) => !work.asking && !(work.praise > 0) && work.trainee.shift < TRAIN_SHIFTS && work.served < 3;
const feeling = (work) => (work.asking ? 'hungry' : work.praise > 0 ? 'glad' : nervous(work) ? 'calm' : work.trainee.shift === TRAIN_SHIFTS ? 'glad' : 'happy');
function worry(ctx, x, y, t) {
  for (const k of [0, 1]) {
    const p = (t * 0.6 + k / 2) % 1;
    ctx.save(); ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9; ctx.translate(x + k * 9 + p * 6, y + p * 16);
    ctx.fillStyle = '#8CC8F0'; ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(5, 0, 0, 4); ctx.quadraticCurveTo(-5, 0, 0, -7); ctx.fill(); ctx.restore();
  }
}

// How the training is going, with a star for each shift they have done.
function progress(ctx, work, job) {
  const who = work.trainee, s = Math.floor(work.seconds);
  card(ctx, 16, 38, 314, 98);
  write(ctx, `Training ${who.name}`, 34, 64, { size: 17, most: 170 });
  for (let i = 0; i < TRAIN_SHIFTS; i++) star(ctx, 232 + i * 32, 58, 12, i < who.shift - 1 ? '#FFC94D' : i === who.shift - 1 ? '#FFE9B4' : '#E6DCE8');
  write(ctx, `Customer ${Math.min(work.served + 1, SHIFT_CUSTOMERS)} of ${SHIFT_CUSTOMERS}  ·  Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, 34, 89, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : GOOD });
  write(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ·  Esc: go home early`, 34, 114, { size: 12.5, weight: 500, colour: '#75668A' });
}

// Two boards of the shop's own things on the wall behind the till.
function wallShelf(ctx, catalogue) {
  const { x, w, rows } = SHELF;
  for (const [r, y] of rows.entries()) {
    rr(ctx, x, y + 4, w, 10, 5, alpha(SHADOW, 0.24)); rr(ctx, x, y, w, 9, 4.5, fade(ctx, 0, y, 0, y + 9, '#FFFBF2', '#E3C6AC'));
    for (let k = 0; k < 6; k++) { const px = x + 18 + k * 31; dot(ctx, px, y, 11, alpha(SHADOW, 0.2), 2.6); drawProduct(ctx, catalogue[(r * 6 + k) % catalogue.length], px, y, 0.85); }
  }
}
