// Products on the shelf. One drawing per shape key in data/products.js, sized to sit on a
// shelf board with its base at (x, y). Like the character rig, these are the only place that
// knows how a product looks.

import { sprite, fade, alpha, SHADOW } from './paint.js';

// Darken a hex by a fixed step, so a shaded part never needs its own palette entry.
function shadeOf(hex, amount = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * amount);
  const g = Math.round(((n >> 8) & 255) * amount);
  const b = Math.round((n & 255) * amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const round = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const SHAPES = {
  ball(ctx, c, s) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.arc(0, -9 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.88);
    ctx.beginPath(); ctx.arc(0, -4 * s, 9 * s, 0, Math.PI); ctx.fill();
  },
  bottle(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -7 * s, -26 * s, 14 * s, 26 * s, 3 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.8); round(ctx, -3.5 * s, -33 * s, 7 * s, 8 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.55;
    round(ctx, -6 * s, -18 * s, 12 * s, 8 * s, 1.5 * s); ctx.fill(); ctx.globalAlpha = 1;
  },
  vial(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -4.5 * s, -16 * s, 9 * s, 16 * s, 1.5 * s); ctx.fill();
    ctx.fillStyle = '#2B2B2E'; round(ctx, -3 * s, -24 * s, 6 * s, 9 * s, 1.5 * s); ctx.fill();
  },
  tube(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -5 * s, -22 * s, 10 * s, 22 * s, 4 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.78); round(ctx, -4 * s, -26 * s, 8 * s, 5 * s, 1.5 * s); ctx.fill();
  },
  box(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -9 * s, -24 * s, 18 * s, 24 * s, 2 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.82); round(ctx, -9 * s, -24 * s, 18 * s, 6 * s, 2 * s); ctx.fill();
  },
  tub(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -8 * s, -20 * s, 16 * s, 20 * s, 3 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.74); round(ctx, -9 * s, -24 * s, 18 * s, 5 * s, 2 * s); ctx.fill();
  },
  pouch(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -10 * s, -20 * s, 20 * s, 20 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.8); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-10 * s, -14 * s); ctx.lineTo(10 * s, -14 * s); ctx.stroke();
  },
  socks(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -10 * s, -17 * s, 20 * s, 17 * s, 3 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.84);
    round(ctx, -8 * s, -14 * s, 7 * s, 11 * s, 3 * s); ctx.fill();
    round(ctx, 1 * s, -14 * s, 7 * s, 11 * s, 3 * s); ctx.fill();
  },
  footspa(ctx, c, s) {
    ctx.fillStyle = shadeOf(c, 0.78);
    ctx.beginPath();
    ctx.moveTo(-14 * s, -22 * s); ctx.lineTo(14 * s, -22 * s);
    ctx.lineTo(11 * s, 0); ctx.lineTo(-11 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c; round(ctx, -14 * s, -26 * s, 28 * s, 6 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.5;
    round(ctx, -8 * s, -19 * s, 16 * s, 4 * s, 2 * s); ctx.fill(); ctx.globalAlpha = 1;
  },
  carton(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -6 * s, -28 * s, 12 * s, 28 * s, 1.5 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.8); round(ctx, -6 * s, -17 * s, 12 * s, 5 * s, 1 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.6;
    round(ctx, -4 * s, -25 * s, 8 * s, 4 * s, 1 * s); ctx.fill(); ctx.globalAlpha = 1;
  },
  plasterbox(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -10 * s, -16 * s, 20 * s, 16 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#F4F2EC';
    ctx.fillRect(-1.6 * s, -13 * s, 3.2 * s, 10 * s);
    ctx.fillRect(-5 * s, -9.6 * s, 10 * s, 3.2 * s);
  },
  candle(ctx, c, s) {
    ctx.fillStyle = '#E8E2D4'; round(ctx, -8 * s, -22 * s, 16 * s, 22 * s, 2 * s); ctx.fill();
    ctx.fillStyle = c; round(ctx, -8 * s, -15 * s, 16 * s, 9 * s, 1 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.7);
    round(ctx, -8.6 * s, -25 * s, 17.2 * s, 4 * s, 1.5 * s); ctx.fill();
    ctx.fillStyle = '#E8A33A';
    ctx.beginPath(); ctx.ellipse(0, -28 * s, 2.2 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  },
  giftbox(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -11 * s, -20 * s, 22 * s, 20 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#E8D9A8';
    ctx.fillRect(-2 * s, -20 * s, 4 * s, 20 * s);
    ctx.fillRect(-11 * s, -13 * s, 22 * s, 4 * s);
    ctx.beginPath();
    ctx.arc(-3.5 * s, -22 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.arc(3.5 * s, -22 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
  },
  calendar(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -12 * s, -26 * s, 24 * s, 26 * s, 2 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.72);
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillRect(-9.5 * s + col * 7 * s, -23 * s + r * 7.5 * s, 5 * s, 5.5 * s);
      }
    }
  },
  lipstick(ctx, c, s) {
    ctx.fillStyle = '#C8A24A'; round(ctx, -4 * s, -12 * s, 8 * s, 12 * s, 1 * s); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-3 * s, -12 * s); ctx.lineTo(3 * s, -12 * s);
    ctx.lineTo(3 * s, -21 * s); ctx.lineTo(-1 * s, -24 * s); ctx.lineTo(-3 * s, -20 * s);
    ctx.closePath(); ctx.fill();
  },
  brush(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -5 * s, -26 * s, 10 * s, 18 * s, 4 * s); ctx.fill();
    round(ctx, -2.4 * s, -10 * s, 4.8 * s, 10 * s, 2 * s); ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.7); ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 1.5 * s, -26 * s);
      ctx.lineTo(i * 1.5 * s, -30 * s);
      ctx.stroke();
    }
  },
  bale(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -13 * s, -24 * s, 26 * s, 24 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.6;
    round(ctx, -9 * s, -19 * s, 18 * s, 8 * s, 3 * s); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = shadeOf(c, 0.76); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-13 * s, -8 * s); ctx.lineTo(13 * s, -8 * s); ctx.stroke();
  },
  band(ctx, c, s) {
    ctx.strokeStyle = c; ctx.lineWidth = 4.5 * s;
    ctx.beginPath(); ctx.arc(0, -13 * s, 10 * s, Math.PI * 0.08, Math.PI * 0.92, true); ctx.stroke();
    ctx.lineWidth = 2 * s; ctx.strokeStyle = shadeOf(c, 0.76);
    ctx.beginPath(); ctx.arc(0, -13 * s, 10 * s, Math.PI * 0.08, Math.PI * 0.92, true); ctx.stroke();
  },
  minitree(ctx, c, s) {
    ctx.fillStyle = '#8C6A4A'; ctx.fillRect(-2.5 * s, -6 * s, 5 * s, 6 * s);
    ctx.fillStyle = c;
    for (let i = 0; i < 3; i++) {
      const w = 11 - i * 3;
      const top = -10 * s - i * 7 * s;
      ctx.beginPath();
      ctx.moveTo(0, top - 7 * s);
      ctx.lineTo(w * s, top);
      ctx.lineTo(-w * s, top);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#D4A32A';
    ctx.beginPath(); ctx.arc(0, -32 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  },
  baubles(ctx, c, s) {
    ctx.fillStyle = '#E8E2D4'; round(ctx, -11 * s, -14 * s, 22 * s, 14 * s, 2 * s); ctx.fill();
    const dots = [[-6, -16], [0, -19], [6, -16]];
    for (const [dx, dy] of dots) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 4.4 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.arc((dx - 1.4) * s, (dy - 1.4) * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();
    }
  },
  tin(ctx, c, s) {
    ctx.fillStyle = '#B8BCC2'; round(ctx, -8 * s, -22 * s, 16 * s, 22 * s, 2 * s); ctx.fill();
    ctx.fillStyle = c; ctx.fillRect(-8 * s, -18 * s, 16 * s, 14 * s);
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.6; ctx.fillRect(-5 * s, -14 * s, 10 * s, 5 * s); ctx.globalAlpha = 1;
  },
  jar(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -8 * s, -22 * s, 16 * s, 22 * s, 4 * s); ctx.fill();
    ctx.fillStyle = '#D9B468'; round(ctx, -7 * s, -27 * s, 14 * s, 6 * s, 1.5 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.7; ctx.fillRect(-6 * s, -15 * s, 12 * s, 7 * s); ctx.globalAlpha = 1;
  },
  loaf(ctx, c, s) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-12 * s, 0); ctx.lineTo(-12 * s, -12 * s);
    ctx.quadraticCurveTo(-12 * s, -22 * s, 0, -22 * s); ctx.quadraticCurveTo(12 * s, -22 * s, 12 * s, -12 * s);
    ctx.lineTo(12 * s, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.75); ctx.lineWidth = 1.2 * s;
    for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x * s - 2 * s, -19 * s); ctx.lineTo(x * s + 2 * s, -14 * s); ctx.stroke(); }
  },
  // Four rolls in a clear bag, two by two.
  roll(ctx, c, s) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; round(ctx, -12 * s, -22 * s, 24 * s, 22 * s, 3 * s); ctx.fill();
    for (const [x, y] of [[-5, -5], [5, -5], [-5, -14], [5, -14]]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x * s, y * s, 5 * s, 4.2 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x * s - 1 * s, y * s - 1.5 * s, 2.4 * s, 1.4 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  },
  croissant(ctx, c, s) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-13 * s, -2 * s); ctx.quadraticCurveTo(-8 * s, -16 * s, 0, -16 * s);
    ctx.quadraticCurveTo(8 * s, -16 * s, 13 * s, -2 * s); ctx.quadraticCurveTo(0, -6 * s, -13 * s, -2 * s);
    ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.72); ctx.lineWidth = 1.2 * s;
    for (const x of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(x * s - 1 * s, -15 * s); ctx.lineTo(x * s + 1.5 * s, -5 * s); ctx.stroke(); }
  },
  doughnut(ctx, c, s) {
    ctx.fillStyle = '#D89A5A'; ctx.beginPath(); ctx.ellipse(0, -7 * s, 11 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -9 * s, 10 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.6); ctx.beginPath(); ctx.ellipse(0, -9 * s, 3 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill();
  },
  cupcake(ctx, c, s) {
    ctx.fillStyle = '#E0E4EA'; ctx.beginPath();
    ctx.moveTo(-7 * s, -11 * s); ctx.lineTo(7 * s, -11 * s); ctx.lineTo(5 * s, 0); ctx.lineTo(-5 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -13 * s, 8 * s, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -19 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C0302A'; ctx.beginPath(); ctx.arc(0, -24 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
  },
  // A big round cake with candles, so it looks special next to everything else.
  cake(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -14 * s, -18 * s, 28 * s, 18 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; round(ctx, -14 * s, -20 * s, 28 * s, 5 * s, 2 * s); ctx.fill();
    for (const [x, col] of [[-6, '#F2A0C0'], [0, '#8EC5F0'], [6, '#F2D04A']]) {
      ctx.fillStyle = col; ctx.fillRect(x * s - 1 * s, -27 * s, 2 * s, 7 * s);
      ctx.fillStyle = '#F2A93B'; ctx.beginPath(); ctx.arc(x * s, -29 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
    }
  },
  sausageroll(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -13 * s, -10 * s, 26 * s, 10 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#9A5A3A'; ctx.beginPath(); ctx.ellipse(-12 * s, -5 * s, 2.5 * s, 3.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.7); ctx.lineWidth = 1.2 * s;
    for (const x of [-5, 1, 7]) { ctx.beginPath(); ctx.moveTo(x * s - 1.5 * s, -9 * s); ctx.lineTo(x * s + 1.5 * s, -6 * s); ctx.stroke(); }
  },
  pie(ctx, c, s) {
    ctx.fillStyle = '#B8BCC2'; ctx.beginPath();
    ctx.moveTo(-12 * s, -9 * s); ctx.lineTo(12 * s, -9 * s); ctx.lineTo(10 * s, 0); ctx.lineTo(-10 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -10 * s, 12 * s, 5 * s, 0, Math.PI, 0); ctx.lineTo(12 * s, -9 * s); ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.7); ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(-3 * s, -13 * s); ctx.lineTo(3 * s, -11 * s); ctx.stroke();
  },
  // An egg box with two rows of eggs peeping out of the lid.
  eggbox(ctx, c, s) {
    ctx.fillStyle = '#B8A890'; round(ctx, -13 * s, -10 * s, 26 * s, 10 * s, 2 * s); ctx.fill();
    ctx.fillStyle = c;
    for (const x of [-8, 0, 8]) { ctx.beginPath(); ctx.ellipse(x * s, -12 * s, 3.6 * s, 4.4 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  },
  // A pizza box, lid open a crack to show the pizza.
  pizza(ctx, c, s) {
    ctx.fillStyle = '#F2EDE2'; round(ctx, -14 * s, -7 * s, 28 * s, 7 * s, 1.5 * s); ctx.fill();
    ctx.fillStyle = '#E8C070'; ctx.beginPath(); ctx.ellipse(0, -9 * s, 12 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -9.5 * s, 10 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F4E8C0';
    for (const [x, y] of [[-5, -10], [3, -9], [6, -11]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 1.4 * s, 0, Math.PI * 2); ctx.fill(); }
  },
  cheese(ctx, c, s) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-11 * s, 0); ctx.lineTo(-11 * s, -10 * s); ctx.lineTo(11 * s, -16 * s); ctx.lineTo(11 * s, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.85);
    for (const [x, y] of [[-4, -5], [4, -8], [6, -3]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 1.6 * s, 0, Math.PI * 2); ctx.fill(); }
  },
  pastabag(ctx, c, s) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; round(ctx, -8 * s, -30 * s, 16 * s, 30 * s, 2 * s); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 1.4 * s;
    for (let x = -6; x <= 6; x += 2) { ctx.beginPath(); ctx.moveTo(x * s, -27 * s); ctx.lineTo(x * s, -3 * s); ctx.stroke(); }
    ctx.fillStyle = '#2F6B46'; ctx.fillRect(-8 * s, -14 * s, 16 * s, 6 * s);
  },
  fruit(ctx, c, s) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -8 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.85); ctx.beginPath(); ctx.arc(2 * s, -6 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6B4A33'; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(0, -16 * s); ctx.lineTo(1.5 * s, -20 * s); ctx.stroke();
  },
  // Pale paper with a coloured picture in the middle, so it reads as a stamp, not a box.
  stamp(ctx, c, s) {
    ctx.fillStyle = '#FBF7EC'; round(ctx, -8 * s, -20 * s, 16 * s, 20 * s, 1 * s); ctx.fill();
    ctx.fillStyle = c; round(ctx, -5.5 * s, -17.5 * s, 11 * s, 15 * s, 1 * s); ctx.fill();
  },
  envelope(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -12 * s, -16 * s, 24 * s, 16 * s, 1.5 * s); ctx.fill();
    ctx.strokeStyle = shadeOf(c, 0.75); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-12 * s, -16 * s); ctx.lineTo(0, -7 * s); ctx.lineTo(12 * s, -16 * s); ctx.stroke();
  },
  sachet(ctx, c, s) {
    ctx.fillStyle = c; round(ctx, -8 * s, -15 * s, 16 * s, 15 * s, 1.5 * s); ctx.fill();
    ctx.fillStyle = shadeOf(c, 0.82); round(ctx, -8 * s, -18 * s, 16 * s, 4 * s, 1 * s); ctx.fill();
  },
};

