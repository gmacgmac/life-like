// Your recipe book (D157): the open book with its riddles, the pantry you mix from, what came out
// of the oven, and the book on your phone. Drawing only: the rules are in engine/recipebook.js.

import { PANTRY, SECRET_BAKES, pantryName, secretBakeOf } from '../../data/bakes.js';
import { BAKES } from '../engine/bakery.js';
import { drawPantry, drawBake, drawFlop } from '../art/baking.js';
import { drawProduct } from '../art/product.js';
import { FAMILIES } from '../../data/products.js';
import { wrapWords } from '../art/effects.js';
import { sparkleBurst } from '../art/goldenticket.js';
import { PLUM, GOOD, BAD, write, card, badge } from '../art/workroom.js';
import { ROUNDED, SHADOW, alpha, rr, dot, fade, sprite, grain } from '../art/paint.js';
import { paper } from './card.js';

const SOFT = '#75668A', GOLD = '#F2B84B';
const mixWords = (mix) => mix.map(pantryName).join(' + ');
function lines(ctx, words, x, y, w, { size = 14, step = size + 6, most = 4, ...look } = {}) {
  ctx.font = `${look.weight ?? 700} ${size}px ${ROUNDED}`;
  const all = wrapWords(ctx, words, w).slice(0, most);
  all.forEach((l, i) => write(ctx, l, x, y + i * step, { size, ...look }));
  return y + all.length * step;
}
// A bake you have not found: its shape in the dark, with a question mark.
function unknown(ctx, x, y, r) { dot(ctx, x, y, r, '#EADFF0'); dot(ctx, x, y, r * 0.8, '#DCCDE6'); write(ctx, '?', x, y + r * 0.36, { size: r, weight: 800, colour: '#FFFFFF', align: 'center' }); }

export function drawGo(ctx, view, go, t) {
  // The oven is in the kitchen itself, so nothing covers it.
  if (go.stage === 'oven') {
    paper(ctx, view, 442, 'What will it be? Press Space when it is in the golden part', { h: 38, tone: 'peach' });
    paper(ctx, view, 494, `${mixWords(go.picked)}  ·  Raw or burnt just goes back in`, { h: 34, size: 13 });
    return;
  }
  ctx.fillStyle = alpha(SHADOW, 0.36); ctx.fillRect(0, 0, view.width, view.height);
  if (go.stage === 'riddle') openBook(ctx, view, go);
  else if (go.stage === 'mix') pantry(ctx, view, go);
  else done(ctx, view, go, t);
}

