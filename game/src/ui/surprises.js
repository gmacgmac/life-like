// The surprise box on screen at work (D155): the box wobbling on the floor, the card with what is
// inside and your two choices, and what came of it. Drawing only: the rules are in
// engine/surprises.js.

import { surpriseOf, treasureOf } from '../../data/surprises.js';
import { drawSurprise, wobblyBox, drawPet } from '../art/surprises.js';
import { drawThingIcon } from '../art/furniture.js';
import { sparkleBurst } from '../art/goldenticket.js';
import { SHADOW, alpha, rr, dot, fade } from '../art/paint.js';
import { FLOOR, GOOD, write, card, badge } from '../art/workroom.js';
import { paper } from './card.js';

// Where there is a clear bit of floor in each room.
const SPOT = { stack: { x: 772, pet: 560 }, deliveries: { x: 726, pet: 740 } };

export function drawBoxAtWork(ctx, view, { work, t }) {
  const s = work.surprise, { x, pet } = SPOT[work.kind];
  if (work.pet) drawPet(ctx, work.pet, pet, FLOOR + 34, t);
  if (s?.stage !== 'wobble' || work.bell) return;
  wobblyBox(ctx, x, FLOOR + 38, t);
  paper(ctx, view, FLOOR - 116, 'Space: open it!', { cx: x, h: 32, size: 13, tone: 'peach' });
}

// What the cheeky choice gets you, said before you choose, so it is a fair choice.
const cheekyGets = ({ money, fill }) => (money ? `You get £${money} now` : fill ? 'You get a full tummy now' : 'Fun to watch, but more to tidy up');

export function drawSurpriseCard(ctx, view, { work, look, t }) {
  const s = work.surprise;
  if (s?.stage !== 'open' && s?.stage !== 'after') return;
  const what = surpriseOf(s.id), w = 600, h = 452, x = (view.width - w) / 2, y = 30, cx = view.width / 2;
  ctx.fillStyle = alpha(SHADOW, 0.42); ctx.fillRect(0, 0, view.width, view.height);
  card(ctx, x, y, w, h, '#FFF9EC', '#FFE9EF');
  if (s.stage === 'after') { after(ctx, view, s, look, t, { x, y, w, h, cx }); return; }
  write(ctx, what.title, cx, y + 40, { size: 25, align: 'center' });
  write(ctx, what.body, cx, y + 64, { size: 14, weight: 500, colour: '#75668A', align: 'center' });
  // It pops up out of the box, a bit too far, and settles.
  const p = Math.min(1, s.t / 0.5), up = 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
  ctx.save(); ctx.translate(cx, y + 308); ctx.scale(1.24, 1.24); drawSurprise(ctx, s.id, 0, 0, t, up); ctx.restore();
  [[what.kind.text, 'You get a treasure to keep at home', '#8FD9B0', '#E8F8EE'], [what.cheeky.text, cheekyGets(what.cheeky), '#F9B27C', '#FFF0E2']].forEach(([words, gets, rim, tint], i) => {
    const bw = 274, bx = x + 20 + i * (bw + 12), by = y + 330, on = s.index === i;
    rr(ctx, bx, by + 4, bw, 72, 18, alpha(SHADOW, 0.24)); rr(ctx, bx, by, bw, 72, 18, fade(ctx, 0, by, 0, by + 72, '#FFFFFF', tint));
    ctx.strokeStyle = on ? '#F2B84B' : rim; ctx.lineWidth = on ? 4 : 1.6; ctx.stroke();
    badge(ctx, bx + 24, by + 36, i + 1, 13, on ? '#F2B84B' : '#C9B9DE');
    write(ctx, words, bx + 46, by + 32, { size: 15, most: bw - 56 });
    write(ctx, gets, bx + 46, by + 53, { size: 12, weight: 500, colour: '#75668A', most: bw - 56 });
  });
  write(ctx, 'Left and right to choose  ·  Enter', cx, y + h - 17, { size: 12.5, weight: 500, colour: '#75668A', align: 'center' });
}

function after(ctx, view, s, look, t, { y, h, cx }) {
  const { won, money, fill, pet, after: words } = s.out;
  const title = won ? `You won the ${treasureOf(won.id).name}!` : money ? `You got £${money}!` : fill ? 'Your tummy is full!' : 'Uh oh, what a mess!';
  // Under the words, so they can always be read.
  if (won) sparkleBurst(ctx, cx, y + 216, s.t);
  write(ctx, title, cx, y + 48, { size: 26, colour: won ? GOOD : undefined, align: 'center' });
  write(ctx, words, cx, y + 76, { size: 15, weight: 600, colour: '#75668A', align: 'center', most: 560 });
  if (won) {
    dot(ctx, cx, y + 216, 112, 'rgba(255,240,190,0.75)'); dot(ctx, cx, y + 216, 88, 'rgba(255,252,238,0.9)');
    drawThingIcon(ctx, won.id, cx, y + 216, 150 * Math.min(1, 0.4 + s.t * 2), t, false, look);
  } else if (pet) { ctx.save(); ctx.translate(cx, y + 292); ctx.scale(2.2, 2.2); drawPet(ctx, pet, 0, 0, t, 46); ctx.restore(); }
  else { ctx.save(); ctx.translate(cx, y + 322); drawSurprise(ctx, s.id, 0, 0, t, fill ? 0 : 1); ctx.restore(); }
  write(ctx, won ? "It's in the box under your bed. Press D at home to put it out!" : pet ? 'Put away what it knocked over. The clock waits for you.' : 'This surprise might come back another day.', cx, y + h - 62, { size: 14, align: 'center', most: 560 });
  paper(ctx, view, y + h - 46, 'Enter: back to work', { h: 32, size: 13 });
}
