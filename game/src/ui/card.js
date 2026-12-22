// The soft card in the top left, and the paper slips that carry the words at the bottom (D144).

import { ROUNDED, SHADOW, alpha, mix, lighter, rr, dot, fade, sprite, grain } from '../art/paint.js';
import { FULL_ENERGY, isTired, clockText, NIGHT } from '../engine/daytime.js';
import { HUNGRY_BELOW } from '../engine/home.js';
import { money } from '../engine/catalogue.js';

const INK = '#4A3F5C', MUTED = '#6E6382';
const GOOD = '#2B7F5F', BAD = '#BC3F50';                  // for words, dark enough to read on the card
const MINT = '#7CCBA6', CORAL = '#EE8B8B', SKY = '#94A9E6'; // for the bars
const W = 250, X = 16, PAD = 14;

const font = (ctx, size) => { ctx.font = `600 ${size}px ${ROUNDED}`; };
function write(ctx, words, x, y, size, colour, align = 'left') {
  font(ctx, size);
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(words, x, y);
  ctx.textAlign = 'left';
}

// Little pictures, each drawn round its own middle, about 18 across.
const ICONS = {
  coin(c) {
    dot(c, 0, 0.8, 8.6, '#D79A4E'); dot(c, 0, 0, 8.4, fade(c, -6, -8, 6, 8, '#FFE9A8', '#F4BE62')); dot(c, 0, 0, 6.2, '#F9D27C');
    write(c, '£', 0, 4, 11, '#A8692F', 'center');
  },
  parcel(c) {
    rr(c, -8, -6, 16, 14, 3.5, fade(c, 0, -6, 0, 8, '#E9BE93', '#CF9A70')); rr(c, -8.6, -8, 17.2, 5.6, 2.5, '#F1CDA6');
    rr(c, -2, -8, 4, 16, 1, '#F59DB0'); dot(c, -3, -9, 2.8, '#F59DB0', 2); dot(c, 3, -9, 2.8, '#F59DB0', 2);
  },
  heart(c) {
    c.fillStyle = fade(c, 0, -8, 0, 8, '#FBA7B8', '#EC7892');
    c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-13, -1, -8, -10, 0, -4.4); c.bezierCurveTo(8, -10, 13, -1, 0, 8); c.fill();
    dot(c, -3.6, -3, 1.8, 'rgba(255,255,255,0.7)');
  },
  letter(c) {
    rr(c, -9, -6, 18, 13, 3, '#FFFDF8'); c.strokeStyle = '#C9A8C6'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(-8, -4.6); c.lineTo(0, 1.6); c.lineTo(8, -4.6); c.stroke(); dot(c, 0, 1.6, 2, '#EC7892');
  },
  sun(c) {
    for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * Math.PI) / 4); rr(c, -1.3, -9.6, 2.6, 4, 1.3, '#F7BE64'); c.restore(); }
    dot(c, 0, 0, 5.4, fade(c, 0, -5, 0, 5, '#FFE59A', '#FBC765'));
  },
  moon(c) {
    c.fillStyle = fade(c, -6, -8, 4, 8, '#FBD98A', '#E9AE55');
    c.beginPath(); c.arc(0, 0, 8, 0.9, 5.1); c.arc(4, -1.5, 6.6, 4.5, 1.35, true); c.fill();
    dot(c, 6, -3, 1.3, '#E9AE55'); dot(c, 3.6, 2.4, 0.9, '#E9AE55');
  },
  apple(c) {
    c.fillStyle = fade(c, 0, -5, 0, 8, '#F79A93', '#E46D74');
    c.beginPath(); c.moveTo(0, -3.6); c.bezierCurveTo(-11, -8.6, -10, 8.6, -2.6, 8.4); c.quadraticCurveTo(0, 7.4, 2.6, 8.4); c.bezierCurveTo(10, 8.6, 11, -8.6, 0, -3.6); c.fill();
    c.strokeStyle = '#9C7060'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(0, -7, 1.4, -8.6); c.stroke();
    c.save(); c.translate(4.4, -7); c.rotate(-0.4); dot(c, 0, 0, 3.4, '#8FCB8C', 1.8); c.restore();
    dot(c, -4, -0.6, 1.6, 'rgba(255,255,255,0.65)');
  },
  pillow(c) {
    c.fillStyle = fade(c, 0, -5, 0, 8, '#C9D3FF', '#8FA2E6');
    c.beginPath(); c.moveTo(-9, -4); c.quadraticCurveTo(0, -1, 9, -4); c.quadraticCurveTo(6.4, 2, 9, 8); c.quadraticCurveTo(0, 5.4, -9, 8); c.quadraticCurveTo(-6.4, 2, -9, -4); c.fill();
    write(c, 'z', 1, -4, 8, '#7F8FD0'); write(c, 'z', 6, -7, 6, '#7F8FD0');
  },
};
const icon = (ctx, name, x, y) => sprite(ctx, `icon-${name}`, x - 12, y - 12, 24, 24, (c) => { c.translate(12, 12); ICONS[name](c); });