export function drawProduct(ctx, product, x, y, scale = 1) {
  const draw = SHAPES[product.shape] ?? SHAPES.box;
  const big = scale > 1.1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  sprite(ctx, `product-${product.shape}-${product.colour}-${big}`, -20, -42, 40, 44, (c) => {
    c.save();
    c.translate(20, 42);
    draw(c, product.colour, 1);
    c.restore();
    // Light from the left and a lavender shade on the right, only where the product is painted.
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = fade(c, 7, 0, 33, 0, 'rgba(255,252,244,0.42)', 'rgba(255,252,244,0.06)', alpha(SHADOW, 0.3));
    c.fillRect(0, 0, 40, 44);
    c.fillStyle = fade(c, 0, 10, 0, 44, 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.2));
    c.fillRect(0, 0, 40, 44);
  }, big ? 4.6 : 2.4);
  ctx.restore();
}

// A full slot shows a row of stock; one left shows a single lonely item, which is the cue
// that someone is about to take the last one.
export function drawSlotStock(ctx, slot, scale = 1) {
  const n = Math.min(slot.count, 3);
  const step = 11 * scale;
  const start = -((n - 1) * step) / 2;
  for (let i = 0; i < n; i++) {
    drawProduct(ctx, slot.product, slot.x + start + i * step, slot.y - 2, scale);
  }
}
