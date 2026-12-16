// Things that happen rather than things that are: a reaching arm, an item flying to the
// trolley, the load in the trolley, and the shove feedback.

import { SKIN } from './palette.js';
import { drawProduct } from './product.js';

const ease = (t) => 1 - (1 - t) * (1 - t);

// A straight arm that lifts from the shoulder and comes back down. It had an elbow solve
// before, which still read as odd: an arm swinging to a point is simply a limb rotating, and
// if the shelf is out of range the hand stops short rather than the arm growing.
export function drawReachArm(ctx, { shoulder, toX, toY, t, skin = 'fair', sleeve }) {
  const k = ease(Math.min(1, t));
  const tone = SKIN[skin] ?? SKIN.fair;

  const restX = shoulder.x + 3;
  const restY = shoulder.y + shoulder.reach * 0.74;
  const dx = toX - shoulder.x;
  const dy = toY - shoulder.y;
  const far = Math.hypot(dx, dy) || 1;
  const span = Math.min(far, shoulder.reach);
  const aimX = shoulder.x + (dx / far) * span;
  const aimY = shoulder.y + (dy / far) * span;

  const hx = restX + (aimX - restX) * k;
  const hy = restY + (aimY - restY) * k;

  ctx.save();
  ctx.lineCap = 'round';

  // Sleeve over the top half, skin over the rest: one straight limb, no joint.
  ctx.strokeStyle = sleeve ?? tone.shade;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(shoulder.x + (hx - shoulder.x) * 0.5, shoulder.y + (hy - shoulder.y) * 0.5);
  ctx.stroke();

  ctx.strokeStyle = tone.base;
  ctx.lineWidth = 11.5;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + (hx - shoulder.x) * 0.46, shoulder.y + (hy - shoulder.y) * 0.46);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  ctx.fillStyle = tone.base;
  ctx.beginPath();
  ctx.arc(hx, hy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = tone.line;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

export function spawnFlyer(product, fromX, fromY, toX, toY) {
  return { product, fromX, fromY, toX, toY, t: 0, dur: 0.46 };
}

// The item arcs into the trolley so a take is never silent or invisible.
export function drawFlyer(ctx, f) {
  const k = ease(Math.min(1, f.t / f.dur));
  const x = f.fromX + (f.toX - f.fromX) * k;
  const lift = Math.sin(Math.PI * k) * 42;
  const y = f.fromY + (f.toY - f.fromY) * k - lift;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(k * 1.4);
  ctx.scale(0.92, 0.92);
  drawProduct(ctx, f.product, 0, 0, 1);
  ctx.restore();
}

// What is actually in the trolley, stacked in the basket. Only the newest few fit, with a
// count for the rest, because a full week's shop will not fit in a basket you can draw.
export function drawTrolleyLoad(ctx, bag, x, y, facing) {
  if (!bag.length) return;
  const shown = bag.slice(-4);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  shown.forEach((p, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawProduct(ctx, p, 18 + col * 15, -22 - row * 13, 0.52);
  });
  if (bag.length > 4) {
    ctx.scale(facing, 1);
    ctx.fillStyle = '#44464B';
    ctx.font = '500 11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${bag.length - 4}`, facing * 44, -46);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

// A puff of annoyance above a shopper who has just been shoved or nudged.
export function drawShoveMark(ctx, x, y, strength) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, strength * 3);
  ctx.strokeStyle = '#B5392F';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const a = -Math.PI / 2 + i * 0.55;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
    ctx.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
    ctx.stroke();
  }
  ctx.restore();
}

