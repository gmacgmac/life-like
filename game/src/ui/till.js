// A shift at the till (D74, D156): the customer, what they are buying on the counter, the calculator
// and you. In a shop the shelves are behind you, at the post office the letters and parcels, and
// abroad the counter is out in the square or by the sea. Drawing only: the rules are in
// engine/office.js, engine/workabroad.js and engine/specials.js.

import { drawProduct } from '../art/product.js';
import { drawCounter, drawRegister } from '../art/shop.js';
import { lookFromSeed } from '../art/looks.js';
import { drawCafe, cafeCounter } from '../art/cafes.js';
import { drawFood } from '../art/food.js';
import { MAX_MISTAKES, SHIFT_CUSTOMERS } from '../engine/office.js';
import { orderWords, SPECIAL_TIPS } from '../engine/specials.js';
import { FLOOR, GOOD, BAD, WOOD, workWalls, workWindow, hangingLamps, evening, person, bosses, write, card, options } from '../art/workroom.js';
import { SHADOW, alpha, lighter, rr, dot, fade, sprite, scatter, grain } from '../art/paint.js';
import { drawCalculator } from './calculator.js';
import { drawMaking, makingPrompt } from './making.js';
import { drawBell } from './bell.js';
import { bubble } from './office.js';
import { paper } from './card.js';

const BELT = 352, COUNTER = { x: 172, w: 484 }, YOU = 700, THEM = 100, LAMPS = [796];
const SHELF = { x: 540, w: 222, top: 60, rows: [112, 172, 232] };

// How a thank-you sounds in each customer's language (D136).
const THANKS = { france: 'Merci!', spain: '¡Gracias!', italy: 'Grazie!', england: 'Thank you!' };

export function drawTill(ctx, { work, job, look, view, t, air, cash }) {
  const c = work.customer, cross = work.scold?.t > 0, away = work.abroad;
  if (away) drawCafe(ctx, view, work.place, air, t);
  else {
    workWalls(ctx, view, work.signColour);
    workWindow(ctx, { x: 840, y: 58, w: 90, h: 104 }, air);
    if (job.post) pigeonholes(ctx); else shelves(ctx, work.catalogue, work.signColour);
    hangingLamps(ctx, view, LAMPS);
    evening(ctx, view, LAMPS, air.time);
  }

  const made = away && work.phase === 'make' && work.special.stage === 'done' ? work.special.result : null;
  if (c) person(ctx, lookFromSeed(c.look), THEM, t, { mood: made === 'perfect' || work.thanks > 0 ? 'glad' : made === 'nearly' ? 'happy' : undefined });
  bosses(ctx, { job, work, t });
  person(ctx, look, YOU, t, { facing: -1, height: 196, mood: made === 'perfect' ? 'glad' : undefined });

  if (away) cafeCounter(ctx, work.place, COUNTER.x, BELT, COUNTER.w, FLOOR); else drawCounter(ctx, COUNTER.x, BELT, COUNTER.w, FLOOR);
  shopping(ctx, work, cash);

  // The food card takes the calculator's place: there are no sums to do until the shopping.
  if (away && c && work.phase === 'make') drawMaking(ctx, { special: work.special, t });
  else if (work.phase !== 'greet') drawCalculator(ctx, work.calc, work.phase === 'pay');

  if (cross) bubble(ctx, job.boss ? YOU : 826, 206, work.scold.text, { max: 280, cross: true });
  else if (c && !work.bell) { const words = says(work, cash); if (words) bubble(ctx, THEM + 10, 214, words, { max: 236 }); }

  progress(ctx, work, job, cash);
  if (work.bell) drawBell(ctx, work.bell, view, cash); else if (c) prompt(ctx, view, work, cash);
}