const BOOK = { x: 90, y: 44, w: 780, h: 420 };
function openBook(ctx, view, { index, book, t }) {
  const { x, y, w, h } = BOOK, mid = x + w / 2;
  sprite(ctx, 'recipe-book', x - 24, y - 20, w + 48, h + 48, (c) => {
    c.translate(24, 20);
    rr(c, -12, 0, w + 24, h + 12, 26, alpha(SHADOW, 0.4)); rr(c, -12, -8, w + 24, h + 14, 26, fade(c, 0, 0, w, h, '#F6A6B4', '#E5849A'));
    for (const s of [0, 1]) for (const k of [2, 1, 0]) rr(c, s * (w / 2) + (s ? 0 : -k * 3), 4 + k * 2, w / 2 + (s ? k * 3 : k * 3), h - 8, s ? [4, 20, 20, 4] : [20, 4, 4, 20], k ? '#F1E3DC' : fade(c, s * w / 2, 0, s * w / 2 + w / 2, 0, ...(s ? ['#EFE0DA', '#FFFBF0', '#FFFDF6'] : ['#FFFDF6', '#FFFBF0', '#EFE0DA'])));
    grain(c, w, h, 21, 0.02);
    rr(c, w - 62, -6, 24, 74, [3, 3, 0, 0], '#8FCDB2'); c.fillStyle = '#FFFBF0'; c.beginPath(); c.moveTo(w - 62, 68); c.lineTo(w - 50, 56); c.lineTo(w - 38, 68); c.fill();
  });
  write(ctx, 'My recipe book', x + 28, y + 42, { size: 21, weight: 800, colour: '#C25C78' });
  write(ctx, `${book.count} of ${SECRET_BAKES.length} found`, mid - 24, y + 41, { size: 13, weight: 600, colour: SOFT, align: 'right' });
  book.rows.forEach(({ bake, found }, i) => {
    const ry = y + 58 + i * 43, on = i === index;
    rr(ctx, x + 20, ry + 2, w / 2 - 42, 37, 13, alpha(SHADOW, 0.13)); rr(ctx, x + 20, ry, w / 2 - 42, 37, 13, on ? '#FFF1C4' : '#FFFFFF');
    if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke(); }
    badge(ctx, x + 40, ry + 18.5, i + 1, 10, on ? GOLD : '#C9B9DE');
    if (found) drawBake(ctx, bake.id, x + 78, ry + 31, 0.42); else unknown(ctx, x + 78, ry + 18.5, 14);
    write(ctx, found ? bake.name : 'Secret bake', x + 106, ry + 24, { size: 15, colour: found ? PLUM : '#9A8DAA', most: 190 });
    if (found) write(ctx, '✓', mid - 46, ry + 24, { size: 16, weight: 800, colour: GOOD, align: 'center' });
  });

  const { bake, found, clues, tries } = book.rows[index], left = mid + 30, wide = w / 2 - 60;
  if (found) {
    write(ctx, bake.name, mid + w / 4, y + 52, { size: 22, weight: 800, align: 'center', most: wide - 60 });
    dot(ctx, mid + w / 4, y + 172, 104, '#FFF0C4', 92); drawBake(ctx, bake.id, mid + w / 4, y + 222, 1.7);
    recipeLine(ctx, bake.needs, mid + w / 4, y + 304);
    write(ctx, 'The bakery sells this one for you!', mid + w / 4, y + 380, { size: 14, weight: 600, colour: GOOD, align: 'center' });
  } else {
    write(ctx, `Riddle ${index + 1}`, left, y + 48, { size: 21, weight: 800, colour: '#C25C78' });
    let at = y + 84;
    clues.forEach((clue, k) => {
      if (k) { write(ctx, k === 1 ? 'A better clue' : 'The best clue', left, at + 2, { size: 12, weight: 700, colour: '#C98A2E' }); at += 23; }
      at = lines(ctx, clue, left, at, wide, { size: k ? 15 : 18, weight: k ? 600 : 700 }) + 12;
    });
    if (tries.length) {
      write(ctx, 'You tried', left, y + 316, { size: 12, weight: 700, colour: SOFT });
      tries.slice(-3).forEach((mix, k) => write(ctx, `✗  ${mixWords(mix)}`, left, y + 338 + k * 20, { size: 13, weight: 600, colour: '#A06A7C', most: wide }));
    } else if (at < y + 300) { dot(ctx, mid + w / 4, y + 280, 62, '#F6EEF6', 56); unknown(ctx, mid + w / 4, y + 280, 42 + Math.sin(t * 2) * 2); }
  }
  paper(ctx, view, 482, found ? 'You found this one! Pick a secret one  ·  Esc: go home' : 'Up and down to choose  ·  Enter: try this one  ·  Esc: go home', { h: 38, least: 460 });
}

function recipeLine(ctx, needs, cx, y) {
  needs.forEach((id, k) => { const px = cx + (k ? 62 : -62); dot(ctx, px, y, 31, '#FFFFFF'); drawPantry(ctx, id, px, y, 0.95); write(ctx, pantryName(id), px, y + 48, { size: 13, weight: 600, colour: SOFT, align: 'center' }); });
  write(ctx, '+', cx, y + 9, { size: 26, weight: 800, colour: GOLD, align: 'center' });
}

