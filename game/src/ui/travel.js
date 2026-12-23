// The bus (D119) and the train (D124): pulling in, and the ride. Drawing only; the rules are
// in engine/travel.js.

import { STREET } from '../art/street.js';
import { plane } from '../art/airfield.js';
import { drawLayer } from '../art/scenery.js';
import { rr, fade } from '../art/paint.js';
import { boat } from '../art/franceland.js';
import { lookFromSeed } from '../art/looks.js';
import { laneOf } from '../engine/travel.js';
import { drawCharacter, handPoints } from '../art/character.js';
import { drawShoppingBag, drawGroundShadow } from '../art/effects.js';
import { shoppingBags } from '../engine/street.js';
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

// A two-carriage train side on, blue with a yellow nose, its front to the left.
function train(ctx, x, bottom, t, moving) {
  const car = 230, h = 112, gapW = 8, left = x - car - gapW / 2;
  for (let c = 0; c < 2; c++) {
    const cx = left + c * (car + gapW), top = bottom - h;
    ctx.fillStyle = '#2C5A8C';
    roundRect(ctx, cx, top, car, h - 16, c === 0 ? 22 : 8); ctx.fill();
    if (c === 0) { ctx.fillStyle = '#F2D04A'; roundRect(ctx, cx, top + 20, 26, h - 40, 10); ctx.fill(); }
    ctx.fillStyle = '#F4E9D8';
    ctx.fillRect(cx, top + 70, car, 6);
    for (let i = 0; i < 5; i++) {
      const wx = cx + 36 + i * 38;
      ctx.fillStyle = '#BFD8EA';
      roundRect(ctx, wx, top + 18, 28, 34, 5); ctx.fill();
      if ((i + c * 2) % 3 === 1) {
        ctx.fillStyle = ['#8A5A3B', '#E7B793', '#5A3A28'][(i + c) % 3];
        ctx.beginPath(); ctx.arc(wx + 14, top + 40, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (const wx of [cx + 40, cx + car - 40]) {
      ctx.fillStyle = '#2B2B2E';
      ctx.beginPath(); ctx.arc(wx, bottom - 12, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9A9AA2';
      ctx.save(); ctx.translate(wx, bottom - 12); if (moving) ctx.rotate(-t * 10);
      ctx.fillRect(-6, -1.5, 12, 3); ctx.restore();
    }
  }
  ctx.fillStyle = '#F7E7A0';
  ctx.beginPath(); ctx.arc(left + 6, bottom - 36, 5, 0, Math.PI * 2); ctx.fill();
}

const rails = (ctx, width, y) => {
  ctx.fillStyle = '#7A6A5A';
  for (let i = 0; i < width; i += 22) ctx.fillRect(i, y + 2, 12, 6);
  ctx.fillStyle = '#5A5A62';
  ctx.fillRect(0, y, width, 3);
};

// Pulling in to the platform from the right, slowing as it comes.
export function drawTrainComing(ctx, { view, stopX, come, t, ground = STREET.groundY }) {
  const ease = 1 - (1 - come) ** 3;
  const x = stopX + 120 + (1 - ease) * (view.width + 500) - view.camera;
  rails(ctx, view.width, ground + 44);
  train(ctx, x, ground + 44, t, come < 1);
  panel(ctx, view.width / 2 - 150, 24, 300, 44);
  text(ctx, come < 0.98 ? 'Here comes the train...' : 'All aboard!', view.width / 2, 52,
    { size: 16, weight: 700, align: 'center' });
}

// Out of town to the seaside, or back: houses, then fields, then the sea comes into view.
export function drawTrainRide(ctx, { view, t, ride, to }) {
  const toSea = to === 'the seaside';
  const seaness = toSea ? ride : 1 - ride;
  ctx.fillStyle = '#A8CCE4';
  ctx.fillRect(0, 0, view.width, view.height);
  // The sea, rising into view as you get closer.
  const seaTop = 360 - seaness * 80;
  ctx.fillStyle = '#4A8FC0';
  ctx.fillRect(0, seaTop, view.width, 440 - seaTop);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 12; i++) {
    const wx = ((i * 97 - t * 30) % view.width + view.width) % view.width;
    ctx.fillRect(wx, seaTop + 12 + (i % 4) * 16, 24, 2);
  }
  // Fields and hedges in the middle of the ride, houses near town.
  const span = view.width + 240;
  for (let i = 0; i < 10; i++) {
    const bx = ((i * 150 - t * 380) % span + span) % span - 120;
    if (seaness < 0.35) {
      const h = 110 + (i % 4) * 24;
      ctx.fillStyle = ['#C4785E', '#B49A6A', '#7E93A4', '#A4707E'][i % 4];
      ctx.fillRect(bx, 440 - h, 110, h);
      ctx.fillStyle = '#FFE6A8';
      ctx.fillRect(bx + 18, 440 - h + 20, 22, 22);
      ctx.fillRect(bx + 66, 440 - h + 20, 22, 22);
    } else if (seaness < 0.7) {
      ctx.fillStyle = '#8DBF6A';
      ctx.fillRect(bx, 400, 150, 40);
      ctx.fillStyle = '#4F7A3A';
      ctx.beginPath(); ctx.arc(bx + 40, 396, 22, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#E8D3A8';
      ctx.fillRect(bx, 420, 150, 20);
    }
  }
  ctx.fillStyle = '#6F6A64';
  ctx.fillRect(0, 440, view.width, view.height - 440);
  rails(ctx, view.width, 470);
  train(ctx, view.width / 2 + 120, 470, t, true);
  panel(ctx, view.width / 2 - 180, 80, 360, 60);
  text(ctx, `\u{1F686}  Off to ${to}!`, view.width / 2, 118, { size: 18, weight: 700, align: 'center' });
  text(ctx, 'Enter to get off sooner', view.width / 2, view.height - 20, { size: 12, colour: '#FFFFFF', align: 'center' });
}

// The walk home (D125): you, walking along while the world goes by. From the seaside the coast
// comes first, then fields, then town; from the High Street it is town all the way.
export function drawWalkHome(ctx, { view, t, walk, from, look, player, stock, now }) {
  const progress = Math.min(1, t / walk.seconds);
  const stage = from === 'sea' ? (progress < 0.35 ? 'coast' : progress < 0.7 ? 'fields' : 'town') : 'town';
  const ground = 452;
  ctx.fillStyle = '#A8CCE4';
  ctx.fillRect(0, 0, view.width, ground);
  const scroll = t * 120;
  const span = view.width + 300;
  if (stage === 'coast') {
    ctx.fillStyle = '#3F86B8';
    ctx.fillRect(0, 280, view.width, 110);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 14; i++) ctx.fillRect(((i * 90 - scroll * 0.4) % view.width + view.width) % view.width, 296 + (i % 4) * 22, 24, 2);
    ctx.fillStyle = '#EAD7AE';
    ctx.fillRect(0, 390, view.width, ground - 390);
  } else if (stage === 'fields') {
    ctx.fillStyle = '#B9D3A8';
    ctx.fillRect(0, 330, view.width, ground - 330);
    for (let i = 0; i < 8; i++) {
      const x = ((i * 170 - scroll * 0.7) % span + span) % span - 150;
      ctx.fillStyle = '#4F7A3A';
      ctx.beginPath(); ctx.arc(x, 320, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6E5236';
      ctx.fillRect(x - 5, 340, 10, 50);
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = ((i * 160 - scroll * 0.8) % span + span) % span - 150;
      const h = 150 + (i % 4) * 30;
      ctx.fillStyle = ['#C4785E', '#B49A6A', '#7E93A4', '#A4707E'][i % 4];
      ctx.fillRect(x, ground - h, 130, h);
      ctx.fillStyle = '#FFE6A8';
      ctx.fillRect(x + 22, ground - h + 24, 26, 26);
      ctx.fillRect(x + 80, ground - h + 24, 26, 26);
    }
  }
  // The path under your feet, its stones going by.
  ctx.fillStyle = stage === 'town' ? '#D9D2C4' : '#C9B48A';
  ctx.fillRect(0, ground, view.width, view.height - ground);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = -(scroll % 60); x < view.width; x += 60) ctx.fillRect(x, ground + 20, 30, 4);
  drawWalker(ctx, look, player, stock, view.width * 0.42, ground);

  const w = 420, x = view.width / 2 - w / 2 + 40, y = 22;
  panel(ctx, x, y, w, 86);
  text(ctx, progress > 0.85 ? '\u{1F6B6}  Nearly home!' : '\u{1F6B6}  Walking home... it takes ages!', x + w / 2, y + 26,
    { size: 15, weight: 700, align: 'center' });
  text(ctx, `It's ${now}.`, x + w / 2, y + 48, { size: 13, align: 'center' });
  ctx.fillStyle = '#E8E2D4';
  ctx.fillRect(x + 30, y + 62, w - 60, 10);
  ctx.fillStyle = '#2F6B2F';
  ctx.fillRect(x + 30, y + 62, (w - 60) * progress, 10);
}

// The plane rolling up to the gate from the right, slowing as it comes.
export function drawPlaneComing(ctx, { view, stopX, come, time }) {
  const ease = 1 - (1 - come) ** 3;
  const x = stopX + 140 + (1 - ease) * (view.width + 400) - view.camera;
  drawLayer(ctx, view, time, (pen) => plane(pen, x, STREET.groundY + 34, 0.8, 0, { wheels: true }));
  panel(ctx, view.width / 2 - 170, 24, 340, 44);
  text(ctx, come < 0.98 ? 'Here comes your plane...' : 'Boarding now!', view.width / 2, 52,
    { size: 16, weight: 700, align: 'center' });
}

// The flight (D126): take-off over the town, up above the clouds and the sea, then down to land.
// The plane's nose points left, so everything below and around it slides right, and on take-off
// its nose tips up (a positive tilt).
export function drawFlight(ctx, { view, t, ride, to }) {
  const up = Math.min(1, ride / 0.2), down = Math.max(0, (ride - 0.8) / 0.2);
  const height = up - down;
  const sky = ctx.createLinearGradient(0, 0, 0, view.height);
  sky.addColorStop(0, height > 0.5 ? '#4E8FD0' : '#8FC1E6');
  sky.addColorStop(1, '#DDEEF6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, view.height);
  // Below: the ground near take-off and landing, the sea far down in the middle.
  const groundY = view.height - 170 + height * 60;
  ctx.fillStyle = ride > 0.2 && ride < 0.8 ? '#3F86B8' : '#8DBF6A';
  ctx.fillRect(0, groundY, view.width, view.height - groundY);
  if (ride > 0.2 && ride < 0.8) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 12; i++) ctx.fillRect(((i * 97 + t * 40) % view.width + view.width) % view.width, groundY + 10 + (i % 3) * 8, 14, 2);
  }
  // Clouds going by, faster the closer they are.
  for (let i = 0; i < 9; i++) {
    const speed = 120 + (i % 3) * 90;
    const x = ((i * 190 + t * speed) % (view.width + 260) + view.width + 260) % (view.width + 260) - 130;
    const y = 120 + (i % 4) * 70 + height * 40;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [dx, dy, r] of [[0, 0, 30], [30, -10, 36], [62, 0, 28]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  const tilt = ride < 0.2 ? 0.12 : ride > 0.8 ? -0.08 : 0;
  plane(ctx, view.width / 2 + 40, view.height / 2 + 40, 0.9, tilt);
  panel(ctx, view.width / 2 - 180, 40, 360, 60);
  const words = ride < 0.2 ? 'Taking off!' : ride > 0.8 ? 'Coming in to land...' : `Flying to ${to}!`;
  text(ctx, `\u2708\uFE0F  ${words}`, view.width / 2, 78, { size: 18, weight: 700, align: 'center' });
  text(ctx, 'Enter to land sooner', view.width / 2, view.height - 20, { size: 12, colour: '#FFFFFF', align: 'center' });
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

// Someone rowing a boat: rowing harder when they paddle, rocking on the water, with a wake
// behind. `scale` makes a boat further off smaller.
function rower(ctx, look, bx, by, t, push, scale = 1) {
  const rock = Math.sin(t * 1.6) * 0.07;
  const stroke = Math.sin(t * (2 + push * 6)) * (0.35 + push * 0.4);
  ctx.save();
  ctx.translate(bx, by); ctx.scale(scale, scale);
  ctx.save();
  ctx.rotate(rock);
  ctx.save();
  ctx.beginPath(); ctx.rect(-90, -200, 180, 174); ctx.clip();
  drawCharacter(ctx, look, { x: 0, y: 30, height: 170, facing: 1, pose: { breath: t }, hold: [10, -80 + Math.sin(stroke) * 3] });
  ctx.restore();
  ctx.strokeStyle = '#8A6040'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 10, -50);
    ctx.lineTo(side * 10 + Math.cos(stroke) * 110 * side, 6 + Math.sin(stroke) * 20); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.restore();
  boat(ctx, 0, 0, rock);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let k = 0; k < 3 + Math.round(push * 4); k++) { ctx.beginPath(); ctx.arc(-80 - k * 16, 4 + (k % 2) * 6, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// The boat home (D129): out on the sea from France's sunset into an English morning. France
// slips away on the left, the white cliffs come in on the right. You sit in the boat, rowing
// harder when you paddle, and it rocks on the waves.
export function drawBoatRide(ctx, { view, t, look, progress, push }) {
  const w = view.width, h = view.height, sea = h * 0.55;
  const dusk = ctx.createLinearGradient(0, 0, 0, sea);
  dusk.addColorStop(0, '#3B2A5C'); dusk.addColorStop(1, '#F2884A');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, w, sea);
  const day = ctx.createLinearGradient(0, 0, 0, sea);
  day.addColorStop(0, '#6FA8DC'); day.addColorStop(1, '#D8ECF6');
  ctx.globalAlpha = Math.min(1, progress * 1.3);
  ctx.fillStyle = day;
  ctx.fillRect(0, 0, w, sea);
  ctx.globalAlpha = 1;
  // France behind you, England ahead.
  const behind = -progress * w * 1.2;
  ctx.fillStyle = '#7A6A4A';
  ctx.beginPath(); ctx.moveTo(behind - 40, sea); ctx.quadraticCurveTo(behind + 120, sea - 50, behind + 260, sea); ctx.fill();
  const ahead = w + 40 - Math.max(0, progress - 0.5) * 2 * 340;
  ctx.fillStyle = '#F4F4EE';
  ctx.beginPath(); ctx.moveTo(ahead, sea); ctx.lineTo(ahead + 20, sea - 70); ctx.lineTo(w + 400, sea - 80); ctx.lineTo(w + 400, sea); ctx.fill();
  ctx.fillStyle = '#5F8A3A';
  ctx.fillRect(ahead + 16, sea - 84, w + 400, 14);
  const water = ctx.createLinearGradient(0, sea, 0, h);
  water.addColorStop(0, '#3F78A8'); water.addColorStop(1, '#2A5A88');
  ctx.fillStyle = water;
  ctx.fillRect(0, sea, w, h - sea);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    const y = sea + 18 + row * 30, step = 70 + row * 16;
    for (let x = -((t * (30 + row * 18)) % step); x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 5, x + 20, y); ctx.stroke();
    }
  }
  rower(ctx, look, w / 2, sea + 120 + Math.sin(t * 1.8) * 5, t, push);
  const px = w / 2 - 200, py = 22;
  panel(ctx, px, py, 400, 86);
  text(ctx, '⛵  Paddling home to England!', w / 2, py + 28, { size: 17, weight: 700, align: 'center' });
  text(ctx, '← → in turn to paddle faster', w / 2, py + 50, { size: 12, colour: '#6B6257', align: 'center' });
  ctx.fillStyle = '#E6DED0';
  ctx.fillRect(px + 30, py + 62, 340, 10);
  ctx.fillStyle = '#2C7AB8';
  ctx.fillRect(px + 30, py + 62, 340 * progress, 10);
}

// The river boat (D132), seen from the bank: the river runs left to right with green banks and
// trees, the far side up the screen. You row along it, ↑ ↓ moving you nearer or further across.
// The bridge is at the High Street end; at the other end the banks turn to sand and the river
// opens into the sea. Ducks, rocks and logs come towards you; in a race, the other boat rows too.
const RIVER_LONG = 4000, RIVER_TOP = 210, RIVER_BOTTOM = 470, YOU_AT = 300;
const laneY = (lane) => RIVER_TOP + 20 + lane * (RIVER_BOTTOM - RIVER_TOP - 40);
const RIVAL = lookFromSeed(11);
export function drawRiverRide(ctx, { view, t, look, ride }) {
  const w = view.width, h = view.height, cam = ride.progress * RIVER_LONG - YOU_AT;
  const sx = (at) => at * RIVER_LONG - cam;
  // The sea is at progress 1 going down the river, and at 0 coming back up it.
  const seaX = sx(ride.to === 'sea' ? 1 : 0), seaRight = ride.to === 'sea';
  const bySea = (x) => (seaRight ? x > seaX : x < seaX);
  const sky = ctx.createLinearGradient(0, 0, 0, RIVER_TOP);
  sky.addColorStop(0, '#8FC1E6'); sky.addColorStop(1, '#DDEEF6');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, RIVER_TOP);
  // The banks: grass, turning to sand by the sea.
  for (let x = 0; x < w; x += 20) {
    ctx.fillStyle = bySea(x) ? '#EAD7AE' : '#8DB872';
    ctx.fillRect(x, RIVER_TOP - 50, 20, 50); ctx.fillRect(x, RIVER_BOTTOM, 20, h - RIVER_BOTTOM);
  }
  // Trees on the far bank, and reeds on the near one, going by.
  for (let wx = Math.floor(cam / 160) * 160; wx < cam + w + 160; wx += 160) {
    const x = wx - cam;
    if (bySea(x)) continue;
    const s = 0.8 + ((wx / 160) % 3) * 0.15;
    ctx.fillStyle = '#6B4E32'; ctx.fillRect(x - 4, RIVER_TOP - 40 - 22 * s, 8, 22 * s);
    ctx.fillStyle = '#4F8A44'; ctx.beginPath(); ctx.arc(x, RIVER_TOP - 40 - 34 * s, 22 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5E8A3E'; ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.moveTo(x + 40 + r * 7, RIVER_BOTTOM + 6); ctx.lineTo(x + 36 + r * 9, RIVER_BOTTOM - 14 - (r % 2) * 8); ctx.stroke(); }
  }
  // The water, opening into the sea at one end.
  ctx.fillStyle = '#5E8FB8';
  ctx.fillRect(0, RIVER_TOP, w, RIVER_BOTTOM - RIVER_TOP);
  ctx.fillStyle = '#3F86B8';
  if (seaRight) ctx.fillRect(Math.max(0, seaX), RIVER_TOP - 50, w, RIVER_BOTTOM - RIVER_TOP + 50);
  else ctx.fillRect(0, RIVER_TOP - 50, Math.max(0, Math.min(w, seaX)), RIVER_BOTTOM - RIVER_TOP + 50);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    const y = RIVER_TOP + 22 + row * 42, step = 90 + row * 14;
    for (let x = -((cam * (0.6 + row * 0.08) + t * 20) % step); x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 5, x + 20, y); ctx.stroke();
    }
  }
  // The stone bridge across the river at the High Street end.
  const bridgeX = sx(ride.to === 'sea' ? 0 : 1) + (ride.to === 'sea' ? -60 : 60);
  if (bridgeX > -120 && bridgeX < w + 120) {
    ctx.fillStyle = '#C9B48E'; ctx.fillRect(bridgeX - 70, RIVER_TOP - 60, 140, h - RIVER_TOP + 60);
    ctx.fillStyle = '#B39C76';
    for (let y = RIVER_TOP - 50; y < h; y += 26) ctx.fillRect(bridgeX - 70, y, 140, 3);
    for (let y = RIVER_TOP - 50, k = 0; y < h; y += 26, k++) ctx.fillRect(bridgeX - 40 + (k % 2) * 40, y, 3, 26);
    // The arch you row under, dark in its own shadow.
    ctx.fillStyle = '#2F4F6E';
    roundRect(ctx, bridgeX - 46, RIVER_TOP + 8, 92, RIVER_BOTTOM - RIVER_TOP - 16, 46); ctx.fill();
    ctx.strokeStyle = '#8F7A58'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bridgeX - 74, RIVER_TOP - 66, 148, 8);
  }
  // Everything on the water, further across first so nearer things are drawn over it.
  const things = ride.obstacles.map((o) => ({ y: laneY(laneOf(o, ride.t)), draw: (y) => inTheRiver(ctx, o, sx(o.at), y, t) }));
  if (ride.rival !== null) things.push({ y: laneY(0.04), draw: (y) => rower(ctx, RIVAL, sx(ride.rival), y, t + 1, 0.8, 0.5) });
  const shake = ride.bump > 0 ? Math.sin(t * 60) * 4 * ride.bump : 0;
  things.push({ y: laneY(ride.lane), draw: (y) => rower(ctx, look, YOU_AT + shake, y, t, ride.push, 0.5 + ride.lane * 0.2) });
  things.sort((a, b) => a.y - b.y).forEach((it) => it.draw(it.y));
  if (ride.bump > 0) text(ctx, ride.bumped === 'duck' ? 'Quack! 🦆' : 'Bump!', YOU_AT, laneY(ride.lane) - 120, { size: 20, weight: 800, align: 'center', colour: '#B5392F' });
  // Where you are, and in a race where they are.
  const px = w / 2 - 210, py = 16;
  panel(ctx, px, py, 420, 86);
  const title = ride.to === 'sea' ? '⛵  Down the river to the seaside!' : '⛵  Up the river to the High Street!';
  text(ctx, ride.rival === null ? title : `🏁  ${title.slice(3)}`, w / 2, py + 28, { size: 17, weight: 700, align: 'center' });
  text(ctx, '← → in turn to paddle  ·  ↑ ↓ to steer', w / 2, py + 50, { size: 12, colour: '#6B6257', align: 'center' });
  ctx.fillStyle = '#E6DED0'; ctx.fillRect(px + 30, py + 62, 360, 10);
  ctx.fillStyle = '#2C7AB8'; ctx.fillRect(px + 30, py + 62, 360 * ride.progress, 10);
  if (ride.rival !== null) {
    ctx.fillStyle = '#C8322B';
    ctx.beginPath(); ctx.arc(px + 30 + 360 * ride.rival, py + 67, 6, 0, Math.PI * 2); ctx.fill();
  }
}

