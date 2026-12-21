// Full-screen states: choosing a character, the till scanning, and the receipt.

import { HABITS } from '../engine/habits.js';
import { drawCharacter } from '../art/character.js';
import { drawProduct } from '../art/product.js';
import { money, productName, shelfPrice } from '../engine/catalogue.js';
import { aboutProduct } from '../../data/about.js';
import { tillSummary } from '../engine/flow.js';
import { panel } from './hud.js';

const INK = '#2B2620';
const MUTED = '#6B6257';
const GOOD = '#1F7A5A';
const BAD = '#B5392F';

const wrap = (ctx, text, max) => {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
};

export function drawSelect(ctx, { characters, index, view }) {
  ctx.fillStyle = '#F4EFE4';
  ctx.fillRect(0, 0, view.width, view.height);

  ctx.fillStyle = INK;
  ctx.font = '500 26px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Choose who you are', 40, 56);
  ctx.font = '400 14px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText('Everyone starts with a bad name to put right.  ← → to choose, Enter to start.', 40, 80);

  const slot = (view.width - 80) / characters.length;
  characters.forEach((c, i) => {
    const x = 40 + slot * i + slot / 2;
    const on = i === index;
    if (on) {
      ctx.fillStyle = '#FFF8E6';
      ctx.fillRect(x - slot / 2 + 4, 100, slot - 8, 212);
      ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2;
      ctx.strokeRect(x - slot / 2 + 5, 101, slot - 10, 210);
    }
    ctx.globalAlpha = on ? 1 : 0.62;
    drawCharacter(ctx, c.look, { x, y: 302, height: 196, facing: 1 });
    ctx.globalAlpha = 1;
    ctx.fillStyle = on ? INK : MUTED;
    ctx.font = `${on ? 500 : 400} 14px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(c.name, x, 332);
  });

  const c = characters[index];
  panel(ctx, 40, 352, view.width - 80, 152);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '500 19px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(`${c.name}, ${c.age}`, 62, 384);
  ctx.font = '400 14px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText(c.tagline, 62, 406);

  ctx.fillStyle = INK;
  ctx.font = '400 14px ui-sans-serif, system-ui, sans-serif';
  wrap(ctx, c.story, view.width - 420).forEach((line, i) => ctx.fillText(line, 62, 432 + i * 20));
  if (HABITS[c.habit]) {
    ctx.fillStyle = BAD;
    ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif';
    const key = c.habit === 'keepLetters' ? 'K at the post office' : 'B';
    ctx.fillText(`Bad habit: ${HABITS[c.habit]} (${key})`, 62, 494);
  }

  const rx = view.width - 320;
  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('WANTS', rx, 384);
  ctx.fillText('MONEY', rx, 452);
  ctx.fillText('REPUTATION', rx, 484);
  ctx.fillStyle = INK;
  ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
  wrap(ctx, c.goal, 250).slice(0, 2).forEach((line, i) => ctx.fillText(line, rx, 402 + i * 17));
  ctx.font = '500 16px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(money(c.startMoney), rx + 110, 452);
  ctx.fillStyle = BAD;
  ctx.fillText(String(c.reputation), rx + 110, 484);
}

// The till, one item at a time (design decision D4). Nothing here says right or wrong --
// that is what the receipt is for.
export function drawScan(ctx, { scan, shop, view, character, cashier, had = 0, total = 0 }) {
  const FLOOR = 404;
  const BELT = 300;

  ctx.fillStyle = '#EDE6D8';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = '#DCD2BE';
  ctx.fillRect(0, FLOOR - 22, view.width, 22);
  ctx.fillStyle = '#D8CFBE';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);

  // The cashier stands behind the counter, so they are drawn before it.
  drawCharacter(ctx, cashier, { x: view.width - 392, y: FLOOR - 6, height: 196, facing: -1 });

  ctx.fillStyle = '#BFA887';
  ctx.fillRect(150, BELT + 6, view.width - 300, FLOOR - BELT - 6);
  ctx.fillStyle = '#D8C6A4';
  ctx.fillRect(144, BELT - 2, view.width - 288, 10);
  ctx.fillStyle = '#44464B';
  ctx.fillRect(168, BELT - 6, view.width - 420, 6);

  // The register: a box, a screen, and the scanner the items pass over.
  const rx = view.width - 268;
  ctx.fillStyle = '#9C8768';
  ctx.fillRect(rx, BELT - 74, 74, 70);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(rx + 8, BELT - 66, 58, 36);
  ctx.fillStyle = '#7FD4A8';
  ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(money(scan.running), rx + 60, BELT - 42);

  drawCharacter(ctx, character.look, { x: 96, y: FLOOR - 6, height: 196, facing: 1 });

  ctx.fillStyle = INK;
  ctx.font = '500 20px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Scanning\u2026', view.width / 2, 64);

  // Items already scanned ride the belt towards the register.
  const shown = scan.items.slice(0, scan.shown);
  shown.forEach((entry, i) => {
    const x = 210 + i * 54;
    if (x > rx - 40) return;
    drawProduct(ctx, entry.product, x, BELT - 6, 1);
  });

  const last = shown.at(-1);
  if (last) {
    panel(ctx, view.width / 2 - 210, 96, 420, 62);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = '500 15px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(clipTo(ctx, productName(last.product), 300), view.width / 2 - 192, 124);
    ctx.textAlign = 'right';
    ctx.font = '500 16px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(money(last.price), view.width / 2 + 192, 124);
    ctx.textAlign = 'left';
    ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.fillText(`item ${scan.shown} of ${scan.items.length}`, view.width / 2 - 192, 146);
    ctx.textAlign = 'right';
    ctx.fillText(`running total ${money(scan.running)}`, view.width / 2 + 192, 146);
    ctx.textAlign = 'left';
  }

  drawMoneyStrip(ctx, { had, total: scan.running, x: view.width / 2 - 210, y: 168, w: 420 });

  ctx.textAlign = 'center';
  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(
    scan.shown < scan.items.length ? 'Enter to speed up' : 'the till is adding it up\u2026',
    view.width / 2, view.height - 28);
  ctx.textAlign = 'left';
}

// The receipt: the only place that says right or wrong, and it says what you should have
// grabbed (design decisions D3 and F from the interview).
export function drawReceipt(ctx, { receipt, shop, view }) {
  ctx.fillStyle = '#EDE6D8';
  ctx.fillRect(0, 0, view.width, view.height);

  const w = 560;
  const x = view.width / 2 - w / 2;
  panel(ctx, x, 16, w, view.height - 56, 1);

  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '500 20px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(shop.name.toUpperCase(), view.width / 2, 50);
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText('thank you for shopping with us', view.width / 2, 68);

  ctx.textAlign = 'left';
  let y = 98;
  for (const line of receipt.lines) {
    ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = line.correct ? GOOD : BAD;
    ctx.fillText(line.correct ? '✓' : '✗', x + 22, y);

    ctx.fillStyle = INK;
    ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(clipTo(ctx, productName(line.wanted), w - 130), x + 44, y);

    if (!line.correct) {
      ctx.fillStyle = MUTED;
      ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
      const note = line.got
        ? `you got ${productName(line.got)}`
        : 'not in the trolley';
      ctx.fillText(clipTo(ctx, note, w - 140), x + 44, y + 15);
      y += 15;
    }
    y += 26;
  }

  y += 4;
  ctx.strokeStyle = '#DCD2BE'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 22, y); ctx.lineTo(x + w - 22, y); ctx.stroke();
  y += 24;

  ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
  const row = (label, value, colour = INK) => {
    ctx.fillStyle = MUTED; ctx.fillText(label, x + 22, y);
    ctx.textAlign = 'right'; ctx.fillStyle = colour;
    ctx.fillText(value, x + w - 22, y);
    ctx.textAlign = 'left'; y += 22;
  };
  row('Right first time', `${receipt.correctCount} of ${receipt.total}`,
    receipt.correctCount === receipt.total ? GOOD : INK);
  row('You had', money(receipt.budget));
  row('Your list', money(receipt.listSpend ?? 0));
  if (receipt.stockSpend) row('Stock to trade', money(receipt.stockSpend));
  row('Spent', money(receipt.spent));
  row('Change', money(receipt.change));
  if (receipt.refused?.length) {
    row(`Refused \u2014 ${shop.maxPerCustomer} per customer`, String(receipt.refused.length), BAD);
  }
  const fromList = receipt.ownList ? receipt.scanned.length - receipt.surplus.length : 0;
  if (fromList) row('Your own list: taken home', `${fromList} item${fromList > 1 ? 's' : ''}`, GOOD);
  if (receipt.surplus.length) {
    row('Kept to trade', `${receipt.surplus.length} item${receipt.surplus.length > 1 ? 's' : ''}`);
    ctx.fillStyle = MUTED;
    ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
    for (const p of receipt.surplus.slice(0, 4)) {
      ctx.fillText(`· ${clipTo(ctx, productName(p), w - 80)}`, x + 34, y);
      y += 15;
    }
    y += 6;
    ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
  }
  if (receipt.leftAtTill.length) {
    row('Left at the till (not enough money)', String(receipt.leftAtTill.length), BAD);
  }

  y += 10;
  ctx.textAlign = 'center';
  ctx.font = '500 17px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = receipt.perfect ? GOOD : INK;
  ctx.fillText(verdict(receipt), view.width / 2, y);

  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText('Enter to shop again  ·  R to change character', view.width / 2, view.height - 34);
  ctx.textAlign = 'left';
}

function verdict(r) {
  if (r.perfect) return 'Perfect shop';
  if (r.correctCount === r.total) return 'Everything on the list — and some extras';
  if (r.correctCount === 0) return 'Not one right. Read the labels.';
  return 'Close, but check the labels';
}

function clipTo(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > max) out = out.slice(0, -1);
  return `${out}…`;
}

// Over budget at the till. You can only leave with what you can pay for, and you choose
// what goes back -- which hurts most when the only thing dear enough was one you got right.
export function drawPutBack(ctx, { bag, index, budget, spent, shop, view }) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.55)';
  ctx.fillRect(0, 0, view.width, view.height);

  const w = 520;
  const rows = Math.min(bag.length, 8);
  const h = 206 + rows * 26;
  const x = view.width / 2 - w / 2;
  const y = view.height / 2 - h / 2;
  panel(ctx, x, y, w, h, 1);

  const over = Math.round((spent - budget) * 100) / 100;
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '500 19px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('You cannot afford all of that', view.width / 2, y + 38);
  ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = BAD;
  ctx.fillText(`${money(over)} too much — choose what goes back`, view.width / 2, y + 60);

  ctx.textAlign = 'left';
  drawMoneyStrip(ctx, { had: budget, total: spent, x: x + 16, y: y + 76, w: w - 32 });
  const start = Math.max(0, Math.min(index - 3, bag.length - rows));
  for (let i = 0; i < rows; i++) {
    const item = bag[start + i];
    const ry = y + 148 + i * 26;
    const on = start + i === index;
    if (on) {
      ctx.fillStyle = '#FFF2CE';
      ctx.fillRect(x + 16, ry - 15, w - 32, 24);
      ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 16.5, ry - 14.5, w - 33, 23);
    }
    ctx.fillStyle = INK;
    ctx.font = `${on ? 500 : 400} 13px ui-sans-serif, system-ui, sans-serif`;
    ctx.fillText(clipTo(ctx, productName(item), w - 140), x + 28, ry + 2);
    ctx.textAlign = 'right';
    ctx.fillText(money(item.paid ?? shelfPrice(item, shop)), x + w - 28, ry + 2);
    ctx.textAlign = 'left';
  }

  const footer = y + h - 44;
  ctx.strokeStyle = '#DCD2BE'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 22, footer - 14); ctx.lineTo(x + w - 22, footer - 14); ctx.stroke();

  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('← → choose  ·  Space put back  ·  Esc keep shopping', x + 28, footer + 6);
  ctx.textAlign = 'right';
  ctx.fillStyle = spent > budget ? BAD : GOOD;
  ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(spent > budget ? `${money(spent)} of ${money(budget)}`
    : `Enter to pay ${money(spent)}`, x + w - 28, footer + 6);
  ctx.textAlign = 'left';
}

// You had, it comes to, and either your change or how far over you are.
export function drawMoneyStrip(ctx, { had, total, x, y, w }) {
  const m = tillSummary(had, total);
  const cells = [
    ['You have', money(m.had), INK],
    ['Trolley', money(m.total), INK],
    m.over > 0 ? ['Over by', money(m.over), BAD] : ['Change', money(m.change), GOOD],
  ];
  const cw = w / 3;
  cells.forEach(([label, value, colour], i) => {
    const cx = x + i * cw;
    ctx.fillStyle = i === 2 && m.over > 0 ? '#FBE9E7' : '#F4F1EA';
    ctx.fillRect(cx + 3, y, cw - 6, 46);
    ctx.textAlign = 'center';
    ctx.fillStyle = MUTED;
    ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(label, cx + cw / 2, y + 17);
    ctx.fillStyle = colour;
    ctx.font = '500 16px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(value, cx + cw / 2, y + 37);
  });
  ctx.textAlign = 'left';
}

// Clicking a product you cannot reach shows you what it is, instead of nothing happening.
export function drawInfoCard(ctx, { slot, shop, view }) {
  const w = 380, h = 176;
  const x = view.width / 2 - w / 2;
  const y = view.height / 2 - h / 2 - 20;

  ctx.fillStyle = 'rgba(28, 24, 18, 0.4)';
  ctx.fillRect(0, 0, view.width, view.height);
  panel(ctx, x, y, w, h, 1);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '500 17px ui-sans-serif, system-ui, sans-serif';
  wrapInto(ctx, productName(slot.product), x + 22, y + 34, w - 110, 20);

  ctx.textAlign = 'right';
  ctx.font = '500 19px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(money(shelfPrice(slot.product, shop)), x + w - 22, y + 34);
  ctx.textAlign = 'left';

  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(`${slot.aisle} aisle  \u00B7  ${stockLine(slot)}`, x + 22, y + 58);

  ctx.fillStyle = INK;
  ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
  wrapInto(ctx, aboutProduct(slot.product), x + 22, y + 88, w - 44, 19);

  ctx.fillStyle = MUTED;
  ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Walk closer to take it  \u00B7  Esc or click to close', x + 22, y + h - 18);
}

const stockLine = (slot) => slot.count === 0 ? 'none left'
  : slot.count === 1 ? 'last one' : `${slot.count} on the shelf`;

function wrapInto(ctx, text, x, y, max, step) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, y + row * step);
      row += 1;
      line = word;
    } else line = next;
  }
  if (line) ctx.fillText(line, x, y + row * step);
}

// Outside the shop: what you are carrying, what it cost you, and what to do next.
// `euros` shows the E-purse beside the purse (D134); null hides it.
export function drawStreetHud(ctx, { stock, purse, reputation = 0, view, prompt, letters = 0, euros = null }) {
  const w = 250;
  panel(ctx, 16, 16, w, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = MUTED;
  ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Money', 28, 38);
  ctx.fillText('Stock to sell', 28, 64);
  ctx.fillText('Reputation', 28, 90);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = '500 16px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(euros === null ? money(purse) : `${money(purse)}  ·  €${euros.toFixed(2)}`, w + 4, 38);
  ctx.fillText(String(stock.length), w + 4, 64);
  ctx.fillStyle = reputation < 0 ? BAD : GOOD;
  ctx.fillText(String(reputation), w + 4, 90);
  ctx.textAlign = 'left';
  // A bar from -100 to 100, so going up is something you can see.
  const bx = 28, by = 98, bw = w - 24;
  ctx.fillStyle = '#E8E2D4';
  ctx.fillRect(bx, by, bw, 6);
  ctx.fillStyle = reputation < 0 ? BAD : GOOD;
  const mid = bx + bw / 2;
  const len = (Math.max(-100, Math.min(100, reputation)) / 100) * (bw / 2);
  ctx.fillRect(Math.min(mid, mid + len), by, Math.abs(len), 6);

  if (letters) {
    panel(ctx, 16, 126, w, 30);
    ctx.fillStyle = INK;
    ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`\u2709  ${letters} letter${letters > 1 ? 's' : ''} to post`, 28, 146);
  }

  if (!prompt) return;
  ctx.font = '500 14px ui-sans-serif, system-ui, sans-serif';
  const pw = Math.max(360, ctx.measureText(prompt).width + 40), px = view.width / 2 - pw / 2;
  panel(ctx, px, view.height - 62, pw, 40);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '500 14px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(prompt, view.width / 2, view.height - 36);
  ctx.textAlign = 'left';
}

// Haggling. You never see what they will pay; you find it by being told no. What you can
// see is which of your things this person wants at all: those carry a star, and the box
// opens on one of them.
export function drawTradePanel(ctx, { person, stock, index, asking, message, view, wanted = [] }) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.45)';
  ctx.fillRect(0, 0, view.width, view.height);

  const w = 540, h = 300;
  const x = view.width / 2 - w / 2;
  const y = view.height / 2 - h / 2 - 10;
  panel(ctx, x, y, w, h, 1);

  const item = stock[index];
  const isWanted = wanted.includes(index);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '500 18px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Selling on the street', x + 24, y + 36);

  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('\u2190 \u2192 choose  \u00B7  \u2191 \u2193 price  \u00B7  Enter offer  \u00B7  Esc walk away',
    x + 24, y + 56);

  if (!item) {
    ctx.fillStyle = INK;
    ctx.font = '400 14px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('You have nothing left to sell.', x + 24, y + 100);
    return;
  }

  drawProduct(ctx, item, x + 60, y + 150, 1.5);

  ctx.fillStyle = INK;
  ctx.font = '500 16px ui-sans-serif, system-ui, sans-serif';
  wrapInto(ctx, productName(item), x + 110, y + 100, w - 280, 20);

  ctx.font = '500 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = isWanted ? GOOD : BAD;
  ctx.fillText(isWanted ? '\u2605 They want this' : 'They don\u2019t want this', x + 110, y + 142);
  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(`you paid ${money(item.paid ?? 0)}`, x + 110, y + 160);

  ctx.textAlign = 'right';
  ctx.fillStyle = MUTED;
  ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('ASKING', x + w - 24, y + 92);
  ctx.fillStyle = INK;
  ctx.font = '500 30px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(money(asking), x + w - 24, y + 124);

  const margin = Math.round((asking - (item.paid ?? 0)) * 100) / 100;
  ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = margin >= 0 ? GOOD : BAD;
  ctx.fillText(`${margin >= 0 ? '+' : ''}${money(margin)} profit`, x + w - 24, y + 146);
  ctx.textAlign = 'left';

  // Everything in your bag, so you can see at once which things this person would buy.
  const size = 44, gap = 8;
  const shown = stock.slice(0, 9);
  const rowW = shown.length * size + (shown.length - 1) * gap;
  let cx = x + w / 2 - rowW / 2;
  const cy = y + 184;
  shown.forEach((thing, i) => {
    const on = i === index;
    ctx.fillStyle = on ? '#FFF2CE' : '#F4F1EA';
    ctx.fillRect(cx, cy, size, size);
    if (on) {
      ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2;
      ctx.strokeRect(cx + 1, cy + 1, size - 2, size - 2);
    }
    ctx.save();
    ctx.globalAlpha = wanted.includes(i) ? 1 : 0.4;
    drawProduct(ctx, thing, cx + size / 2, cy + size - 6, 0.85);
    ctx.restore();
    if (wanted.includes(i)) {
      ctx.fillStyle = '#E8A31A';
      ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText('\u2605', cx + size - 14, cy + 15);
    }
    cx += size + gap;
  });
  if (stock.length > shown.length) {
    ctx.fillStyle = MUTED;
    ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`+${stock.length - shown.length}`, cx, cy + 26);
  }
  if (!wanted.length) {
    ctx.fillStyle = BAD;
    ctx.font = '500 12px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('This person doesn\u2019t want anything you have. Try someone else.', x + w / 2, cy - 8);
    ctx.textAlign = 'left';
  }

  // Patience, so you can see them losing interest.
  ctx.fillStyle = MUTED;
  ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('PATIENCE', x + 24, y + h - 22);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < person.patience ? '#1F7A5A' : '#DCD6C8';
    ctx.beginPath();
    ctx.arc(x + 96 + i * 18, y + h - 26, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (message) {
    ctx.fillStyle = message.good ? GOOD : BAD;
    ctx.font = '500 15px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(message.text, x + w - 24, y + h - 20);
    ctx.textAlign = 'left';
  }
}

// Inside the second-hand shop: they buy anything you carry, at half its normal price.
export function drawSecondhand(ctx, { stock, index, offer, view }) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.45)';
  ctx.fillRect(0, 0, view.width, view.height);
  const rows = Math.min(stock.length, 7);
  const w = 480, h = 138 + rows * 30;
  const x = view.width / 2 - w / 2;
  const y = view.height / 2 - h / 2;
  panel(ctx, x, y, w, h, 1);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '500 18px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('Second-hand shop', x + 24, y + 36);
  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('"We\u2019ll buy anything! But only for half price."', x + 24, y + 56);

  const start = Math.max(0, Math.min(index - 3, stock.length - rows));
  for (let i = 0; i < rows; i++) {
    const item = stock[start + i];
    const ry = y + 80 + i * 30;
    const on = start + i === index;
    if (on) {
      ctx.fillStyle = '#FFF2CE';
      ctx.fillRect(x + 16, ry, w - 32, 28);
      ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 16.5, ry + 0.5, w - 33, 27);
    }
    drawProduct(ctx, item, x + 36, ry + 25, 0.7);
    ctx.fillStyle = INK;
    ctx.font = `${on ? 500 : 400} 13px ui-sans-serif, system-ui, sans-serif`;
    ctx.fillText(clipTo(ctx, productName(item), w - 200), x + 56, ry + 19);
    ctx.fillStyle = MUTED;
    ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`paid ${money(item.paid ?? 0)}`, x + w - 100, ry + 19);
    ctx.fillStyle = GOOD;
    ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(money(offer(item)), x + w - 28, ry + 19);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = MUTED;
  ctx.font = '400 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('\u2191 \u2193 choose  \u00B7  Enter sell it  \u00B7  Esc leave', x + 24, y + h - 20);
}
