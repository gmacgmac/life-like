// Being out and about: you with your shopping, waiting at a stop, swimming, a night in a hotel, and
// the lists you choose from. Drawing only; the rides themselves are in rides.js and boats.js.

import { rr, fade } from '../art/paint.js';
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
  const { dark, night, morning } = HOTEL_NIGHT;
  const alpha = t < dark ? t / dark : t < night ? 1 : Math.max(0, 1 - (t - night) / (morning - night));
  ctx.fillStyle = `rgba(16, 20, 44, ${alpha * 0.96})`;
  ctx.fillRect(0, 0, view.width, view.height);
  if (t > night) {
    ctx.fillStyle = `rgba(255, 190, 110, ${0.35 * (1 - alpha)})`;
    ctx.fillRect(0, 0, view.width, view.height);
  }
  if (alpha < 0.5) return;
  ctx.globalAlpha = (alpha - 0.5) * 2;
  ctx.fillStyle = '#FFF4C8';
  for (let k = 0; k < 40; k++) ctx.fillRect((k * 173) % view.width, (k * 97) % (view.height * 0.6), 2, 2);
  ctx.beginPath(); ctx.arc(view.width * 0.75, 110, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16, 20, 44, 1)';
  ctx.beginPath(); ctx.arc(view.width * 0.75 + 14, 100, 30, 0, Math.PI * 2); ctx.fill();
  text(ctx, `Sleeping at ${name}...`, view.width / 2, view.height / 2 - 10, { size: 22, weight: 700, align: 'center', colour: '#FFF4C8' });
  const z = 'Z z z'.slice(0, 1 + (Math.floor(t * 3) % 5));
  text(ctx, z, view.width / 2, view.height / 2 + 30, { size: 26, weight: 800, align: 'center', colour: '#BFD4FF' });
  text(ctx, 'Enter to wake up', view.width / 2, view.height - 40, { size: 12, align: 'center', colour: '#8A94B8' });
  ctx.globalAlpha = 1;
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
  ctx.fillStyle = '#2B2B2E'; roundRect(ctx, cx + 40, cy - 80, 120, 180, 14); ctx.fill();
  const paid = f >= 0.6;
  ctx.fillStyle = paid ? '#7FD08A' : '#9FB8C8'; ctx.fillRect(cx + 54, cy - 66, 92, 52);
  text(ctx, paid ? '✔ PAID' : amount, cx + 100, cy - 34, { size: 16, weight: 800, align: 'center', colour: '#1E1E22' });
  ctx.fillStyle = '#44464B';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { roundRect(ctx, cx + 56 + c * 30, cy + 4 + r * 26, 24, 18, 4); ctx.fill(); }
  // The purse, open, and the card sliding out of it and onto the machine.
  ctx.fillStyle = '#C0392B'; roundRect(ctx, cx - 200, cy + 20, 130, 80, 16); ctx.fill();
  ctx.fillStyle = '#8E2A20'; ctx.fillRect(cx - 200, cy + 20, 130, 12);
  const k = Math.min(1, f / 0.5), ease = k * k * (3 - 2 * k);
  const cardX = cx - 180 + ease * 232, cardY = cy + 30 - Math.sin(k * Math.PI) * 60;
  ctx.fillStyle = '#1F6B4A'; roundRect(ctx, cardX, cardY, 96, 60, 8); ctx.fill();
  text(ctx, 'LOYDS', cardX + 10, cardY + 20, { size: 12, weight: 800, colour: '#FFFFFF' });
  ctx.fillStyle = '#E8C46A'; ctx.fillRect(cardX + 10, cardY + 30, 20, 14);
  if (paid) text(ctx, 'Beep! 🔊', cx + 100, cy + 130, { size: 16, weight: 800, align: 'center', colour: '#1F7A5A' });
}