// A soft groove, filled from `from` to `to` (0 to 1).
function bar(ctx, x, y, w, h, from, to, colour) {
  rr(ctx, x, y, w, h, h / 2, alpha(SHADOW, 0.17));
  const len = (to - from) * w;
  if (len < 0.5) return;
  ctx.save();
  // Cut to the groove's shape, so a nearly empty bar keeps its round end.
  rr(ctx, x, y, w, h, h / 2); ctx.clip();
  rr(ctx, x + from * w, y, len, h, h / 2, fade(ctx, 0, y, 0, y + h, lighter(colour, 0.35), colour));
  rr(ctx, x + from * w + 3, y + 1.6, Math.max(0, len - 6), h * 0.24, h * 0.12, 'rgba(255,255,255,0.55)');
  ctx.restore();
}

// The card itself: pink fading down into mint, with a pale rim and a soft shadow.
function backing(ctx, y, h) {
  ctx.save();
  ctx.globalAlpha *= 0.95;
  sprite(ctx, `card-${h}`, X - 12, y - 12, W + 24, h + 28, (c) => {
    c.translate(12, 12);
    c.save();
    c.shadowColor = alpha(SHADOW, 0.38); c.shadowBlur = 20; c.shadowOffsetY = 6;
    rr(c, 0, 0, W, h, 20, '#FFFBF6');
    c.restore();
    rr(c, 2.5, 2.5, W - 5, h - 5, 17.5, fade(c, 0, 0, W * 0.35, h, '#FFD3E0', '#FFE8E8', '#EEF5E9', '#C2ECD6'));
    c.save();
    rr(c, 2.5, 2.5, W - 5, h - 5, 17.5); c.clip();
    dot(c, W - 24, 6, 54, 'rgba(255,255,255,0.26)'); dot(c, 22, h + 2, 48, 'rgba(255,255,255,0.24)');
    c.restore();
    c.save(); c.translate(-12, -12); grain(c, W + 24, h + 16, 71, 0.022); c.restore();
  });
  ctx.restore();
}

const DAY_H = 95;   // the day and the two bars
function dayRows(ctx, y, { hunger, day, energy = FULL_ENERGY, time = null }) {
  const left = X + PAD + 26, right = X + W - PAD, w = right - left;
  const late = time !== null && time >= NIGHT;
  icon(ctx, late ? 'moon' : 'sun', X + PAD + 8, y + 14);
  write(ctx, `Day ${day}`, left, y + 19, 14, INK);
  if (time !== null) write(ctx, clockText(time), right, y + 19, 14, INK, 'right');
  const hungry = hunger < HUNGRY_BELOW, tired = isTired(energy);
  icon(ctx, 'apple', X + PAD + 8, y + 42);
  write(ctx, hungry ? 'Tummy: hungry!' : 'Tummy', left, y + 39, 11.5, hungry ? BAD : MUTED);
  bar(ctx, left, y + 43, w, 10, 0, hunger / 100, hungry ? CORAL : MINT);
  icon(ctx, 'pillow', X + PAD + 8, y + 74);
  write(ctx, tired ? 'Sleepy: go to bed!' : 'Awake', left, y + 70, 11.5, tired ? BAD : MUTED);
  bar(ctx, left, y + 74, w, 10, 0, energy / FULL_ENERGY, tired ? CORAL : SKY);
}

// The day card on its own, at home and at lunch (D90, D110).
export function tummy(ctx, y, now) {
  backing(ctx, y, DAY_H + 8);
  dayRows(ctx, y + 4, now);
}

