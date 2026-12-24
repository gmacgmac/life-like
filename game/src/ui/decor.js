// Decorating your home (D146) on screen: your collection as a page of cards with the cosy stars
// on top, the thing you are moving about, and the Big Home Shop's app on the phone.

import { ROUNDED, SHADOW, alpha, rr, fade } from '../art/paint.js';
import { star } from '../art/decorations.js';
import { drawThingIcon } from '../art/furniture.js';
import { text } from './office.js';
import { COUNTRIES } from '../../data/postcards.js';

const PLUM = '#5A4B6C';
const write = (ctx, words, x, y, size, { colour = PLUM, weight = 700, align = 'center' } = {}) => {
  ctx.font = `${weight} ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = align; ctx.fillText(words, x, y); ctx.textAlign = 'left';
};

// Cosy stars in a row: the ones you have are gold, the ones still to earn are pale.
export function drawStars(ctx, x, y, r, stars, most) {
  const gap = r * 2.5, from = x - ((most - 1) * gap) / 2;
  for (let i = 0; i < most; i++) star(ctx, from + i * gap, y, r, i < stars ? '#FFC94D' : '#E6DCE8');
}

// Cosy points are little moons, so nobody takes them for the stars that three of them make.
function moons(ctx, x, y, r, n, colour = '#7E8CCB') {
  ctx.fillStyle = colour;
  for (let k = 0; k < n; k++) { const cx = x + k * r * 2.7; ctx.beginPath(); ctx.arc(cx, y, r, 0.75, Math.PI * 1.75); ctx.arc(cx + r * 0.42, y - r * 0.24, r * 0.86, Math.PI * 1.62, 0.95, true); ctx.closePath(); ctx.fill(); }
}

// A long name goes on two lines, so it stays on its card.
function twoLines(ctx, name, most) {
  ctx.font = `700 12.5px ${ROUNDED}`;
  const cut = name.lastIndexOf(' ');
  return cut < 0 || ctx.measureText(name).width <= most ? [name] : [name.slice(0, cut), name.slice(cut + 1)];
}

const COLS = 4, CARD = { w: 172, h: 104, gap: 10 }, PAGE = 12;
export const DECOR_COLS = COLS;
const LANDS = Object.values(COUNTRIES).map((c) => c.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
const LABEL = { out: ['In your room', '#2B7F5F'], box: ['In the box', '#B0693A'], coming: ['Coming tomorrow', '#4672AE'] };

// Every thing the shop sells, then a page of postcards (D150): yours in colour, the ones you have
// not got yet pale, so you can see what is left to collect, then the treasures from work (D155).
export function drawDecorPanel(ctx, view, { cards, index, stars, most, next, t, look = null }) {
  ctx.fillStyle = alpha(SHADOW, 0.35); ctx.fillRect(0, 0, view.width, view.height);
  const w = COLS * (CARD.w + CARD.gap) + 38, x = (view.width - w) / 2, y = 24, h = 480;
  rr(ctx, x + 3, y + 5, w, h, 26, alpha(SHADOW, 0.35));
  rr(ctx, x, y, w, h, 26, fade(ctx, x, y, x + w, y + h, '#FFEAF0', '#FFFBF4', '#E4F5EA'));
  const page = Math.floor(index / PAGE);
  ['Your things', 'Postcards', 'Treasures'].forEach((words, k) => {
    const tx = x + 26 + k * 138;
    rr(ctx, tx, y + 16, 130, 32, 16, k === page ? '#FFF1C4' : 'rgba(255,255,255,0.55)');
    if (k === page) { ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 2; ctx.stroke(); }
    write(ctx, words, tx + 65, y + 38, 15.5, { colour: k === page ? PLUM : '#9A8DAA' });
  });
  write(ctx, 'Cosy stars', x + w - 206, y + 38, 14, { align: 'right' });
  drawStars(ctx, x + w - 112, y + 33, 12, stars, most);
  write(ctx, next === null ? 'Your home is as cosy as can be! You get tired much more slowly.' : `Put out ${next} more moon${next === 1 ? '' : 's'} for ${stars ? 'another' : 'your first'} star. Every star helps you stay awake longer.`, x + 28, y + 64, 12.5, { align: 'left', weight: 500, colour: '#75668A' });
  cards.slice(page * PAGE, (page + 1) * PAGE).forEach(({ item, status, gold }, i) => {
    const cx = x + 24 + (i % COLS) * (CARD.w + CARD.gap), cy = y + 80 + Math.floor(i / COLS) * (CARD.h + CARD.gap), on = i === index % PAGE, mine = status !== 'none';
    rr(ctx, cx, cy, CARD.w, CARD.h, 16, on ? '#FFF1C4' : mine ? '#FFFFFF' : 'rgba(255,255,255,0.45)');
    if (on) { ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.save(); if (!mine) ctx.globalAlpha = 0.28; drawThingIcon(ctx, item.id, cx + 46, cy + 48, item.season ? 78 : 66, t, gold, look); ctx.restore();
    const name = item.season ? `${{ winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' }[item.season]} ${COUNTRIES[item.country].flag}` : item.name, left = cx + (item.season ? 92 : 88);
    const rows = twoLines(ctx, name, CARD.w - 94);
    rows.forEach((words, k) => write(ctx, words, left, cy + 32 - (rows.length - 1) * 9 + k * 15, 12.5, { align: 'left', colour: mine ? PLUM : '#9A8DAA' }));
    moons(ctx, cx + 95, cy + 47 + (rows.length - 1) * 5, 6.4, item.cosy, mine ? undefined : '#CFC6DC');
    const [words, colour] = LABEL[status] ?? [item.season ? `${COUNTRIES[item.country].name}, in ${item.season}` : item.treasure ? 'In a wobbly box at work' : `£${item.price} in the shop`, '#9A8DAA'];
    write(ctx, words, cx + CARD.w / 2, cy + 94, 11, { colour });
  });
  if (page === 2) write(ctx, 'Sometimes a box wobbles when you stack shelves or check deliveries. Open it and be kind!', view.width / 2, y + h - 48, 13);
  if (page === 1) write(ctx, `Each season the stands in ${LANDS} have a new postcard. All 4 from one country turn gold!`, view.width / 2, y + h - 48, 13);
  const pick = cards[index].status;
  write(ctx, `Arrows choose  ·  ${{ out: 'Enter to move it  ·  X to put it in the box', box: 'Enter to put it in your room', coming: 'The van brings it tomorrow morning', none: cards[index].item.treasure ? 'Find it in a surprise box at work' : page ? `Get it at the postcard stand in ${COUNTRIES[cards[index].item.country].name}` : 'Get it at the Big Home Shop, or on your phone' }[pick]}  ·  Esc to close`, view.width / 2, y + h - 18, 12.5, { colour: '#75668A' });
}

