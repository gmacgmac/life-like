// The van round: a street of little numbered houses, the road, and the red post van, with a
// clipboard of today's deliveries. Drawing only; the rules are in engine/van.js.

import { drawCharacter } from '../art/character.js';
import { MAX_MISTAKES, SHIFTS } from '../engine/office.js';
import { houseAt, ROAD_END } from '../engine/van.js';
import { panel } from './hud.js';
import { roundRect, text, bubble } from './office.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
const PAVEMENT = 372;
const ROAD_TOP = 392;
const VAN_Y = 470;          // the van's wheels touch here

export function drawVanRound(ctx, { work, job, look, view, t }) {
  const camX = Math.max(0, Math.min(ROAD_END - view.width, work.vanX - view.width * 0.4));
  const number = work.round.drops[work.served];

  ctx.fillStyle = '#CFE3EE';
  ctx.fillRect(0, 0, view.width, PAVEMENT);
  ctx.fillStyle = '#9DBB7E';
  ctx.fillRect(0, PAVEMENT - 30, view.width, 30);

  ctx.save();
  ctx.translate(-camX, 0);
  const near = houseAt(work.round, work.vanX);
  for (const h of work.round.houses) {
    if (h.x < camX - 120 || h.x > camX + view.width + 120) continue;
    house(ctx, h, h === near);
  }
  road(ctx, camX, view);
  van(ctx, work.vanX, work.facing, work.moving ? t : 0, look, t);
  ctx.restore();
  // Bubbles go on in screen space: drawSpeech keeps itself on screen, which only works there.
  if (work.thanks) bubble(ctx, work.thanks.x - camX, 196, 'Thank you!', { max: 160 });
  if (work.scold?.t > 0) bubble(ctx, work.vanX - camX, 350, work.scold.text, { max: 260, cross: true });

  clipboard(ctx, work, number);
  hud(ctx, work, job, view);
  if (number && !work.bell) {
    panel(ctx, 250, view.height - 44, 460, 34);
    text(ctx, '← → drive  ·  stop at the door  ·  Space: deliver',
      480, view.height - 22, { size: 14, weight: 600, align: 'center' });
  }
}