// Out and about: your money, stock and reputation, any letters to post, and the day.
// `euros` shows the E-purse beside the purse (D134); null hides it.
export function drawStreetHud(ctx, { stock, purse, reputation = 0, view, prompt, letters = 0, euros = null, ...now }) {
  const y = 14, left = X + PAD + 26, right = X + W - PAD, at = X + PAD + 8;
  const more = letters ? 26 : 0;
  backing(ctx, y, 100 + more + DAY_H);
  const row = (name, label, value, ry, colour = INK) => {
    icon(ctx, name, at, ry - 5);
    write(ctx, label, left, ry, 12, MUTED);
    // Rich in two kinds of money still fits beside its label.
    font(ctx, 16);
    write(ctx, value, right, ry, Math.min(16, (16 * (right - left - 48)) / ctx.measureText(value).width), colour, 'right');
  };
  row('coin', 'Money', euros === null ? money(purse) : `${money(purse)}  ·  €${euros.toFixed(2)}`, y + 27);
  row('parcel', 'Stock to sell', String(stock.length), y + 52);
  row('heart', 'Reputation', String(reputation), y + 77, reputation < 0 ? BAD : GOOD);
  // From -100 to 100, so going up is something you can see.
  const f = 0.5 + Math.max(-100, Math.min(100, reputation)) / 200;
  bar(ctx, left, y + 83, right - left, 8, Math.min(0.5, f), Math.max(0.5, f), reputation < 0 ? CORAL : MINT);
  if (letters) {
    icon(ctx, 'letter', at, y + 107);
    write(ctx, `${letters} letter${letters > 1 ? 's' : ''} to post`, left, y + 111, 13, INK);
  }
  ctx.save();
  ctx.strokeStyle = alpha(SHADOW, 0.3); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.setLineDash([0.1, 6]);
  ctx.beginPath(); ctx.moveTo(X + PAD + 2, y + 99 + more); ctx.lineTo(right, y + 99 + more); ctx.stroke();
  ctx.restore();
  dayRows(ctx, y + 101 + more, now);
  if (prompt) paper(ctx, view, view.height - 62, prompt, { least: 240 });
}

// A slip of paper with words on it, in the middle of the screen: rounded, a little see-through,
// with a second sheet peeping out behind. The keys to press are drawn as little keys.
const TONES = { cream: ['#FFFAF0', '#FBD9E2'], mint: ['#EDFBF1', '#BFE8D2'], peach: ['#FFF1E4', '#FFD3BD'] };
const KEYS = /\b(Enter|Space|Esc|[BCDEGMPRSX](?= (?:to|for)\b))\b/;
const GAP = 7;
export function paper(ctx, view, y, words, { tone = 'cream', least = 0, h = 40, size = 14, cx = view.width / 2 } = {}) {
  const parts = words.split(KEYS).map((s, i) => ({ s: s.replace(/^:/, ''), key: i % 2 === 1 }));
  const across = (px) => { font(ctx, px); return parts.reduce((n, p) => n + ctx.measureText(p.s).width + (p.key ? GAP * 2 : 0), 0); };
  // The words always fit on the screen, smaller if they must be.
  const most = view.width - 90;
  let px = size;
  while (across(px) > most && px > 9) px -= 0.5;
  const long = across(px);
  const w = Math.max(least, Math.ceil((long + 44) / 10) * 10), x = cx - w / 2, [front, back] = TONES[tone];
  ctx.save();
  const seen = ctx.globalAlpha;
  ctx.globalAlpha = seen * 0.9;
  sprite(ctx, `paper-${tone}-${w}-${h}`, x - 14, y - 12, w + 28, h + 30, (c) => {
    c.translate(14, 12);
    c.save();
    c.shadowColor = alpha(SHADOW, 0.4); c.shadowBlur = 16; c.shadowOffsetY = 5;
    c.translate(w / 2, h / 2); c.rotate(5 / w);
    rr(c, -w / 2 + 1, -h / 2 + 2, w - 2, h, 15, back);
    c.restore();
    rr(c, 0, 0, w, h, 15, fade(c, 0, 0, 0, h, front, mix(front, back, 0.22)));
    rr(c, 4, 3, w - 8, h - 6, 12); c.strokeStyle = alpha(mix(back, SHADOW, 0.25), 0.4); c.lineWidth = 1; c.setLineDash([5, 4]); c.stroke();
    c.translate(-14, -12); grain(c, w + 28, h + 20, 37, 0.035);
  });
  ctx.globalAlpha = seen;
  let tx = cx - long / 2;
  const ty = y + h / 2 + px * 0.35;
  for (const { s, key } of parts) {
    font(ctx, px);
    const sw = ctx.measureText(s).width;
    if (key) {
      const top = y + h / 2 - px * 0.75;
      rr(ctx, tx + 1, top + 2, sw + GAP * 2 - 2, px * 1.5, 6, alpha(SHADOW, 0.45));
      rr(ctx, tx + 1, top, sw + GAP * 2 - 2, px * 1.5, 6, '#FFFFFF');
      write(ctx, s, tx + GAP, ty, px, '#7A5AA8');
      tx += sw + GAP * 2;
    } else { write(ctx, s, tx, ty, px, INK); tx += sw; }
  }
  ctx.restore();
}