// Round the thing you are holding, so you can see it is still moving.
export function drawHolding(ctx, item, x, y, t) {
  const pad = 9 + Math.sin(t * 5) * 2, top = item.place === 'wall' ? y - item.h / 2 : item.id === 'rug' ? y - 22 : y - item.h;
  ctx.save();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.globalAlpha = 0.75; rr(ctx, x - item.w / 2 - pad, top - pad, item.w + pad * 2, item.h + pad * 2, 20); ctx.stroke();
  ctx.globalAlpha = 1; ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 18; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// The Big Home Shop on the phone: the same things at the same prices as in the shop.
const APP_ROWS = 6;
export function drawHomeShopApp(ctx, { x, y, w, app, index }) {
  const from = Math.max(0, Math.min(index - 2, app.rows.length - APP_ROWS));
  write(ctx, 'The van brings it tomorrow morning', x + w / 2, y, 10.5, { weight: 500, colour: '#75668A' });
  app.rows.slice(from, from + APP_ROWS).forEach(({ item, status }, k) => {
    const ry = y + 9 + k * 48, on = from + k === index, sold = status !== 'none';
    rr(ctx, x, ry, w, 43, 12, on ? '#EDE6FB' : '#FFFFFF');
    if (on) { ctx.strokeStyle = '#8E74CC'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.save(); if (sold) ctx.globalAlpha = 0.55; drawThingIcon(ctx, item.id, x + 26, ry + 21, 34); ctx.restore();
    write(ctx, item.name, x + 52, ry + 19, 13, { align: 'left' });
    moons(ctx, x + 58, ry + 31, 5, item.cosy);
    if (sold) write(ctx, status === 'coming' ? 'Coming!' : 'Yours ✓', x + w - 10, ry + 26, 11, { align: 'right', colour: '#2B7F5F' });
    else write(ctx, `£${item.price}`, x + w - 10, ry + 27, 15, { align: 'right' });
  });
  text(ctx, `${index + 1} of ${app.rows.length}`, x + w / 2, y + 9 + APP_ROWS * 48 + 10, { size: 10, colour: '#6B6257', align: 'center' });
}
