// Stacking shelves (D138, D155), the Supervisor's work: four bays along the wall, each named and
// numbered, and the thing on the trolley to put away. Drawing only; the rules are in
// engine/promotion.js.

import { drawProduct } from '../art/product.js';
import { AISLE } from '../art/shop.js';
import { SHIFTS } from '../engine/office.js';
import { productName } from '../engine/catalogue.js';
import { shelfName, shelfOf } from '../engine/promotion.js';
import { FLOOR, WOOD, GOOD, BAD, workWalls, workWindow, hangingLamps, evening, person, bosses, shiftSlip, badge } from '../art/workroom.js';
import { signBoard } from '../art/sign.js';
import { paper } from './card.js';
import { bubble } from './office.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, grain, seedOf } from '../art/paint.js';

const BAY = { x: 154, step: 158, w: 140, top: 76, rows: [134, 192, 250] };
// A small shop has fewer shelves, and they stay in the middle of the wall.
const bayX = (i, n) => BAY.x + (i + (4 - n) / 2) * BAY.step;
// Clear of the shelves' names.
const LAMPS = [70, 868];
const NUMBERS = { 2: '1 or 2', 3: '1, 2 or 3', 4: '1, 2, 3 or 4' };
// A counter's shelves have no aisle colour of their own.
const PLAIN = ['#4672AE', '#4F9468', '#A8566A', '#8E6BB8'];

export function drawStacking(ctx, { work, job, look, view, t, air }) {
  workWalls(ctx, view, work.signColour);
  workWindow(ctx, { x: 32, y: 104, w: 74, h: 92 }, air);
  work.shelves.forEach((s, i) => bay(ctx, work, s, i));
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);

  bosses(ctx, { job, work, t });
  person(ctx, look, 78, t, { hold: null });
  trolley(ctx, 172);
  if (work.item) drawProduct(ctx, work.item, 252, FLOOR - 66, 2);

  if (work.scold?.t > 0) bubble(ctx, job.boss ? 120 : 826, 206, work.scold.text, { max: 280, cross: true });
  // A shop's things are named from their family; a counter's carry their own name.
  if (work.item && !work.bell) paper(ctx, view, FLOOR - 62, `${work.item.name ?? productName(work.item)}: which shelf? Press ${NUMBERS[work.shelves.length]}`, { cx: 520, h: 38, size: 14 });
  shiftSlip(ctx, view, work.mess ? `Tidying up: ${work.mess} more` : `Stacking ${Math.min(work.served + 1, SHIFTS.stack.size)} of ${SHIFTS.stack.size}`, { work, job });
}