function pantry(ctx, view, { index, at, picked, note, book }) {
  const x = 130, y = 26, w = 700, h = 440, row = book.rows[index];
  card(ctx, x, y, w, h, '#FFFBF0', '#FFEDF0');
  rr(ctx, x + 18, y + 16, w - 36, 58, 16, '#FFF0C9');
  // The plainest clue you have, as the one worth reading.
  ctx.font = `700 16px ${ROUNDED}`;
  const said = wrapWords(ctx, row.clues.at(-1), w - 80).slice(0, 2);
  said.forEach((l, k) => write(ctx, l, x + w / 2, y + (said.length > 1 ? 40 : 51) + k * 21, { size: 16, align: 'center' }));
  PANTRY.forEach(({ id, name }, i) => {
    const bw = 116, bh = 98, bx = x + 22 + (i % 4) * (bw + 8), by = y + 88 + Math.floor(i / 4) * (bh + 10), on = i === at, got = picked.includes(id);
    rr(ctx, bx, by + 3, bw, bh, 18, alpha(SHADOW, 0.2)); rr(ctx, bx, by, bw, bh, 18, fade(ctx, 0, by, 0, by + bh, '#FFFFFF', got ? '#CFEFDD' : on ? '#FFF0C0' : '#FFF6EE'));
    ctx.strokeStyle = on ? GOLD : got ? '#7CCBA6' : alpha('#E9C9A8', 0.7); ctx.lineWidth = on ? 4 : got ? 3 : 1.5; ctx.stroke();
    drawPantry(ctx, id, bx + bw / 2, by + 42, 1.25);
    write(ctx, name, bx + bw / 2, by + 86, { size: 13.5, align: 'center' });
    if (got) { ctx.strokeStyle = '#5BB98C'; ctx.lineWidth = 4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(bx + bw - 28, by + 18); ctx.lineTo(bx + bw - 22, by + 25); ctx.lineTo(bx + bw - 12, by + 11); ctx.stroke(); }
  });
  // The bowl, with a place for each of the two things.
  const cx = x + w - 90;
  write(ctx, 'My mix', cx, y + 112, { size: 16, weight: 800, align: 'center', colour: '#C25C78' });
  [0, 1].forEach((k) => {
    const cy = y + 170 + k * 116, id = picked[k];
    dot(ctx, cx, cy, 43, id ? '#D9F3E4' : '#F6EEF6'); ctx.strokeStyle = id ? '#7CCBA6' : '#CDBBDD'; ctx.lineWidth = 2.6; if (!id) ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.arc(cx, cy, 43, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    if (id) drawPantry(ctx, id, cx, cy, 1.3); else write(ctx, '?', cx, cy + 12, { size: 34, weight: 800, colour: '#CDBBDD', align: 'center' });
  });
  write(ctx, '+', cx, y + 237, { size: 26, weight: 800, colour: GOLD, align: 'center' });
  const tried = row.tries.slice(-3);
  if (tried.length) { write(ctx, 'You tried', cx, y + 362, { size: 11.5, colour: SOFT, align: 'center' }); tried.forEach((mix, k) => write(ctx, `✗ ${mixWords(mix)}`, cx, y + 380 + k * 17, { size: 11.5, weight: 600, colour: '#A06A7C', align: 'center', most: 160 })); }
  paper(ctx, view, 482, note ?? `Arrows to move  ·  Enter: put it in${picked.length ? ' or take it out' : ''}  ·  Esc: back to the book`, { h: 38, least: 460, tone: note ? 'peach' : 'cream' });
}

const picture = (id) => { const b = BAKES.find((k) => k.id === id), f = FAMILIES.find((k) => k.id === b.familyId), v = f.variants.find((k) => k.name === b.variant) ?? f.variants[0]; return { shape: f.shape, colour: v.colour }; };
function done(ctx, view, go, t) {
  const x = 230, y = 40, w = 500, h = 424, cx = x + w / 2, { result, picked, riddle, book } = go, grow = Math.min(1, 0.4 + go.t * 2);
  card(ctx, x, y, w, h, '#FFFBF0', result.kind === 'secret' ? '#FFF0D0' : '#F3ECFA');
  if (result.kind === 'secret') {
    dot(ctx, cx, y + 182, 122, 'rgba(255,232,160,0.8)', 104); if (result.fresh) sparkleBurst(ctx, cx, y + 170, go.t);
    write(ctx, result.fresh ? (result.other ? 'You found a different one!' : 'You found it!') : 'You know this one already!', cx, y + 46, { size: 27, weight: 800, colour: GOOD, align: 'center' });
    drawBake(ctx, result.id, cx, y + 236, 2 * grow);
    write(ctx, secretBakeOf(result.id).name, cx, y + 298, { size: 25, weight: 800, align: 'center' });
    write(ctx, mixWords(picked), cx, y + 323, { size: 14, weight: 600, colour: SOFT, align: 'center' });
    rr(ctx, x + 40, y + 342, w - 80, 56, 16, '#DDF5E6');
    write(ctx, result.fresh ? `It's in your book! That's ${book.count} of ${SECRET_BAKES.length}.` : 'It is in your book.', cx, y + 365, { size: 15, colour: GOOD, align: 'center' });
    write(ctx, 'The bakery sells it, and you get 50p for each one.', cx, y + 386, { size: 13.5, weight: 600, colour: GOOD, align: 'center' });
  } else {
    const known = result.kind === 'known', clue = book.rows[go.index].clues.at(-1), more = book.rows[go.index].tries.length < riddle.clues.length;
    write(ctx, known ? 'That one is no secret!' : 'Oh dear, a flop!', cx, y + 46, { size: 27, weight: 800, colour: known ? PLUM : BAD, align: 'center' });
    dot(ctx, cx, y + 158, 104, 'rgba(255,255,255,0.7)', 84);
    if (known) drawProduct(ctx, picture(result.id), cx, y + 214, 3 * grow); else drawFlop(ctx, picked, cx, y + 212, 1.7 * grow, t);
    write(ctx, known ? `${result.name}: the bakery bakes those already.` : `${mixWords(picked)} made a ${result.name}.`, cx, y + 262, { size: 15.5, align: 'center', most: w - 40 });
    write(ctx, result.right ? 'One of those two is right!' : 'Neither of those is in it.', cx, y + 285, { size: 14, weight: 700, colour: result.right ? GOOD : '#A06A7C', align: 'center' });
    rr(ctx, x + 30, y + 302, w - 60, 100, 16, '#FFF0C9'); write(ctx, more ? 'A better clue for next time' : 'Your best clue', cx, y + 325, { size: 12.5, colour: '#B07A1E', align: 'center' });
    lines(ctx, clue, cx, y + 350, w - 100, { size: 16, align: 'center', most: 2, step: 22 });
  }
  if (go.t > 0.6) paper(ctx, view, 482, 'Enter: go home', { h: 38, least: 300 });
}

// The book on the phone: eight little pictures, and the clues you have for the one you are on.
export function drawRecipesApp(ctx, { x, y, w, rows, index, count }) {
  write(ctx, count === rows.length ? 'You found them all!' : `${count} of ${rows.length} found`, x + w / 2, y + 8, { size: 13, colour: count === rows.length ? '#B07A1E' : SOFT, align: 'center' });
  const cw = (w + 6) / 2, ch = 53;
  rows.forEach(({ bake, found }, i) => {
    const bx = x - 3 + cw * (i % 2) + 3, by = y + 18 + Math.floor(i / 2) * ch, on = i === index;
    rr(ctx, bx, by, cw - 6, ch - 5, 13, on ? '#FFF1C8' : found ? '#FFFFFF' : '#F0EAF4'); if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke(); }
    if (found) drawBake(ctx, bake.id, bx + cw / 2 - 3, by + 38, 0.48); else unknown(ctx, bx + cw / 2 - 3, by + 24, 16);
  });
  const { bake, found, clues } = rows[index], top = y + 234;
  rr(ctx, x - 2, top, w + 4, 106, 14, found ? '#E4F5EA' : '#FFFFFF');
  write(ctx, found ? bake.name : `Riddle ${index + 1}`, x + w / 2, top + 22, { size: 14, colour: found ? GOOD : '#C25C78', align: 'center' });
  if (found) { bake.needs.forEach((id, k) => drawPantry(ctx, id, x + w / 2 + (k ? 38 : -38), top + 56, 0.8)); write(ctx, '+', x + w / 2, top + 62, { size: 18, colour: GOLD, align: 'center' }); write(ctx, mixWords(bake.needs), x + w / 2, top + 94, { size: 11.5, weight: 600, colour: SOFT, align: 'center' }); }
  else lines(ctx, clues.at(-1), x + w / 2, top + 43, w - 14, { size: 12, weight: 600, align: 'center', step: 17, most: 4 });
}
