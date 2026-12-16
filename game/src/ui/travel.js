// The bus (D119): pulling in at the stop, and the ride across town. Drawing only; the rules
// are in engine/travel.js.

import { STREET } from '../art/street.js';
import { panel } from './hud.js';
import { roundRect, text } from './office.js';

const RED = '#C8322B';

// A red single-decker side on, its front to the left, with `x` the middle of it.
function bus(ctx, x, bottom, t, moving) {
  const w = 280, h = 124, left = x - w / 2, top = bottom - h;
  ctx.fillStyle = RED;
  roundRect(ctx, left, top, w, h - 18, 16); ctx.fill();
  ctx.fillStyle = '#F4E9D8';
  ctx.fillRect(left, top + 74, w, 8);
  // Windows, with a few heads of people already on board.
  for (let i = 0; i < 6; i++) {
    const wx = left + 46 + i * 37;
    ctx.fillStyle = '#BFD8EA';
    roundRect(ctx, wx, top + 14, 30, 36, 5); ctx.fill();
    if ((i * 7 + 3) % 3 === 0) {
      ctx.fillStyle = ['#8A5A3B', '#E7B793', '#5A3A28'][i % 3];
      ctx.beginPath(); ctx.arc(wx + 15, top + 38, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The windscreen and the door at the front, and the route sign.
  ctx.fillStyle = '#BFD8EA';
  roundRect(ctx, left + 6, top + 12, 30, 52, 8); ctx.fill();
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(left + 8, top - 2, 60, 12);
  ctx.fillStyle = '#F2B33A';
  ctx.font = '700 9px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('7  HIGH ST', left + 12, top + 7);
  ctx.fillStyle = '#F7E7A0';
  ctx.beginPath(); ctx.arc(left + 8, top + h - 34, 5, 0, Math.PI * 2); ctx.fill();
  for (const wx of [left + 58, left + w - 58]) {
    ctx.fillStyle = '#2B2B2E';
    ctx.beginPath(); ctx.arc(wx, bottom - 18, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9A9AA2';
    ctx.save();
    ctx.translate(wx, bottom - 18);
    if (moving) ctx.rotate(-t * 8);
    ctx.fillRect(-8, -2, 16, 4);
    ctx.restore();
  }
}

// Pulling in to the stop from the right, slowing as it comes.
export function drawBusComing(ctx, { view, stopX, come, t }) {
  const ease = 1 - (1 - come) ** 3;
  const x = stopX + 70 + (1 - ease) * (view.width + 200) - view.camera;
  bus(ctx, x, STREET.kerbY + 40, t, come < 1);
  panel(ctx, view.width / 2 - 150, 24, 300, 44);
  text(ctx, come < 0.98 ? 'Here comes the bus...' : 'Hop on!', view.width / 2, 52,
    { size: 16, weight: 700, align: 'center' });
}

// Across town: houses and trees going by behind the bus.
export function drawBusRide(ctx, { view, t, to }) {
  ctx.fillStyle = '#9FC4DE';
  ctx.fillRect(0, 0, view.width, view.height);
  const span = view.width + 240;
  for (let i = 0; i < 10; i++) {
    const bx = ((i * 150 - t * 260) % span + span) % span - 120;
    const h = 150 + (i % 4) * 30;
    ctx.fillStyle = ['#C4785E', '#B49A6A', '#7E93A4', '#A4707E'][i % 4];
    ctx.fillRect(bx, 430 - h, 120, h);
    ctx.fillStyle = '#FFE6A8';
    ctx.fillRect(bx + 20, 430 - h + 24, 26, 26);
    ctx.fillRect(bx + 72, 430 - h + 24, 26, 26);
  }
  ctx.fillStyle = '#9A99A2';
  ctx.fillRect(0, 430, view.width, view.height - 430);
  ctx.fillStyle = '#E8E6EA';
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 140 - t * 520) % (view.width + 140) + view.width + 140) % (view.width + 140) - 70;
    ctx.fillRect(lx, 480, 70, 6);
  }
  bus(ctx, view.width / 2, 470, t, true);
  panel(ctx, view.width / 2 - 180, 80, 360, 60);
  text(ctx, `\u{1F68C}  Off to ${to}!`, view.width / 2, 118, { size: 18, weight: 700, align: 'center' });
  text(ctx, 'Enter to get off sooner', view.width / 2, view.height - 20, { size: 12, colour: '#FFFFFF', align: 'center' });
}

// The bench at the stop, drawn over someone sitting on it.
export function drawBench(ctx, x, seat) {
  ctx.fillStyle = '#7A5A3A';
  ctx.fillRect(x - 46, seat, 92, 9);
  ctx.fillStyle = '#5E4430';
  ctx.fillRect(x - 40, seat + 9, 6, STREET.groundY - seat - 9);
  ctx.fillRect(x + 34, seat + 9, 6, STREET.groundY - seat - 9);
}

// Sat at the stop: the time now, the next bus, and how to give up waiting.
export function drawWaiting(ctx, { view, now, next, to }) {
  const w = 420, x = view.width / 2 - w / 2 + 40, y = 22;
  panel(ctx, x, y, w, 78);
  text(ctx, `\u{1F68C}  Waiting for the bus to ${to}`, x + w / 2, y + 26, { size: 15, weight: 700, align: 'center' });
  text(ctx, `It's ${now}.  Next bus: ${next}`, x + w / 2, y + 50, { size: 13, align: 'center' });
  text(ctx, 'Esc to stand up', x + w / 2, y + 68, { size: 11, colour: '#6B6257', align: 'center' });
}
