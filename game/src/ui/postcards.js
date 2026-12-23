// The postcard stand close up, and your collection on the phone (D150). Drawing only: the rules
// are in engine/postcards.js.

import { ROUNDED, SHADOW, alpha, rr, dot, fade } from '../art/paint.js';
import { drawPostcard } from '../art/postcards.js';
import { goldenTicket, sparkleBurst } from '../art/goldenticket.js';
import { COUNTRIES } from '../../data/postcards.js';

const PLUM = '#5A4B6C', SOFT = '#75668A';
const SEASON_WORDS = { winter: '❄️ Winter', spring: '🌸 Spring', summer: '☀️ Summer', autumn: '🍂 Autumn' };
const write = (ctx, words, x, y, size, { colour = PLUM, weight = 700, align = 'center' } = {}) => {
  ctx.font = `${weight} ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = align; ctx.fillText(words, x, y); ctx.textAlign = 'left';
};

// A card you have is in colour; one you have not got yet is a pale empty space waiting for it.
function slot(ctx, { item, status }, x, y, w, gold, t) {
  if (status !== 'none') { drawPostcard(ctx, item, x, y, w, { gold, t }); return; }
  const h = w * 0.75;
  ctx.save();
  rr(ctx, x - w / 2, y - h / 2, w, h, 6, 'rgba(255,255,255,0.6)');
  ctx.strokeStyle = '#CDBFDC'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
  write(ctx, '?', x, y + w * 0.12, w * 0.34, { colour: '#CDBFDC' });
  ctx.restore();
}
const have = (cards) => cards.filter((c) => c.status !== 'none').length;

export function drawCardStand(ctx, view, { card, cards, country, price, yours, message, t }) {
  ctx.fillStyle = alpha(SHADOW, 0.35); ctx.fillRect(0, 0, view.width, view.height);
  const w = 640, h = 446, x = (view.width - w) / 2, y = 34, gold = have(cards) === cards.length;
  rr(ctx, x + 3, y + 5, w, h, 26, alpha(SHADOW, 0.35));
  rr(ctx, x, y, w, h, 26, fade(ctx, x, y, x + w, y + h, '#FFEAF0', '#FFFBF4', '#E4F5EA'));
  write(ctx, card.name, x + 28, y + 42, 22, { align: 'left' });
  write(ctx, `with ${card.near}`, x + 28, y + 64, 13, { align: 'left', weight: 500, colour: SOFT });
  write(ctx, yours ? 'Yours ✓' : price, x + w - 28, y + 46, 22, { align: 'right', colour: yours ? '#2B7F5F' : PLUM });
  drawPostcard(ctx, card, x + 208, y + 222, 356, { gold, t });
  const cx = x + 514;
  write(ctx, `${COUNTRIES[country].name}: ${have(cards)} of ${cards.length}`, cx, y + 104, 14);
  cards.forEach((c, i) => {
    const sy = y + 142 + i * 62;
    slot(ctx, c, cx - 40, sy, 72, gold, t);
    write(ctx, SEASON_WORDS[c.item.season], cx + 6, sy + 5, 12.5, { align: 'left', colour: c.status === 'none' ? '#9A8DAA' : PLUM });
  });
  const words = message ?? (yours ? (gold ? 'You have them all! ✨' : 'Come back next season for a different one') : null);
  if (words) write(ctx, words, view.width / 2, y + h - 38, 13.5);
  write(ctx, yours ? 'Enter to go back' : 'Enter to buy it  ·  Esc to go back', view.width / 2, y + h - 16, 12.5, { colour: SOFT, weight: 500 });
}

// On the phone: a page for each country, with the cards you have and the ones still to find.
// Under them, how near you are to the golden ticket (D152), or the ticket itself once it is yours.
export function drawPostcardApp(ctx, { x, y, w, sets, index, season, t }) {
  const { country, cards } = sets[index], top = y;
  const gold = have(cards) === cards.length;
  write(ctx, `${COUNTRIES[country].flag} ${COUNTRIES[country].name}`, x + 2, top + 12, 14, { align: 'left' });
  write(ctx, gold ? 'All 4! ✨' : `${have(cards)} of ${cards.length}`, x + w - 2, top + 12, 13, { align: 'right', colour: gold ? '#B07A1E' : SOFT });
  cards.forEach((c, i) => {
    const cx = x + w * (i % 2 ? 0.75 : 0.25), cy = top + 66 + Math.floor(i / 2) * 116;
    slot(ctx, c, cx, cy, 98, gold, t);
    write(ctx, SEASON_WORDS[c.item.season], cx, cy + 54, 11.5);
    write(ctx, { out: 'On your wall', box: 'In the box' }[c.status] ?? (c.item.season === season ? 'On sale now!' : 'Not yet'), cx, cy + 68, 10, { weight: 500, colour: c.status === 'none' ? (c.item.season === season ? '#C0454C' : '#9A8DAA') : '#2B7F5F' });
  });
  sets.forEach((s, k) => dot(ctx, x + w / 2 + (k - (sets.length - 1) / 2) * 15, top + 316, k === index ? 4.6 : 3.4, k === index ? '#E58FAE' : '#DCD0E2'));
  write(ctx, '← → for another country', x + w / 2, top + 338, 11, { colour: PLUM });
  const all = sets.flatMap((s) => s.cards);
  if (have(all) === all.length) { goldenTicket(ctx, x + w / 2, top + 281, 118, t); return; }
  write(ctx, 'Get all 4 for shiny gold frames!', x + w / 2, top + 272, 10.5, { weight: 500, colour: SOFT });
  write(ctx, `✈️ Golden ticket: ${have(all)} of ${all.length} cards`, x + w / 2, top + 291, 11.5, { colour: '#B07A1E' });
}

// The moment you win it: the ticket swings up out of a burst of sparkles. `t` counts from then.
export function drawTicketWon(ctx, view, { t }) {
  const x = view.width / 2, y = 220, grown = Math.min(1, t * 1.5), pop = 1 + Math.sin(grown * Math.PI) * 0.16 - (1 - grown) ** 3;
  ctx.fillStyle = `rgba(74,62,120,${0.62 * grown})`; ctx.fillRect(0, 0, view.width, view.height);
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.12);
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; ctx.fillStyle = fade(ctx, 0, 0, Math.cos(a) * 560, Math.sin(a) * 560, `rgba(255,226,140,${0.4 * grown})`, 'rgba(255,226,140,0)'); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.1) * 580, Math.sin(a - 0.1) * 580); ctx.lineTo(Math.cos(a + 0.1) * 580, Math.sin(a + 0.1) * 580); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  sparkleBurst(ctx, x, y, t);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6) * 0.035 - (1 - grown) * 0.6); ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop)); goldenTicket(ctx, 0, 0, 420, t); ctx.restore();
  ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, (t - 0.5) * 2)); ctx.shadowColor = 'rgba(60,46,100,0.55)'; ctx.shadowBlur = 8;
  write(ctx, 'You found every postcard!', x, 92, 32, { colour: '#FFF3C4', weight: 800 });
  write(ctx, 'Every plane is free for you now, for ever.', x, 372, 21, { colour: '#FFFDF6' });
  write(ctx, 'It is in your Postcards app. Press Enter to go on.', x, 404, 15, { colour: '#F3E8FA', weight: 600 });
  ctx.restore();
}
