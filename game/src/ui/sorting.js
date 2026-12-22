// The sorting room at the back of the post office: the guide on the wall, the letter to sort,
// and four sacks. Drawing only; the rules are in engine/post.js and engine/office.js.

import { drawCharacter } from '../art/character.js';
import { drawGroundShadow } from '../art/effects.js';
import { MAX_MISTAKES, SHIFTS } from '../engine/office.js';
import { SORT_SACKS } from '../engine/post.js';
import { BOSS_LOOK, BODYGUARD_LOOK } from '../../data/jobs.js';
import { panel } from './hud.js';
import { roundRect, text, bubble } from './office.js';
import { HAND } from './post.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
const FLOOR = 430;
const SACK_W = 120;
const sackX = (i) => 150 + i * 150;

// What each sack takes, in words a child can check against the address.
const GUIDE = {
  local: 'no town, just a street',
  yorkshire: (s) => s.places.join(', '),
  england: (s) => s.places.join(', '),
  abroad: 'another country',
};

export function drawSorting(ctx, { work, job, look, view, t }) {
  ctx.fillStyle = '#EFE3D0';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = '#A8232A';
  ctx.fillRect(0, 0, view.width, 8);
  ctx.fillStyle = '#CDBBA2';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);

  guidePaper(ctx);
  hud(ctx, work, job, view);

  drawGroundShadow(ctx, 70, FLOOR + 4, 24, 0.22);
  drawCharacter(ctx, look, { x: 70, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 } });
  const cross = work.scold?.t > 0;
  const shake = cross ? Math.sin(t * 40) * 3 : 0;
  // As Boss (D138) you run the place: the old boss and the bodyguard step aside.
  if (!job.boss) {
    drawCharacter(ctx, BOSS_LOOK, { x: 800 + shake, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 }, mood: cross ? 'cross' : undefined });
    drawCharacter(ctx, BODYGUARD_LOOK, { x: 892, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 + 2 } });
  }

  SORT_SACKS.forEach((s, i) => sack(ctx, s, i, work.flash?.sack === i ? work.flash : null));
  if (work.letter) letter(ctx, work.letter.address, 340, 168);

  if (cross) bubble(ctx, job.boss ? 90 : 800, 200, work.scold.text, { max: 280, cross: true });
  if (work.letter && !work.bell) {
    panel(ctx, 150, FLOOR + 40, 570, 40);
    text(ctx, 'Read the address, check the guide, then press 1, 2, 3 or 4 for its sack',
      435, FLOOR + 65, { size: 14, weight: 600, align: 'center' });
  }
}

function guidePaper(ctx) {
  const x = 20, y = 22, w = 300, h = 150;
  ctx.fillStyle = 'rgba(40, 34, 26, 0.12)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#FFFDF4';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#C0262E';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 6, 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'Where does it go?', x + 14, y + 30, { size: 15, weight: 700 });
  SORT_SACKS.forEach((s, i) => {
    const what = typeof GUIDE[s.id] === 'function' ? GUIDE[s.id](s) : GUIDE[s.id];
    text(ctx, `${i + 1}  ${s.name}`, x + 14, y + 56 + i * 24, { size: 13, weight: 700 });
    text(ctx, what, x + 150, y + 56 + i * 24, { size: 12, colour: MUTED });
  });
}

function hud(ctx, work, job, view) {
  const shift = SHIFTS.sort;
  const x = view.width - 290;
  panel(ctx, x, 14, 274, 100);
  text(ctx, `Sorting  ·  Letter ${Math.min(work.served + 1, shift.size)} of ${shift.size}`, x + 16, 40, { size: 15, weight: 600 });
  text(ctx, `Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, x + 16, 64, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED });
  const s = Math.floor(work.seconds);
  text(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, x + 16, 86, { size: 13, colour: MUTED });
  text(ctx, 'Esc: go home early (half pay)', x + 16, 106, { size: 11, colour: MUTED });
}

// The letter on the table, big, with its address sticker.
function letter(ctx, address, x, y) {
  const w = 300, h = 120;
  ctx.fillStyle = 'rgba(40, 34, 26, 0.15)';
  roundRect(ctx, x + 4, y + 5, w, h, 8); ctx.fill();
  ctx.fillStyle = '#FFFDF4';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#C0262E';
  ctx.fillRect(x + w - 48, y + 12, 34, 40);
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, x + 20, y + 58, w - 40, 46, 6); ctx.fill();
  ctx.font = `700 19px ${HAND}`;
  ctx.fillStyle = '#2B2620';
  ctx.textAlign = 'center';
  ctx.fillText(address, x + w / 2, y + 88);
  ctx.textAlign = 'left';
}

// A mail sack with its number and name; it lights green or red for a moment after a drop.
function sack(ctx, s, i, flash) {
  const x = sackX(i), top = FLOOR - 110;
  ctx.fillStyle = flash ? (flash.good ? '#7FC49A' : '#E08A80') : '#B9A27E';
  ctx.beginPath();
  ctx.moveTo(x + 14, top);
  ctx.lineTo(x + SACK_W - 14, top);
  ctx.quadraticCurveTo(x + SACK_W + 6, FLOOR - 40, x + SACK_W - 8, FLOOR);
  ctx.lineTo(x + 8, FLOOR);
  ctx.quadraticCurveTo(x - 6, FLOOR - 40, x + 14, top);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8C7552';
  ctx.fillRect(x + 10, top - 6, SACK_W - 20, 10);
  ctx.fillStyle = '#FFFDF4';
  roundRect(ctx, x + 18, top + 26, SACK_W - 36, 60, 6); ctx.fill();
  text(ctx, String(i + 1), x + SACK_W / 2, top + 52, { size: 22, weight: 800, colour: '#A8232A', align: 'center' });
  text(ctx, s.name, x + SACK_W / 2, top + 74, { size: 11, weight: 700, align: 'center', colour: flash ? (flash.good ? GOOD : BAD) : '#2B2620' });
}
