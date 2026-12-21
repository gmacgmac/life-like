// Drawing stamps and the making table's panel (D133). The rules are in engine/stamps.js.

import { money } from '../engine/catalogue.js';
import { panel } from './hud.js';
import { roundRect, text } from './office.js';

const INK = '#2B2620';
const MUTED = '#6B6257';

// A stamp: a perforated paper edge, a coloured middle with the picture, and a gold frame
// when it is fancy. `design` holds the picture, colour and border objects.
export function drawStamp(ctx, cx, cy, size, { picture, colour, border }) {
  const w = size, h = size * 1.2, x = cx - w / 2, y = cy - h / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);
  // The little holes round the edge.
  ctx.fillStyle = 'rgba(28, 24, 18, 0.35)';
  const step = size / 8;
  for (let i = step / 2; i < w; i += step) {
    for (const yy of [y, y + h]) { ctx.beginPath(); ctx.arc(x + i, yy, step / 4, 0, Math.PI * 2); ctx.fill(); }
  }
  for (let i = step / 2; i < h; i += step) {
    for (const xx of [x, x + w]) { ctx.beginPath(); ctx.arc(xx, y + i, step / 4, 0, Math.PI * 2); ctx.fill(); }
  }
  const pad = size * 0.1;
  ctx.fillStyle = colour.hex;
  ctx.fillRect(x + pad, y + pad, w - 2 * pad, h - 2 * pad);
  if (border.fancy) {
    ctx.strokeStyle = '#D4A62A'; ctx.lineWidth = size * 0.05;
    ctx.strokeRect(x + pad * 1.6, y + pad * 1.6, w - 3.2 * pad, h - 3.2 * pad);
    ctx.fillStyle = '#D4A62A';
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      ctx.beginPath(); ctx.arc(x + pad * 1.6 + dx * (w - 3.2 * pad), y + pad * 1.6 + dy * (h - 3.2 * pad), size * 0.06, 0, Math.PI * 2); ctx.fill();
    }
  }
  text(ctx, picture.icon, cx, cy + size * 0.16, { size: Math.round(size * 0.46), align: 'center' });
}

// The table: three rows to change with ← →, a big preview, and the day's favourite.
export function drawTablePanel(ctx, view, { design, row, favourite, stamps, price }) {
  const w = 560, h = 330, x = (view.width - w) / 2, y = 70;
  panel(ctx, x, y, w, h, 0.97);
  text(ctx, '✂️ Make a stamp', x + w / 2, y + 32, { size: 18, weight: 700, align: 'center' });
  text(ctx, `Today people love ${favourite.icon} ${favourite.name.toLowerCase()}s: they sell for double!`,
    x + w / 2, y + 56, { size: 12, weight: 600, colour: '#1F7A5A', align: 'center' });
  const rows = [['Picture', `${design.picture.icon} ${design.picture.name}`], ['Colour', design.colour.name],
    ['Border', `${design.border.name} · ${design.border.minutes} min`]];
  rows.forEach(([label, value], i) => {
    const ry = y + 78 + i * 62, on = i === row;
    ctx.fillStyle = on ? '#FFF1C8' : '#FFFFFF';
    roundRect(ctx, x + 24, ry, 300, 50, 10); ctx.fill();
    if (on) { ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, label, x + 40, ry + 20, { size: 11, colour: MUTED });
    text(ctx, value, x + 40, ry + 40, { size: 16, weight: 700 });
    text(ctx, '◀  ▶', x + 308, ry + 32, { size: 14, colour: on ? INK : '#C8C2B4', align: 'right' });
  });
  drawStamp(ctx, x + 440, y + 170, 120, design);
  text(ctx, `Sells for ${money(price)}`, x + 440, y + 268, { size: 15, weight: 800, align: 'center' });
  text(ctx, `You have ${stamps.length} stamp${stamps.length === 1 ? '' : 's'}`, x + 440, y + 290, { size: 11, colour: MUTED, align: 'center' });
  text(ctx, '↑ ↓ choose  ·  ← → change  ·  Enter to make  ·  Esc back', x + w / 2, y + h - 14, { size: 11, colour: MUTED, align: 'center' });
}
