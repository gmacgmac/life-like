// Dressing the customers (D158): the three rails of Sainsbury's clothes corner, the customer saying
// where they are going, and the changing booth they come out of. Drawing only; the rules are in
// engine/dressing.js.

import { SLOTS } from '../../data/clothes.js';
import { pieceOf, dressed } from '../engine/clothes.js';
import { RAILS, CHANGE_SECONDS, SHOW_SECONDS, wrongSlots, sillyFeel } from '../engine/dressing.js';
import { SHIFTS } from '../engine/office.js';
import { drawGarment } from '../art/character.js';
import { curtain } from '../art/clothes.js';
import { lookFromSeed } from '../art/looks.js';
import { star } from '../art/decorations.js';
import { FLOOR, WOOD, GOOD, BAD, workWalls, workWindow, hangingLamps, evening, person, bosses, shiftSlip, write, badge } from '../art/workroom.js';
import { SHADOW, alpha, lighter, rr, dot, fade, sprite } from '../art/paint.js';
import { bubble } from './office.js';
import { paper } from './card.js';

const LAMPS = [70, 868], YOU = 72;
const RACK = { x: 132, y: 56, w: 420, row: 116 }, CELL = 98;
const BOOTH = { x: 588, w: 156, top: 150 }, STAND = BOOTH.x + BOOTH.w / 2;
const NAMES = { hat: 'Which hat or scarf', top: 'Which top', shoes: 'Which shoes' };

export function drawDressing(ctx, { work, job, look, view, t, air }) {
  const { fit } = work, customer = work.customers[work.served], scold = work.scold?.t > 0;
  workWalls(ctx, view, work.signColour);
  workWindow(ctx, { x: 826, y: 58, w: 104, h: 100 }, air);
  // Once they are out, what does not suit goes pink on its rail.
  rack(ctx, fit, !!customer && !work.bell, customer && fit.stage === 'show' ? wrongSlots(customer.trip, fit.picks) : []);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);
  bosses(ctx, { job, work, t });
  person(ctx, look, YOU, t);

  const inside = fit.stage === 'change';
  booth(ctx, inside ? Math.min(1, fit.t / 0.25, (CHANGE_SECONDS - fit.t) / 0.25) : 0);
  if (customer) {
    const { trip } = customer, right = !wrongSlots(trip, fit.picks).length, show = fit.stage === 'show';
    // Their own hat or scarf stays in their bag.
    const own = lookFromSeed(customer.look), mine = { ...own, extras: own.extras.filter((e) => e !== 'cap' && e !== 'scarf') };
    if (!inside) person(ctx, show ? { ...dressed(mine, fit.picks), feel: sillyFeel(trip, fit.picks) } : mine, STAND, t, { facing: -1, height: 180, mood: show ? (right ? 'glad' : 'sad') : 'happy' });
    if (show && right) twinkle(ctx, fit.t);
    const words = show ? (right ? "It's perfect! Thank you!" : null) : trip.says;
    if (words && !inside && !work.bell) bubble(ctx, STAND - 4, 212, words, { max: 270 });
  }
  if (scold) bubble(ctx, job.boss ? 120 : 826, job.boss ? 196 : 206, work.scold.text, { max: 250, cross: true });

  if (customer && !work.bell && fit.stage === 'choose') {
    paper(ctx, view, FLOOR + 14, `${NAMES[SLOTS[fit.step]]} ${customer.trip.at}? Press 1, 2, 3 or 4`, { cx: 400, h: 38, size: 14, least: 420 });
  }
  shiftSlip(ctx, view, `Customer ${Math.min(work.served + 1, SHIFTS.dress.size)} of ${SHIFTS.dress.size}`, { work, job });
}