function says(work, cash) {
  const c = work.customer;
  if (work.phase === 'greet') return `${c.greeting.word}!`;
  if (work.phase === 'make' && work.special.stage === 'done') {
    const tip = SPECIAL_TIPS[work.special.result];
    return tip === 2 ? `Wow, it's perfect! Here's a ${cash(tip)} tip!` : tip ? `Yum! Here's a ${cash(tip)} tip.` : 'Oh! Well, I bet it still tastes nice.';
  }
  if (work.taught) return work.taught.english ? `I'm from England: we say "${work.taught.word}"!` : `Here we say "${work.taught.word}"!`;
  if (work.phase === 'pay') return `Here's ${cash(c.paidWith)}!`;
  if (work.thanks > 0) return work.abroad ? `${THANKS[c.greeting?.from] ?? 'Thank you!'} Here's a ${cash(1)} tip` : 'Thank you!';
  return work.phase === 'make' ? orderWords(work.special) : null;
}

// What they are buying: still to scan on the left, then past the till with its price on a label.
// Abroad it comes out once the food is made, and the food is the first thing.
function shopping(ctx, work, cash) {
  const c = work.customer, ready = c && work.phase !== 'greet' && work.phase !== 'make';
  const paid = c ? c.items.slice(0, work.scanned).reduce((n, i) => n + i.price, 0) : 0;
  drawRegister(ctx, 566, BELT, c ? cash(Math.round(paid * 100) / 100) : '');
  if (!ready) return;
  c.items.forEach((item, i) => {
    const done = i < work.scanned, x = done ? 526 - (work.scanned - 1 - i) * 56 : 214 + (i - work.scanned) * 58;
    dot(ctx, x, BELT - 5, 19, alpha(SHADOW, 0.25), 3.6);
    if (work.abroad && i === 0) drawFood(ctx, work.special, x, BELT - 5, 0.42); else drawProduct(ctx, item.product, x, BELT - 6, 1.35);
    if (done) { rr(ctx, x - 24, BELT + 12, 48, 20, 8, '#FFFDF6'); write(ctx, cash(item.price), x, BELT + 27, { size: 12.5, align: 'center' }); }
  });
}