// A duck bobbing, a grey rock, or a floating log, at (x, y) on the water. A duck you bumped
// flaps off up and away.
function inTheRiver(ctx, o, x, y, t) {
  if (x < -80 || x > 1400) return;
  if (o.kind === 'rock') {
    ctx.fillStyle = '#8A8D92';
    ctx.beginPath(); ctx.ellipse(x, y, 34, 20, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x - 38, y - 2, 76, 4);
  } else if (o.kind === 'log') {
    ctx.fillStyle = '#7A5230'; roundRect(ctx, x - 50, y - 12, 100, 18, 9); ctx.fill();
    ctx.fillStyle = '#A07A52'; ctx.beginPath(); ctx.ellipse(x + 46, y - 3, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    const dy = o.hit ? -120 : Math.sin(t * 3 + o.at * 50) * 2;
    ctx.globalAlpha = o.hit ? 0.5 : 1;
    ctx.fillStyle = '#F2D04A'; ctx.beginPath(); ctx.ellipse(x, y - 8 + dy, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 16, y - 22 + dy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8892A'; ctx.beginPath(); ctx.moveTo(x - 24, y - 23 + dy); ctx.lineTo(x - 33, y - 20 + dy); ctx.lineTo(x - 24, y - 18 + dy); ctx.fill();
    ctx.fillStyle = '#2B2620'; ctx.beginPath(); ctx.arc(x - 18, y - 24 + dy, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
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
