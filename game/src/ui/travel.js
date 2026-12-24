// Being out and about: you with your shopping, waiting at a stop, swimming, a night in a hotel, and
// the lists you choose from. Drawing only; the rides themselves are in rides.js and boats.js.

import { ROUNDED, dot, fade, rr, scatter } from '../art/paint.js';
import { halo } from '../art/scenery.js';
import { drawCharacter, handPoints } from '../art/character.js';
import { drawShoppingBag, drawGroundShadow } from '../art/effects.js';
import { shoppingBags } from '../engine/street.js';
import { panel } from './hud.js';
import { roundRect, text } from './office.js';

// You, walking about outside with your shopping in bags (D123): the far hand's bag behind
// you, the near one in front.
export function drawWalker(ctx, look, player, stock, x, ground) {
  const body = {
    x, y: ground + 14, height: 196, facing: player.facing,
    pose: { phase: player.phase, walk: player.walk, breath: player.breath, dance: player.dance ?? 0 },
  };
  const hand = handPoints(look, body);
  const [near, far] = shoppingBags(stock.length);
  body.busy = !!near;
  drawGroundShadow(ctx, x, ground + 14, 27, 0.26);
  if (far) drawShoppingBag(ctx, stock.slice(0, far.items), hand.back.x, hand.back.y, far.full);
  drawCharacter(ctx, look, body);
  if (near) drawShoppingBag(ctx, stock.slice(-near.items), hand.front.x, hand.front.y, near.full);
}

// Sat on the bench at the stop or on the platform: lowered to the seat, with the bench in
// front hiding the legs.
export function drawSeated(ctx, look, x, ground, breath) {
  const seat = ground - 30;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 90, 0, 180, seat); ctx.clip();
  drawCharacter(ctx, look, { x, y: ground + 54, height: 196, facing: 1, pose: { breath } });
  ctx.restore();
  for (const dx of [-40, 34]) rr(ctx, x + dx, seat + 7, 6, 23, 3, '#8478A4');
  rr(ctx, x - 48, seat, 96, 10, 5, fade(ctx, 0, seat, 0, seat + 10, '#F6D6B0', '#CE9C80'));
}

// Sat waiting: the time now, the next bus or train, and how to give up waiting.
export function drawWaiting(ctx, { view, now, next, to, kind = 'bus', icon = '\u{1F68C}' }) {
  const w = 440, x = view.width / 2 - w / 2 + 40, y = 22;
  panel(ctx, x, y, w, 78);
  text(ctx, `${icon}  Waiting for the ${kind} to ${to}`, x + w / 2, y + 26, { size: 15, weight: 700, align: 'center' });
  text(ctx, `It's ${now}.  Next ${kind}: ${next}`, x + w / 2, y + 50, { size: 13, align: 'center' });
  text(ctx, 'Esc to stand up', x + w / 2, y + 68, { size: 11, colour: '#6B6257', align: 'center' });
}

// Swimming (D128): out in the sea, only your head and shoulders above the waves, bobbing.
export function drawSwimmer(ctx, look, x, ground, t) {
  // A little way out from the shore, so you are in the sea and not on the sand.
  const water = ground - 96, bob = Math.sin(t * 3) * 3;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 90, 0, 180, water); ctx.clip();
  drawCharacter(ctx, look, { x, y: ground + 42 + bob, height: 196, facing: 1, pose: { phase: t * 5, walk: 0.5, breath: t } });
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  for (const r of [28, 44]) {
    ctx.beginPath(); ctx.ellipse(x, water, r + Math.sin(t * 4) * 3, 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x - 30 + k * 20, water - 8 - Math.abs(Math.sin(t * 5 + k)) * 10, 3, 0, Math.PI * 2); ctx.fill(); }
}