function progress(ctx, work, job, cash) {
  const s = Math.floor(work.seconds);
  card(ctx, 16, 38, 272, 98);
  write(ctx, `${job.name}${job.rank && job.rank !== 'Staff' ? ` (${job.rank})` : ''}`, 34, 64, { size: 17, most: 236 });
  write(ctx, `Customer ${Math.min(work.served + 1, SHIFT_CUSTOMERS)} of ${SHIFT_CUSTOMERS}  ·  Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, 34, 89, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : GOOD });
  const time = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  write(ctx, work.abroad ? `Tips: ${cash(work.tips)}  ·  Time: ${time}  ·  Esc: go home` : `Time: ${time}  ·  Esc: go home early`, 34, 114, { size: 12.5, weight: 500, colour: '#75668A', most: 240 });
}

function prompt(ctx, view, work, cash) {
  const c = work.customer, pick = (title, items) => {
    card(ctx, 176, FLOOR - 18, 608, 124);
    write(ctx, title, 480, FLOOR + 1, { size: 14, align: 'center' });
    options(ctx, items, work.index, 188, FLOOR + 9, 584, { row: 31 });
  };
  if (work.phase === 'greet') pick('Say hello back in their language', c.greeting.choices);
  else if (work.phase === 'make') makingPrompt(ctx, view, FLOOR + 32, work.special);
  else if (work.phase === 'say') pick('What will you say to them?', c.saying.map((s) => s.text));
  else if (work.phase === 'scan') {
    const left = c.items.length - work.scanned;
    paper(ctx, view, FLOOR + 32, `Press Space to scan the next thing  (${left} left)`, { least: 420 });
  } else if (work.phase === 'pay') {
    paper(ctx, view, FLOOR + 6, `The total is ${cash(c.total)}. They gave you ${cash(c.paidWith)}.`, { least: 560, h: 42, size: 17 });
    paper(ctx, view, FLOOR + 58, 'Work out the change on the calculator, then press Space to give it', { h: 36, size: 13.5, tone: 'mint' });
  }
}

// The shop's own things on three boards behind you, in a papered frame.
function shelves(ctx, catalogue, colour) {
  const { x, w, top, rows } = SHELF, h = rows.at(-1) - top + 16;
  sprite(ctx, `till-shelves-${colour}`, x - 14, top - 16, w + 28, h + 30, (c) => {
    c.translate(14, 16);
    rr(c, -8, -6, w + 16, h + 12, 18, alpha(SHADOW, 0.24)); rr(c, -8, -10, w + 16, h + 12, 18, fade(c, 0, 0, 0, h, lighter(WOOD, 0.4), WOOD));
    rr(c, 0, -2, w, h - 4, 12, fade(c, 0, 0, 0, h, lighter(colour, 0.86), lighter(colour, 0.7)));
    for (const y of rows) { c.fillStyle = fade(c, 0, y - top - 50, 0, y - top - 36, alpha(SHADOW, 0.16), alpha(SHADOW, 0)); c.fillRect(0, y - top - 50, w, 14); rr(c, -3, y - top, w + 6, 9, 4.5, fade(c, 0, y - top, 0, y - top + 9, '#FFFBF2', '#E6CCB4')); }
    grain(c, w + 28, h + 30, 12, 0.02);
  });
  rows.forEach((y, r) => { for (let k = 0; k < 7; k++) { const px = x + 18 + k * 31; dot(ctx, px, y, 11, alpha(SHADOW, 0.22), 2.6); drawProduct(ctx, catalogue[(r * 7 + k) % catalogue.length], px, y, 0.85); } });
}

// The post office: a wall of little doors, stuffed with letters and tied-up parcels.
function pigeonholes(ctx) {
  const { x, w, top, rows } = SHELF, h = rows.at(-1) - top + 16;
  sprite(ctx, 'till-pigeonholes', x - 14, top - 16, w + 28, h + 30, (c) => {
    c.translate(14, 16);
    const next = scatter(41), cols = 4, cw = w / cols, ch = (h - 6) / 3;
    rr(c, -8, -6, w + 16, h + 12, 18, alpha(SHADOW, 0.24)); rr(c, -8, -10, w + 16, h + 12, 18, fade(c, 0, 0, 0, h, lighter(WOOD, 0.4), WOOD));
    for (let r = 0; r < 3; r++) for (let k = 0; k < cols; k++) {
      const px = k * cw + 3, py = r * ch, pw = cw - 6, ph = ch - 6, foot = py + ph;
      rr(c, px, py, pw, ph, 9, fade(c, 0, py, 0, foot, '#C79F97', '#EFD6C8'));
      if ((r + k) % 3 === 0) {
        const bw = 34, bh = 26 + next() * 8, bx = px + (pw - bw) / 2;
        rr(c, bx, foot - bh, bw, bh, 5, fade(c, 0, foot - bh, 0, foot, '#F3D3AE', '#D9A980')); rr(c, bx + bw / 2 - 2.5, foot - bh, 5, bh, 1, '#F08F9E'); rr(c, bx, foot - bh / 2 - 2, bw, 4, 1, '#F08F9E');
        for (const s of [-1, 1]) dot(c, bx + bw / 2 + s * 5, foot - bh - 2, 5, '#F08F9E', 3);
      } else for (let i = 0; i < 6; i++) {
        const lh = 24 + next() * 13; c.save(); c.translate(px + 7 + i * 6.6, foot); c.rotate(0.14 - next() * 0.1);
        rr(c, 0, -lh, 5.4, lh, 1.6, ['#FFFDF6', '#FFE3E6', '#DCEBFA', '#FFF1CC'][Math.floor(next() * 4)]); rr(c, 1, -lh + 3, 3.4, 5, 1, ['#E5748A', '#7FB4E6', '#7CCBA6'][i % 3]); c.restore();
      }
      rr(c, px - 2, foot - 1, pw + 4, 6, 3, '#FFF6EA');
    }
  });
}