// A little house with its number on the door. The one the van is stopped at has its number lit.
function house(ctx, h, lit) {
  const w = 150, top = 170, base = PAVEMENT - 30;
  const left = h.x - w / 2;
  ctx.fillStyle = h.wall;
  ctx.fillRect(left, top, w, base - top);
  ctx.fillStyle = '#8E4B3A';
  ctx.beginPath();
  ctx.moveTo(left - 12, top); ctx.lineTo(h.x, top - 70); ctx.lineTo(left + w + 12, top);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7A3E2F';
  ctx.fillRect(left + w - 40, top - 56, 16, 34);
  for (const wx of [left + 16, left + w - 46]) {
    ctx.fillStyle = '#FFF6D8';
    ctx.fillRect(wx, top + 22, 30, 30);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    ctx.strokeRect(wx, top + 22, 30, 30);
  }
  ctx.fillStyle = h.door;
  roundRect(ctx, h.x - 18, base - 74, 36, 74, 4); ctx.fill();
  ctx.fillStyle = '#E8C25A';
  ctx.beginPath(); ctx.arc(h.x + 10, base - 36, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lit ? '#FFE680' : '#FFFDF4';
  roundRect(ctx, h.x - 16, top + 66, 32, 28, 5); ctx.fill();
  ctx.strokeStyle = lit ? '#C99A12' : '#2B2620'; ctx.lineWidth = lit ? 3 : 1.5;
  roundRect(ctx, h.x - 16, top + 66, 32, 28, 5); ctx.stroke();
  text(ctx, String(h.number), h.x, top + 87, { size: 18, weight: 800, align: 'center' });
  ctx.fillStyle = '#B7AE9F';
  ctx.fillRect(h.x - 20, base, 40, 30);
}

function road(ctx, camX, view) {
  ctx.fillStyle = '#C9C2B5';
  ctx.fillRect(camX, PAVEMENT, view.width, ROAD_TOP - PAVEMENT);
  ctx.fillStyle = '#4A4E54';
  ctx.fillRect(camX, ROAD_TOP, view.width, view.height - ROAD_TOP);
  ctx.fillStyle = '#F2F2EE';
  for (let x = Math.floor(camX / 80) * 80; x < camX + view.width; x += 80) ctx.fillRect(x, 500, 44, 6);
}

// The little red post van. The driver sits in the cab window; the wheels turn while driving.
function van(ctx, x, facing, spin, look, t) {
  ctx.save();
  ctx.translate(x, VAN_Y);
  ctx.scale(facing, 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath(); ctx.ellipse(0, 4, 96, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#C8202A';
  roundRect(ctx, -92, -108, 126, 96, 8); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -80); ctx.lineTo(70, -80); ctx.quadraticCurveTo(94, -76, 96, -44);
  ctx.lineTo(96, -12); ctx.lineTo(30, -12); ctx.closePath(); ctx.fill();
  // The driver shows through the cab window, cut off at the chest by the door.
  ctx.fillStyle = '#CFE8F2';
  ctx.fillRect(40, -72, 42, 28);
  ctx.save();
  ctx.beginPath(); ctx.rect(40, -72, 42, 28); ctx.clip();
  drawCharacter(ctx, look, { x: 58, y: 62, height: 150, facing: 1, pose: { breath: t * 2 } });
  ctx.restore();
  ctx.strokeStyle = '#A51A22'; ctx.lineWidth = 3;
  ctx.strokeRect(40, -72, 42, 28);
  ctx.fillStyle = '#A51A22';
  ctx.fillRect(-92, -24, 188, 10);
  ctx.fillStyle = '#E8C25A';
  ctx.fillRect(-80, -78, 92, 26);
  text(ctx, 'POST', -34, -58, { size: 18, weight: 800, colour: '#A51A22', align: 'center' });
  ctx.fillStyle = '#FFF6B0';
  ctx.fillRect(88, -40, 8, 10);
  for (const wx of [-56, 58]) wheel(ctx, wx, -12, spin);
  ctx.restore();
}

function wheel(ctx, x, y, spin) {
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#BFC3C8';
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 2;
  const a = spin * 12;
  ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); ctx.lineTo(x - Math.cos(a) * 8, y - Math.sin(a) * 8); ctx.stroke();
}

// Today's deliveries: done ones ticked, the next one big.
function clipboard(ctx, work, number) {
  const x = 20, y = 16, w = 250, h = 150;
  ctx.fillStyle = '#8C6A43';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#FFFDF4';
  ctx.fillRect(x + 10, y + 14, w - 20, h - 24);
  ctx.fillStyle = '#BFC3C8';
  roundRect(ctx, x + w / 2 - 26, y - 4, 52, 16, 4); ctx.fill();
  text(ctx, work.round.street, x + 22, y + 38, { size: 13, weight: 700, colour: MUTED });
  if (number) {
    text(ctx, 'Next parcel:', x + 22, y + 66, { size: 13 });
    text(ctx, `Number ${number}`, x + 110, y + 68, { size: 22, weight: 800, colour: '#A8232A' });
  } else {
    text(ctx, 'All delivered!', x + 22, y + 68, { size: 18, weight: 800, colour: GOOD });
  }
  work.round.drops.forEach((n, i) => {
    const cx = x + 30 + i * 36, cy = y + 104;
    const done = i < work.served;
    ctx.fillStyle = done ? '#D8EEDD' : i === work.served ? '#FFE680' : '#EFE7D8';
    roundRect(ctx, cx - 14, cy - 14, 28, 28, 5); ctx.fill();
    text(ctx, done ? '✓' : String(n), cx, cy + 6, { size: 14, weight: 800, align: 'center', colour: done ? GOOD : '#2B2620' });
  });
}

function hud(ctx, work, job, view) {
  const shift = SHIFTS.van;
  const x = view.width - 290;
  panel(ctx, x, 14, 274, 100);
  text(ctx, `Post van  ·  Delivery ${Math.min(work.served + 1, shift.size)} of ${shift.size}`, x + 16, 40, { size: 15, weight: 600 });
  text(ctx, `Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, x + 16, 64, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED });
  const s = Math.floor(work.seconds);
  text(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, x + 16, 86, { size: 13, colour: MUTED });
  text(ctx, 'Esc: go home early (half pay)', x + 16, 106, { size: 11, colour: MUTED });
}
