// Choosing clothes (D158), in the corner of Sainsbury's or at your own wardrobe: a page of the
// twelve pieces, a column for each season, and the mirror to see yourself in. Drawing only; the
// rules are in engine/clothes.js.

import { CLOTHES, SLOTS } from '../../data/clothes.js';
import { SEASONS } from '../engine/seasons.js';
import { owns, wears, weatherFor, dressed } from '../engine/clothes.js';
import { money } from '../engine/catalogue.js';
import { drawGarment } from '../art/character.js';
import { drawChangingRoom } from '../art/clothes.js';
import { workWalls, hangingLamps, write, card, PLUM, GOOD, BAD } from '../art/workroom.js';
import { SHADOW, alpha, rr, dot } from '../art/paint.js';
import { paper } from './card.js';

export const COLS = SEASONS.length;
// Read across, then down: a row of hats, a row of tops, a row of shoes.
export const GRID = SLOTS.flatMap((slot) => SEASONS.map((season) => CLOTHES.find((c) => c.slot === slot && c.season === season)));

const TITLE = { winter: '❄️ Winter', spring: '🌧️ Spring', summer: '☀️ Summer', autumn: '🍂 Autumn' };
const PAPER = { winter: '#E4F0FB', spring: '#E5F6E6', summer: '#FFF5CF', autumn: '#FCE6D4' };
const BOX = { x: 34, y: 96, w: 132, h: 116, gap: 9 };
const ROOM = { x: 634, y: 40, w: 270, h: 372 };
const SOFT = '#75668A';

export function weatherWords(worn, season) {
  const { right, wrong, feel } = weatherFor(worn, season);
  if (feel === 'hot') return { mood: 'hungry', tone: BAD, title: 'Phew, too hot!', words: `Too warm for ${season}: you get tired sooner` };
  if (feel === 'cold') return { mood: 'sad', tone: BAD, title: 'Brr, too cold!', words: `Not enough for ${season}: you get tired sooner` };
  if (right === SLOTS.length) return { mood: 'glad', tone: GOOD, title: 'Just right!', words: `Perfect for ${season}: you stay awake much longer` };
  if (right && !wrong) return { tone: GOOD, title: 'Good choice!', words: `Good for ${season}. ${SLOTS.length - right} more to be just right` };
  return { tone: SOFT, title: 'These are OK', words: `The right clothes for ${season} keep you awake longer` };
}

// What the bottom of a card says.
function label(piece, { shop, clothes, trial, price }) {
  const on = wears(trial, piece.id);
  if (owns(clothes, piece.id)) return on ? ['Wearing it', GOOD] : ['Yours', '#4672AE'];
  if (!shop) return ["At Sainsbury's", '#9A8DAA'];
  return on ? [`Trying on  ${money(price(piece))}`, '#B0693A'] : [money(price(piece)), PLUM];
}

export function drawClothes(ctx, view, { shop, clothes, trial, index, season, look, shut, t, purse, price }) {
  const colour = shop ? '#F2A46C' : '#B9A6E0';
  workWalls(ctx, view, colour);
  card(ctx, 18, 34, 594, 446);
  write(ctx, shop ? 'The clothes corner' : 'Your wardrobe', 38, 66, { size: 20 });
  if (shop) write(ctx, `You have ${money(purse)}`, 592, 66, { size: 15, align: 'right', colour: SOFT });
  SEASONS.forEach((s, i) => {
    const x = BOX.x + i * (BOX.w + BOX.gap), now = s === season;
    rr(ctx, x, 76, BOX.w, BOX.h * 3 + BOX.gap * 2 + 24, 18, PAPER[s]);
    if (now) { ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.stroke(); }
    write(ctx, TITLE[s], x + BOX.w / 2, 94, { size: 13.5, align: 'center' });
    if (now) { rr(ctx, x + BOX.w - 34, 66, 40, 17, 8.5, '#F2B84B'); write(ctx, 'NOW', x + BOX.w - 14, 78.5, { size: 11, weight: 800, colour: '#FFFFFF', align: 'center' }); }
  });
  GRID.forEach((piece, i) => {
    const x = BOX.x + (i % COLS) * (BOX.w + BOX.gap) + 6, y = BOX.y + Math.floor(i / COLS) * (BOX.h + BOX.gap) + 4, w = BOX.w - 12, h = BOX.h - 4, on = i === index;
    const mine = owns(clothes, piece.id), [words, tone] = label(piece, { shop, clothes, trial, price });
    rr(ctx, x, y + 2, w, h, 14, alpha(SHADOW, 0.14));
    rr(ctx, x, y, w, h, 14, on ? '#FFF1C4' : mine || shop ? '#FFFFFF' : 'rgba(255,255,255,0.5)');
    if (on) { ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.save(); if (!mine && !shop) ctx.globalAlpha = 0.3;
    drawGarment(ctx, piece.look, x + w / 2, y + 40, { hat: piece.look.scarfColour ? 42 : 52, top: 66, shoes: 40 }[piece.slot]);
    ctx.restore();
    if (wears(trial, piece.id)) { dot(ctx, x + w - 13, y + 13, 9, GOOD); write(ctx, '✓', x + w - 13, y + 17.5, { size: 12, weight: 800, colour: '#FFFFFF', align: 'center' }); }
    write(ctx, piece.name, x + w / 2, y + h - 22, { size: 13, align: 'center', colour: mine || shop ? PLUM : '#9A8DAA' });
    write(ctx, words, x + w / 2, y + h - 7, { size: 12, weight: 600, align: 'center', colour: tone });
  });

  const says = weatherWords(trial, season);
  drawChangingRoom(ctx, ROOM, { ...dressed(look, trial), feel: weatherFor(trial, season).feel }, t, { shut, mood: says.mood, colour });
  card(ctx, ROOM.x - 10, 420, ROOM.w + 20, 60);
  write(ctx, says.title, ROOM.x + ROOM.w / 2, 444, { size: 17, weight: 800, align: 'center', colour: says.tone });
  write(ctx, says.words, ROOM.x + ROOM.w / 2, 465, { size: 12, weight: 600, align: 'center', most: ROOM.w + 4 });
  hangingLamps(ctx, view, [625, 930]);

  const piece = GRID[index], on = wears(trial, piece.id), it = piece.slot === 'shoes' ? 'them' : 'it';
  const does = owns(clothes, piece.id) ? `Enter to ${on ? `take ${it} off` : `put ${it} on`}` : !shop ? `Sainsbury's on the High Street sells ${it}`
    : on ? `Enter to buy ${it} for ${money(price(piece))}` : `Enter to try ${it} on`;
  paper(ctx, view, view.height - 46, `Arrows choose  ·  ${does}  ·  Esc to ${shop ? 'go back to the shop' : 'close'}`, { h: 34, size: 13.5 });
}
