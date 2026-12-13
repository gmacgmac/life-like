// The caravan desk, where you write your own shopping lists (D114). Drawing only: the rules
// are in engine/lists.js, the keys in engine/scenes/home.js.

import { drawProduct } from '../art/product.js';
import { AISLE } from '../art/shop.js';
import { money, productName, shelfPrice } from '../engine/catalogue.js';
import { LIST_NAMES, MAX_ITEMS } from '../engine/lists.js';
import { getShop } from '../../data/shops.js';
import { panel } from './hud.js';
import { roundRect, text, choices } from './office.js';

const MUTED = '#6B6257';
const GOOD = '#1F7A5A';
export const DESK_COLS = 6;
const ROWS = 3;

const aisleName = (a) => (a === 'all' ? 'Everything' : AISLE[a]?.name ?? a);
export const describeList = (list) => (list
  ? `${getShop(list.shopId).name}, ${list.ids.length} thing${list.ids.length === 1 ? '' : 's'}`
  : 'empty');

export function drawDesk(ctx, { ui, hands, shown, chosen, view }) {
  if (ui.step === 'hand') {
    panel(ctx, 220, 110, view.width - 440, 230);
    text(ctx, 'Your lists: which one will you write on?', 240, 142, { size: 16, weight: 700 });
    text(ctx, 'You can carry two. Take one into a shop and the till checks it.', 240, 166, { size: 12, colour: MUTED });
    choices(ctx, LIST_NAMES.map((n, i) => ({ text: `${n}: ${describeList(hands[i])}` })), ui.index, 234, 184, view.width - 468, { row: 40 });
    text(ctx, '↑ ↓ choose  ·  Enter to write  ·  X to tear it up  ·  Esc to close',
      view.width / 2, 320, { size: 12, colour: MUTED, align: 'center' });
    return;
  }
  if (ui.step === 'shop') {
    panel(ctx, 220, 90, view.width - 440, 290);
    text(ctx, `${LIST_NAMES[ui.hand]}: which shop is it for?`, 240, 122, { size: 16, weight: 700 });
    choices(ctx, ui.shops.map((s) => ({ text: s.name })), ui.index, 234, 140, view.width - 468, { row: 40 });
    text(ctx, '↑ ↓ choose  ·  Enter  ·  Esc back', view.width / 2, 360, { size: 12, colour: MUTED, align: 'center' });
    return;
  }
  drawPicker(ctx, { ui, hands, shown, chosen, view });
}