// A night in a hotel, in seconds: the lights go out, a night of stars and snoring, then the
// sun comes up.
export const HOTEL_NIGHT = { dark: 1, night: 4, morning: 5.5 };
export function drawHotelNight(ctx, view, t, name) {
  const { dark, night, morning } = HOTEL_NIGHT, w = view.width, h = view.height;
  const much = t < dark ? t / dark : t < night ? 1 : Math.max(0, 1 - (t - night) / (morning - night));
  ctx.save();
  ctx.globalAlpha = much * 0.97; ctx.fillStyle = fade(ctx, 0, 0, 0, h, '#474A94', '#6A66B4', '#9A86C4'); ctx.fillRect(0, 0, w, h);
  if (t > night) { ctx.globalAlpha = 0.35 * (1 - much); ctx.fillStyle = '#FFC896'; ctx.fillRect(0, 0, w, h); }
  if (much < 0.5) { ctx.restore(); return; }
  ctx.globalAlpha = (much - 0.5) * 2;
  const next = scatter(31);
  for (let k = 0; k < 46; k++) dot(ctx, next() * w, next() * h * 0.62, (0.9 + next() * 1.6) * (0.75 + 0.25 * Math.sin(t * 2 + k)), '#FFF6D8');
  halo(ctx, w * 0.75, 112, 130, '#FFF0C0', 0.6); dot(ctx, w * 0.75, 112, 40, '#FFF4CC'); for (const [dx, dy, r] of [[-14, -8, 7], [10, 10, 9], [14, -16, 5]]) dot(ctx, w * 0.75 + dx, 112 + dy, r, '#F6E4B0');
  for (const [x, y, size] of [[180, 470, 1.5], [430, 500, 1.9], [700, 478, 1.6], [930, 500, 1.7]]) for (const [dx, dy, r] of [[-70, 12, 46], [0, 0, 60], [66, 14, 44]]) dot(ctx, x + dx * size + Math.sin(t * 0.4 + x) * 6, y + dy * size, r * size, 'rgba(202,190,236,0.42)', r * size * 0.62);
  const words = (what, x, y, size, colour) => { ctx.font = `700 ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.fillText(what, x, y); ctx.textAlign = 'left'; };
  words(`Sleeping at ${name}...`, w / 2, h / 2 - 6, 24, '#FFF6DC');
  for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3) % 1; words('z', w / 2 - 18 + i * 20 + Math.sin(p * 6) * 5, h / 2 + 62 - p * 34, 18 + i * 6, `rgba(230,236,255,${Math.sin(p * Math.PI)})`); }
  words('Enter to wake up', w / 2, h - 30, 13, '#4F4A86');
  ctx.restore();
}

// How many nights to stay (D131): a big ◀ n nights ▶ chooser, so it is plain that ← → change it.
// An arrow fades out at the end it cannot go past.
export function drawNights(ctx, cx, y, nights, max, w = 220) {
  ctx.fillStyle = '#FFF1C8';
  roundRect(ctx, cx - w / 2, y, w, 40, 20); ctx.fill();
  ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke();
  const arrow = (dx, on, glyph) => text(ctx, glyph, cx + dx, y + 27, { size: 18, weight: 800, align: 'center', colour: on ? '#8A5A10' : '#D8C8A0' });
  arrow(-w / 2 + 22, nights > 1, '◀');
  arrow(w / 2 - 22, nights < max, '▶');
  text(ctx, `🌙 ${nights} night${nights === 1 ? '' : 's'}`, cx, y + 26, { size: 16, weight: 800, align: 'center' });
}

// A list to choose from over the scene (D130, D131): the rooms at the front desk, or what is in
// your kitchen. Each row has an icon, a name, a note and something on the right (a price).
// With `nights` ({nights, max}) it also shows the nights chooser under the title.
export function drawListMenu(ctx, view, { title, subtitle, warn = false, note = null, nights = null, rows, index, keys }) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.35)';
  ctx.fillRect(0, 0, view.width, view.height);
  const shown = rows.slice(0, 6), top = (note ? 92 : 72) + (nights ? 52 : 0);
  const w = 480, h = top + shown.length * 62 + 34, x = (view.width - w) / 2, y = 50;
  panel(ctx, x, y, w, h, 0.97);
  text(ctx, title, x + w / 2, y + 32, { size: 18, weight: 700, align: 'center' });
  text(ctx, subtitle, x + w / 2, y + 54, { size: 12, weight: 600, colour: warn ? '#B5392F' : '#1F7A5A', align: 'center' });
  if (note) text(ctx, note, x + w / 2, y + 74, { size: 11, colour: '#6B6257', align: 'center' });
  if (nights) drawNights(ctx, x + w / 2, y + top - 52, nights.nights, nights.max);
  shown.forEach((r, i) => {
    const ry = y + top + i * 62, on = i === index;
    ctx.fillStyle = on ? '#FFF1C8' : '#FFFFFF';
    roundRect(ctx, x + 20, ry, w - 40, 52, 10); ctx.fill();
    if (on) { ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `${r.icon ?? ''} ${r.name}`, x + 36, ry + 22, { size: 15, weight: 700 });
    text(ctx, r.note ?? '', x + 36, ry + 41, { size: 11, colour: '#6B6257' });
    if (r.right) text(ctx, r.right, x + w - 36, ry + 32, { size: 18, weight: 800, align: 'right' });
  });
  text(ctx, keys, x + w / 2, y + h - 12, { size: 11, colour: '#6B6257', align: 'center' });
}

// Checking out (D131): your Loyds card comes out of your purse and taps the little card
// machine on the desk. `f` runs 0 to 1; the machine beeps and shows a tick part way.
export function drawCardTap(ctx, view, { f, amount, name }) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.45)';
  ctx.fillRect(0, 0, view.width, view.height);
  const cx = view.width / 2, cy = view.height / 2;
  panel(ctx, cx - 230, cy - 150, 460, 300, 0.98);
  text(ctx, `Checking out of ${name}`, cx, cy - 116, { size: 17, weight: 700, align: 'center' });
  // The machine.
  const paid = f >= 0.6;
  rr(ctx, cx + 40, cy - 76, 120, 184, 24, 'rgba(110,95,158,0.24)'); rr(ctx, cx + 40, cy - 80, 120, 184, 24, fade(ctx, 0, cy - 80, 0, cy + 104, '#8C82B4', '#6A6096'));
  rr(ctx, cx + 52, cy - 68, 96, 56, 14, paid ? '#B4EBC4' : '#DDEBF6');
  text(ctx, paid ? '✔ PAID' : amount, cx + 100, cy - 34, { size: 16, weight: 800, align: 'center', colour: '#4A3F5C' });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) rr(ctx, cx + 54 + c * 32, cy + 2 + r * 28, 27, 21, 8, ['#F6EFFA', '#FFE3A6', '#F9C6D4'][(r + c) % 3]);
  // The purse, open, and the card sliding out of it and onto the machine.
  rr(ctx, cx - 204, cy + 16, 138, 90, 28, fade(ctx, 0, cy + 16, 0, cy + 106, '#F59DB0', '#D9748E')); rr(ctx, cx - 204, cy + 14, 138, 17, 8.5, '#F6CF7A'); dot(ctx, cx - 143, cy + 12, 7, '#FFE3A6'); dot(ctx, cx - 127, cy + 12, 7, '#FFE3A6');
  const k = Math.min(1, f / 0.5), ease = k * k * (3 - 2 * k);
  const cardX = cx - 180 + ease * 232, cardY = cy + 30 - Math.sin(k * Math.PI) * 60;
  rr(ctx, cardX, cardY + 4, 96, 60, 13, 'rgba(110,95,158,0.3)'); rr(ctx, cardX, cardY, 96, 60, 13, fade(ctx, cardX, cardY, cardX + 96, cardY + 60, '#6FC0A0', '#3F946E'));
  text(ctx, 'LOYDS', cardX + 12, cardY + 22, { size: 12, weight: 800, colour: '#FFFFFF' });
  rr(ctx, cardX + 12, cardY + 32, 21, 15, 5, '#FFE09A');
  if (paid) text(ctx, 'Beep! 🔊', cx + 100, cy + 130, { size: 16, weight: 800, align: 'center', colour: '#1F7A5A' });
}