// A contact shadow. Without one, a figure looks pasted onto the floor rather than standing
// on it, which was most of why the shop read as flat.
export function drawGroundShadow(ctx, x, y, width = 26, alpha = 0.24) {
  ctx.save();
  ctx.fillStyle = `rgba(48, 42, 34, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, width, width * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// What a shopper is after, shown above their head. You cannot see anyone's list, but you can
// see what they are going for, and that is how you read demand.
export function drawWantBubble(ctx, x, y, product) {
  const w = 40, h = 34;
  ctx.save();
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#CFC9BA';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 8, y - h);
  ctx.arcTo(x + w / 2, y - h, x + w / 2, y, 8);
  ctx.arcTo(x + w / 2, y, x - w / 2, y, 8);
  ctx.arcTo(x - w / 2, y, x - w / 2, y - h, 8);
  ctx.arcTo(x - w / 2, y - h, x + w / 2, y - h, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x, y + 7);
  ctx.lineTo(x + 5, y);
  ctx.closePath();
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.strokeStyle = '#CFC9BA';
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x, y + 7);
  ctx.lineTo(x + 5, y);
  ctx.stroke();
  ctx.restore();
  drawProduct(ctx, product, x, y - 7, 0.6);
}

// Under the person you would be talking to if you pressed Enter, so in a crowd there is
// never a doubt about who it is.
export function drawGlowRing(ctx, x, y, t = 0) {
  const pulse = 0.75 + Math.sin(t * 5) * 0.25;
  ctx.save();
  ctx.globalAlpha = 0.35 * pulse;
  ctx.fillStyle = '#FFD84A';
  ctx.beginPath();
  ctx.ellipse(x, y, 40, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#E8B020';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, 34, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// What someone says when you walk up to them. Words rather than a picture, because "I really
// want" and "I'm looking for" are different customers.
// Long sentences wrap onto more lines and the bubble grows upwards, so words never spill
// out of it; it is also kept on screen. `y` is the bottom of the bubble, where the tail starts.
export function drawSpeech(ctx, x, y, text, { max = 300, cross = false, size = 13, weight = 500 } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ui-sans-serif, system-ui, sans-serif`;
  const lines = wrapWords(ctx, text, max - 28);
  const w = Math.min(max, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28);
  const step = size + 5;
  const h = 16 + lines.length * step;
  const screen = ctx.canvas.width / (ctx.getTransform().a || 1);
  const left = Math.max(8, Math.min(x - w / 2, screen - 8 - w));
  const top = y - h;
  ctx.fillStyle = cross ? '#FFE3DF' : '#FFFFFF';
  ctx.strokeStyle = cross ? '#B5392F' : '#2B2620';
  ctx.lineWidth = cross ? 3 : 2;
  ctx.beginPath();
  ctx.moveTo(left + 10, top);
  ctx.arcTo(left + w, top, left + w, top + h, 10);
  ctx.arcTo(left + w, top + h, left, top + h, 10);
  ctx.lineTo(x + 8, top + h);
  ctx.lineTo(x, top + h + 10);
  ctx.lineTo(x - 6, top + h);
  ctx.arcTo(left, top + h, left, top, 10);
  ctx.arcTo(left, top, left + w, top, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cross ? '#B5392F' : '#2B2620';
  ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, left + w / 2, top + 8 + step * (i + 1) - 4));
  ctx.restore();
}

// Splits text into lines no wider than `max` at the current font. A single word longer than
// that keeps its own line rather than being cut.
export function wrapWords(ctx, text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) { lines.push(line); line = word; } else line = next;
  }
  lines.push(line);
  return lines;
}

// A yellow "!" over someone with a request, the way games mark a person with a job for you.
export function drawRequestBadge(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#FFD84A';
  ctx.strokeStyle = '#B8860B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3A2E10';
  ctx.font = '800 15px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x, y + 5);
  ctx.restore();
}

// A little envelope over someone waiting with a letter for you to post.
export function drawLetterBadge(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#A8232A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x - 15, y - 10, 30, 20);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 10); ctx.lineTo(x, y + 2); ctx.lineTo(x + 15, y - 10);
  ctx.stroke();
  ctx.fillStyle = '#C0262E';
  ctx.fillRect(x + 7, y - 7, 5, 6);
  ctx.restore();
}

// A shopping bag hanging from a hand at (x, y), with the top things poking out as it fills.
export function drawShoppingBag(ctx, items, x, y, full) {
  const w = 30, h = 34, top = y + 10;
  ctx.save();
  ctx.strokeStyle = '#6B5A44'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 7, top); ctx.quadraticCurveTo(x, y - 4, x + 7, top); ctx.stroke();
  items.slice(0, full > 0.5 ? 3 : full > 0.2 ? 2 : 1).forEach((p, i) => {
    drawProduct(ctx, p, x - 8 + i * 8, top + 8 - full * 8, 0.46);
  });
  ctx.fillStyle = '#E8D3A8';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top);
  ctx.lineTo(x + w / 2 + 2 * full, top + h); ctx.lineTo(x - w / 2 - 2 * full, top + h); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#B89A68'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#C9A06A';
  ctx.fillRect(x - w / 2, top, w, 4);
  ctx.restore();
}
