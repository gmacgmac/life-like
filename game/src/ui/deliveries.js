// Checking deliveries (D138), the Manager's work: the back of the lorry, the boxes it brought
// in a jumble on the pallet, and the delivery note to check them against. Drawing only; the
// rules are in engine/promotion.js.

import { drawCharacter } from '../art/character.js';
import { drawGroundShadow } from '../art/effects.js';
import { drawProduct } from '../art/product.js';
import { MAX_MISTAKES, SHIFTS } from '../engine/office.js';
import { productName } from '../engine/catalogue.js';
import { ALL_HERE } from '../engine/promotion.js';
import { BOSS_LOOK, BODYGUARD_LOOK } from '../../data/jobs.js';
import { panel } from './hud.js';
import { roundRect, text, bubble } from './office.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
const FLOOR = 430;
// Short enough to leave room for the count on the note.
const nameOf = (p) => { const n = p.name ?? productName(p); return n.length > 22 ? `${n.slice(0, 21)}…` : n; };

export function drawDeliveries(ctx, { work, job, look, view, t }) {
  ctx.fillStyle = '#E6E1D8';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = work.signColour;
  ctx.fillRect(0, 0, view.width, 8);
  ctx.fillStyle = '#B8B2A6';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);

  lorry(ctx);
  if (work.delivery) {
    pallet(ctx, work.delivery.boxes);
    note(ctx, work.delivery.lines, work.flash);
  }

  drawGroundShadow(ctx, 70, FLOOR + 4, 24, 0.22);
  drawCharacter(ctx, look, { x: 70, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 } });
  const cross = work.scold?.t > 0;
  const shake = cross ? Math.sin(t * 40) * 3 : 0;
  // As Boss you run the place: the old boss and the bodyguard step aside.
  if (!job.boss) {
    drawCharacter(ctx, BOSS_LOOK, { x: 850 + shake, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 }, mood: cross ? 'cross' : undefined });
    drawCharacter(ctx, BODYGUARD_LOOK, { x: 930, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 + 2 } });
  }
  if (cross) bubble(ctx, job.boss ? 90 : 850, 200, work.scold.text, { max: 260, cross: true });

  const shift = SHIFTS.deliveries, s = Math.floor(work.seconds);
  panel(ctx, 150, FLOOR + 12, 640, 34);
  text(ctx, `Delivery ${Math.min(work.served + 1, shift.size)} of ${shift.size}  ·  Mistakes: ${job.mistakes} of ${MAX_MISTAKES}  ·  `
    + `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ·  Esc: go home early`, 470, FLOOR + 34,
    { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED, align: 'center' });
}

// The back of the lorry, doors open, parked at the loading bay.
function lorry(ctx) {
  ctx.fillStyle = '#D9D4CA';
  ctx.fillRect(110, 120, 190, FLOOR - 150);
  ctx.fillStyle = '#4F5A66';
  ctx.fillRect(122, 132, 166, FLOOR - 174);
  ctx.fillStyle = '#C9C3B8';
  ctx.fillRect(110, 120, 18, FLOOR - 150);
  ctx.fillRect(282, 120, 18, FLOOR - 150);
  ctx.fillStyle = '#2B2B2E';
  for (const x of [140, 270]) { ctx.beginPath(); ctx.arc(x, FLOOR - 16, 16, 0, Math.PI * 2); ctx.fill(); }
  text(ctx, 'DELIVERY', 205, 116, { size: 13, weight: 800, colour: '#4F5A66', align: 'center' });
}

// The boxes off the lorry, in rows on a wooden pallet, in no order at all.
function pallet(ctx, boxes) {
  const x0 = 320, perRow = 5;
  ctx.fillStyle = '#B88A5A';
  ctx.fillRect(x0 - 10, FLOOR - 16, 300, 12);
  boxes.forEach((p, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    drawProduct(ctx, p, x0 + 26 + col * 56, FLOOR - 18 - row * 58, 1.6);
  });
}

// The delivery note on its clipboard: each line, how many were ordered, and the answers.
function note(ctx, lines, flash) {
  // Left of the boss, so his head never covers the last answer.
  const x = 555, y = 40, w = 250, h = 236;
  ctx.fillStyle = '#8C6A4A';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 10); ctx.fill();
  ctx.fillStyle = '#FFFDF4';
  ctx.fillRect(x, y, w, h);
  text(ctx, 'Delivery note', x + 14, y + 26, { size: 15, weight: 800 });
  text(ctx, 'Count the boxes. What is short?', x + 14, y + 46, { size: 11, colour: MUTED });
  const rows = [...lines.map((l) => ({ label: nameOf(l.product), count: `×${l.ordered}`, product: l.product })), { label: 'Everything is here ✓' }];
  rows.forEach((r, i) => {
    const ry = y + 62 + i * 42, lit = flash?.answer === i;
    ctx.fillStyle = lit ? (flash.good ? '#CFEBD8' : '#F2C9C3') : '#F4EEE2';
    roundRect(ctx, x + 10, ry, w - 20, 36, 6); ctx.fill();
    text(ctx, String(i + 1), x + 26, ry + 24, { size: 16, weight: 800, align: 'center' });
    if (r.product) drawProduct(ctx, r.product, x + 54, ry + 32, 0.75);
    text(ctx, r.label, x + (r.product ? 74 : 44), ry + 23, { size: i === ALL_HERE ? 13 : 11, weight: 700 });
    if (r.count) text(ctx, r.count, x + w - 20, ry + 24, { size: 15, weight: 800, align: 'right' });
  });
}