// One bay: a wooden frame papered in its aisle's colour, already well stocked, with room on the
// bottom shelf for what you put away. Its sign turns green or red as you choose it.
function bay(ctx, work, s, i) {
  const x = bayX(i, work.shelves.length), look = AISLE[s] ?? { tint: lighter(PLAIN[i], 0.75), sign: PLAIN[i] }, flash = work.flash?.shelf === i ? work.flash : null;
  const { w, top, rows } = BAY, foot = FLOOR + 4 - top;
  sprite(ctx, `work-bay-${s}`, x - 20, top - 16, w + 40, foot + 26, (c) => {
    c.translate(20, 16);
    dot(c, w / 2, foot, w / 2 + 12, alpha(SHADOW, 0.3), 5);
    rr(c, -9, -10, w + 18, foot + 8, [16, 16, 2, 2], fade(c, 0, -10, 0, foot, lighter(WOOD, 0.35), WOOD, '#B98A72'));
    const h = rows.at(-1) - top + 2;
    rr(c, 0, 0, w, h, 9, fade(c, 0, 0, 0, h, lighter(look.tint, 0.3), look.tint));
    for (let k = 14; k < w; k += 40) { c.fillStyle = 'rgba(255,255,255,0.26)'; c.fillRect(k, 0, 20, h); }
    for (const y of [top, ...rows.slice(0, -1).map((r) => r + 7)]) { c.fillStyle = fade(c, 0, y - top, 0, y - top + 15, alpha(SHADOW, 0.25), alpha(SHADOW, 0)); c.fillRect(0, y - top, w, 15); }
    for (const y of rows) rr(c, -4, y - top - 1, w + 8, 9, 4, fade(c, 0, y - top - 1, 0, y - top + 8, '#FFFBF2', '#E9D2BC'));
    // Cupboards underneath, down to the floor.
    for (const k of [0, 1]) {
      const cx = 4 + k * (w / 2), cy = h + 14, cw = w / 2 - 8, ch = foot - h - 24;
      rr(c, cx, cy, cw, ch, 9, fade(c, 0, cy, 0, cy + ch, lighter(WOOD, 0.42), lighter(WOOD, 0.12))); rr(c, cx + 7, cy + 8, cw - 14, ch - 16, 7, alpha(look.tint, 0.65));
      ball(c, k ? cx + 9 : cx + cw - 9, cy + ch / 2, 3.6, '#F3CF86');
    }
    grain(c, w + 40, foot + 20, seedOf(s), 0.02);
  });
  const stock = work.catalogue.filter((p) => shelfOf(p) === s);
  const put = (p, k, y) => { const px = x + 20 + k * 33; dot(ctx, px, y - 1, 13, alpha(SHADOW, 0.24), 3); drawProduct(ctx, p, px, y - 1, 0.95); };
  for (const [r, y] of rows.slice(0, -1).entries()) for (let k = 0; k < 4; k++) put(stock[(r * 4 + k) % stock.length], k, y);
  const placed = work.placed?.[i] ?? [];
  placed.slice(-4).forEach((p, k) => put(p, k, rows.at(-1)));
  const colour = flash ? (flash.good ? GOOD : BAD) : look.sign;
  if (flash) { ctx.save(); ctx.globalAlpha = Math.min(1, flash.t * 3); rr(ctx, x - 9, top - 10, w + 18, foot + 6, 16); ctx.strokeStyle = flash.good ? '#8FDCA8' : '#F29AAE'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
  signBoard(ctx, x + w / 2, 42, shelfName(s, AISLE), { w: w + 4, h: 34, size: 15, colour });
  badge(ctx, x - 1, 44, i + 1, 13);
}

// A flat trolley with a basket edge, for the thing you are putting away.
function trolley(ctx, x) {
  sprite(ctx, 'work-trolley', x - 14, FLOOR - 118, 188, 132, (c) => {
    c.translate(14, 118);
    dot(c, 80, 5, 78, alpha(SHADOW, 0.3), 6);
    c.strokeStyle = '#A99BC6'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, -14); c.lineTo(4, -92); c.quadraticCurveTo(4, -106, -8, -106); c.stroke();
    rr(c, 0, -64, 160, 13, 6, fade(c, 0, -64, 0, -51, '#FFFBF4', '#E3D3E4')); rr(c, 0, -24, 160, 12, 6, fade(c, 0, -24, 0, -12, '#D9CFEA', '#A99BC6'));
    for (const px of [10, 146]) rr(c, px, -54, 6, 34, 3, '#B7ABD2');
    // Boxes still to unpack, on the shelf underneath.
    for (const [bx, bw, bh, colour] of [[26, 40, 24, '#E8C39A'], [70, 32, 19, '#F0D0AC'], [106, 34, 25, '#DDB487']]) { rr(c, bx, -24 - bh, bw, bh, 4, fade(c, 0, -24 - bh, 0, -24, lighter(colour, 0.35), colour)); rr(c, bx + bw / 2 - 3, -24 - bh, 6, bh, 1, alpha('#FFFFFF', 0.45)); }
    for (const px of [22, 138]) { ball(c, px, -3, 8, '#7C7196'); dot(c, px, -3, 3, mix('#7C7196', '#FFFFFF', 0.6)); }
    rr(c, 150, -76, 8, 14, 4, darker('#B7ABD2', 0.1));
  });
}
