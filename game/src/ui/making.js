// The card for the food you are making abroad (D156): what they asked for, the four things to pick
// from with what you have picked ticked off, then the pan, the jug or the scoop, and how it came
// out. Drawing only: the rules are in engine/specials.js.

import { SPECIALS } from '../../data/specials.js';
import { nowPicking, orderWords, rightThings, CLOSE, SPECIAL_TIPS } from '../engine/specials.js';
import { drawIngredient, drawFood } from '../art/food.js';
import { drawCooking } from '../art/cooking.js';
import { sparkleBurst } from '../art/goldenticket.js';
import { GOOD, write, card, badge } from '../art/workroom.js';
import { SHADOW, alpha, rr, dot, fade } from '../art/paint.js';
import { paper } from './card.js';

const CARD = { x: 300, y: 36, w: 348, h: 300 }, SOFT = '#75668A';
// Their words, without the please, as a ticket to look back at.
const ticket = (special) => orderWords(special).replace(', please!', '');

export function drawMaking(ctx, { special, t }) {
  const { x, y, w, h } = CARD, cx = x + w / 2;
  card(ctx, x, y, w, h, '#FFFBF0', '#FFEDF0');
  if (special.stage === 'done') { done(ctx, special, cx, t); return; }
  rr(ctx, x + 14, y + 12, w - 28, 30, 11, '#FFF0C9');
  write(ctx, ticket(special), cx, y + 32, { size: 14, align: 'center', most: w - 44 });
  if (special.stage === 'pick') picking(ctx, special, cx);
  else {
    const right = Math.abs(special.level - 1) <= CLOSE.perfect;
    ctx.save(); rr(ctx, x + 14, y + 48, w - 28, h - 62, 16, fade(ctx, 0, y + 48, 0, y + h, '#F3ECFA', '#E4F3EC')); ctx.clip();
    const at = { 'cafe-paris': [cx - 14, y + 168, 0.98], churros: [cx, y + 189, 0.82], gelato: [cx, y + 166, 0.98] }[special.id];
    drawCooking(ctx, special, ...at, t, right); ctx.restore();
  }
}

function picking(ctx, special, cx) {
  const { x, y, w } = CARD, group = nowPicking(special), from = SPECIALS[special.id].groups, at = from.indexOf(group);
  const before = from.slice(0, at).reduce((n, g) => n + g.count, 0), mine = special.picked.slice(before);
  write(ctx, group.ask, cx, y + 66, { size: 17, align: 'center' });
  group.options.forEach((o, i) => {
    const bw = 154, bh = 82, bx = x + 16 + (i % 2) * (bw + 8), by = y + 78 + Math.floor(i / 2) * (bh + 8), on = mine.includes(o.id);
    rr(ctx, bx, by + 3, bw, bh, 18, alpha(SHADOW, 0.2)); rr(ctx, bx, by, bw, bh, 18, fade(ctx, 0, by, 0, by + bh, '#FFFFFF', on ? '#D9F3E4' : '#FFF3E6'));
    ctx.strokeStyle = on ? '#7CCBA6' : alpha('#E9C9A8', 0.8); ctx.lineWidth = on ? 3.5 : 1.6; ctx.stroke();
    drawIngredient(ctx, o.id, bx + bw / 2, by + 34, 1.15);
    badge(ctx, bx + 18, by + 18, i + 1, 11, on ? '#7CCBA6' : '#C9B9DE');
    if (on) { ctx.strokeStyle = '#5BB98C'; ctx.lineWidth = 4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(bx + bw - 28, by + 17); ctx.lineTo(bx + bw - 22, by + 24); ctx.lineTo(bx + bw - 12, by + 10); ctx.stroke(); }
    write(ctx, o.name, bx + bw / 2, by + 73, { size: 13, align: 'center' });
  });
  // How many things have gone in, of all it needs.
  special.want.forEach((_, i) => dot(ctx, cx + (i - (special.want.length - 1) / 2) * 18, y + 276, 5.5, i < special.picked.length ? '#7CCBA6' : '#E3D7E8'));
}

function done(ctx, special, cx, t) {
  const { y } = CARD, tip = SPECIAL_TIPS[special.result], grow = Math.min(1, 0.5 + special.t * 1.8);
  dot(ctx, cx, y + 170, 104, tip === 2 ? 'rgba(255,236,176,0.8)' : 'rgba(255,255,255,0.6)', 92);
  if (tip === 2) sparkleBurst(ctx, cx, y + 160, special.t);
  write(ctx, tip === 2 ? 'Perfect!' : tip ? 'So close!' : rightThings(special) ? 'Oops, messy!' : 'Not what they asked for!', cx, y + 42, { size: 25, colour: tip ? GOOD : '#C0687A', align: 'center' });
  const words = tip ? `You get a €${tip} tip` : 'No tip, but they still eat it';
  write(ctx, words, cx, y + 64, { size: 14, weight: 600, colour: SOFT, align: 'center' });
  drawFood(ctx, special, cx, y + 262, (special.id === 'cafe-paris' ? 2 : 1.3) * grow);
}

// What to press, along the bottom.
export function makingPrompt(ctx, view, y, special) {
  if (special.stage === 'done') { paper(ctx, view, y, 'Enter: carry on', { least: 300 }); return; }
  if (special.stage === 'pick') {
    const left = SPECIALS[special.id].groups.length > 1 || special.want.length > 1 ? `  (${special.want.length - special.picked.length} to go)` : '';
    paper(ctx, view, y, `Press 1, 2, 3 or 4 to pick what they asked for${left}`, { least: 460 }); return;
  }
  paper(ctx, view, y, special.holding ? 'Let go at the dotted line!' : `Hold Space to ${SPECIALS[special.id].verb}, and let go at the dotted line`, { least: 460, tone: special.holding ? 'peach' : 'cream' });
}