// A wooden rack with a rail for each part of the outfit. The one you are picking from glows.
function rack(ctx, fit, busy, wrong) {
  const { x, y, w, row } = RACK, h = FLOOR + 4 - y;
  sprite(ctx, 'dressing-rack', x - 20, y - 20, w + 40, h + 34, (c) => {
    c.translate(20, 20);
    dot(c, w / 2, h, w / 2 + 12, alpha(SHADOW, 0.3), 6);
    rr(c, -9, -10, w + 18, h + 8, [18, 18, 4, 4], fade(c, 0, -10, 0, h, lighter(WOOD, 0.38), WOOD, '#C29478'));
    for (let r = 0; r < 3; r++) {
      rr(c, 0, r * row + 2, w, row - 10, 12, fade(c, 0, r * row, 0, r * row + row, '#FFF8EE', '#FBE6D4'));
      c.fillStyle = fade(c, 0, r * row + 2, 0, r * row + 16, alpha(SHADOW, 0.2), alpha(SHADOW, 0)); c.fillRect(0, r * row + 2, w, 14);
    }
  });
  RAILS.forEach((ids, r) => {
    const now = busy && fit.stage === 'choose' && fit.step === r, ry = y + r * row, picked = fit.picks[SLOTS[r]], silly = wrong.includes(SLOTS[r]);
    if (now) { rr(ctx, x, ry + 2, w, row - 10, 12, 'rgba(255,232,150,0.5)'); ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.stroke(); }
    ids.forEach((id, i) => {
      const piece = pieceOf(id), cx = x + 14 + CELL * (i + 0.5), mine = picked === id;
      if (mine) rr(ctx, cx - CELL / 2 + 4, ry + 7, CELL - 8, row - 20, 12, silly ? '#FBD3D8' : '#D6F1E2');
      ctx.save(); if (picked && !mine) ctx.globalAlpha = 0.45;
      drawGarment(ctx, piece.look, cx, ry + 47, { hat: piece.look.scarfColour ? 44 : 52, top: 66, shoes: 42 }[piece.slot]);
      write(ctx, piece.name, cx, ry + row - 19, { size: 12, align: 'center', colour: !mine ? undefined : silly ? BAD : GOOD });
      ctx.restore();
      if (now) badge(ctx, cx - 34, ry + 20, i + 1);
    });
  });
}

// The changing booth. `shut` is how far its curtain is across, 0 to 1.
function booth(ctx, shut) {
  const { x, w, top } = BOOTH, h = FLOOR + 2 - top;
  sprite(ctx, 'dressing-booth', x - 14, top - 16, w + 28, h + 28, (c) => {
    c.translate(14, 16);
    dot(c, w / 2, h, w / 2 + 6, alpha(SHADOW, 0.3), 6);
    rr(c, 0, 0, w, h, [26, 26, 6, 6], fade(c, 0, 0, w, 0, '#FFE3C6', '#F6BC8A', '#E9A36E'));
    rr(c, 12, 14, w - 24, h - 16, [18, 18, 4, 4], fade(c, 0, 14, 0, h, '#C9A7C0', '#A98FA8'));
    rr(c, 36, 34, w - 72, h - 74, 34, fade(c, 36, 34, w - 36, h, '#F2FBFD', '#C9E8F1', '#E3F4F6'));
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(52, 110); c.lineTo(80, 62); c.stroke();
    rr(c, 10, 14, w - 20, 7, 3.5, '#F2C46A');
  });
  const side = 15 + (w / 2 - 27) * shut;
  curtain(ctx, x + 12, top + 20, side, h - 28, '#F29A5E'); curtain(ctx, x + w - 12 - side, top + 20, side, h - 28, '#F29A5E');
}

function twinkle(ctx, t) {
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.5, f = Math.min(1, t / 0.6), r = 74 + 26 * f;
    star(ctx, STAND + Math.cos(a) * r, 320 + Math.sin(a) * r * 1.15, 9 * Math.sin(Math.min(1, t / SHOW_SECONDS) * Math.PI), k % 2 ? '#FFD75E' : '#F7A8C0');
  }
}