function drawPicker(ctx, { ui, hands, shown, chosen, view }) {
  const list = hands[ui.hand];
  const shop = getShop(list.shopId);
  panel(ctx, 16, 16, view.width - 32, view.height - 32, 0.97);
  text(ctx, `${LIST_NAMES[ui.hand]}  ·  ${shop.name}`, 36, 46, { size: 18, weight: 700 });
  text(ctx, `${list.ids.length} of ${MAX_ITEMS}`, 680, 46, { size: 14, weight: 700, colour: list.ids.length >= MAX_ITEMS ? '#B5392F' : GOOD, align: 'right' });

  // Aisle buttons: a strip that keeps the chosen one in view.
  const first = Math.max(0, Math.min(ui.aisle - 3, ui.aisles.length - 6));
  let bx = 36;
  ui.aisles.slice(first, first + 6).forEach((a, i) => {
    const on = first + i === ui.aisle;
    const w = 100;
    ctx.fillStyle = on ? (AISLE[a]?.sign ?? '#5F5C55') : '#EFE9DC';
    roundRect(ctx, bx, 62, w, 30, 15); ctx.fill();
    if (on && ui.focus === 'aisles') { ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 3; ctx.stroke(); }
    text(ctx, aisleName(a), bx + w / 2, 82, { size: 13, weight: 600, colour: on ? '#FFFFFF' : '#2B2620', align: 'center' });
    bx += w + 8;
  });
  if (first > 0) text(ctx, '‹', 26, 83, { size: 16, colour: MUTED });
  if (first + 6 < ui.aisles.length) text(ctx, '›', bx, 83, { size: 16, colour: MUTED });

  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 36, 102, 644, 30, 6); ctx.fill();
  ctx.strokeStyle = '#DCD2BE'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, ui.search ? `Search: ${ui.search}|` : 'Type to search, like "black" or "chocolate"', 48, 122,
    { size: 13, colour: ui.search ? '#2B2620' : MUTED });

  const row = Math.floor(ui.cursor / DESK_COLS);
  const top = Math.max(0, row - (ROWS - 1));
  if (!shown.length) text(ctx, 'Nothing here. Try another aisle, or fewer letters.', 358, 260, { size: 14, colour: MUTED, align: 'center' });
  for (let i = top * DESK_COLS; i < Math.min(shown.length, (top + ROWS) * DESK_COLS); i++) {
    const p = shown[i];
    const cx = 36 + (i % DESK_COLS) * 108;
    const cy = 144 + (Math.floor(i / DESK_COLS) - top) * 108;
    const ticked = chosen.has(p.id);
    const on = i === ui.cursor && ui.focus === 'grid';
    ctx.fillStyle = ticked ? '#E3F2E8' : '#FBF7EC';
    roundRect(ctx, cx, cy, 100, 100, 8); ctx.fill();
    ctx.strokeStyle = on ? '#C89A2A' : ticked ? GOOD : '#E6DECB';
    ctx.lineWidth = on ? 3 : ticked ? 2 : 1; ctx.stroke();
    drawProduct(ctx, p, cx + 50, cy + 52, 1.5);
    nameLines(ctx, productName(p), cx + 50, cy + 66);
    text(ctx, money(shelfPrice(p, shop)), cx + 50, cy + 95, { size: 10, weight: 600, colour: MUTED, align: 'center' });
    if (ticked) text(ctx, '✓', cx + 88, cy + 18, { size: 16, weight: 700, colour: GOOD, align: 'center' });
  }
  const rows = Math.ceil(shown.length / DESK_COLS);
  if (rows > ROWS) text(ctx, `row ${row + 1} of ${rows}`, 680, 470, { size: 11, colour: MUTED, align: 'right' });

  // The list so far, as it will be in your hand.
  ctx.fillStyle = '#FFFCF0';
  ctx.fillRect(700, 62, 228, 410);
  text(ctx, 'Your list', 714, 88, { size: 15, weight: 700 });
  const byId = new Map(ui.catalogue.map((p) => [p.id, p]));
  list.ids.forEach((id, i) => {
    const p = byId.get(id);
    text(ctx, `• ${p ? productName(p) : id}`, 714, 116 + i * 24, { size: 12 });
  });
  if (!list.ids.length) text(ctx, 'Nothing yet. Pick things on the left.', 714, 116, { size: 12, colour: MUTED });

  text(ctx, '← → ↑ ↓ move  ·  Enter tick or untick  ·  type to search  ·  ↑ from the top row for aisles  ·  Esc done',
    view.width / 2, 500, { size: 12, colour: MUTED, align: 'center' });
}

// A product name on a card, in up to two short lines.
function nameLines(ctx, name, x, y) {
  ctx.font = '400 10px system-ui, sans-serif';
  const words = name.split(' ');
  const lines = [''];
  for (const w of words) {
    const tryLine = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (ctx.measureText(tryLine).width > 92 && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = tryLine;
  }
  lines.slice(0, 2).forEach((l, i) => {
    const s = i === 1 && lines.length > 2 ? `${l}…` : l;
    text(ctx, s, x, y + i * 12, { size: 10, align: 'center' });
  });
}

// The desk in the caravan: a little table with a pad of paper and a pencil.
export function deskArt(ctx, x, floor) {
  ctx.fillStyle = '#9C6E44';
  ctx.fillRect(x - 46, floor - 96, 92, 12);
  ctx.fillRect(x - 40, floor - 84, 8, 84);
  ctx.fillRect(x + 32, floor - 84, 8, 84);
  ctx.fillStyle = '#FFFDF4';
  ctx.fillRect(x - 24, floor - 106, 34, 12);
  ctx.strokeStyle = '#9CB8D8'; ctx.lineWidth = 1;
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x - 22, floor - 102 + i * 4); ctx.lineTo(x + 8, floor - 102 + i * 4); ctx.stroke(); }
  ctx.strokeStyle = '#E0A82A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 16, floor - 98); ctx.lineTo(x + 32, floor - 106); ctx.stroke();
}
