// The sorting room at the back of the post office (D100, D157): the map of what goes where, the
// letter to sort, and four fat sacks. Drawing only; the rules are in engine/post.js and
// engine/office.js.

import { SHIFTS } from '../engine/office.js';
import { SORT_SACKS } from '../engine/post.js';
import { FLOOR, WOOD, PLUM, GOOD, BAD, workWalls, workWindow, hangingLamps, evening, person, bosses, shiftSlip, write, card, badge } from '../art/workroom.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite, scatter } from '../art/paint.js';
import { paper } from './card.js';
import { bubble } from './office.js';
import { HAND } from './post.js';

const sackX = (i) => 214 + i * 142;
const LAMPS = [400, 562], SOFT = '#75668A';
const SACKS = { local: '#A9D9B4', yorkshire: '#F8CF7E', england: '#8FC9E6', abroad: '#F6A6B4' };

// What each sack takes, in words a child can check against the address.
const GUIDE = {
  local: () => 'no town, just a street',
  yorkshire: (s) => s.places.join(', '),
  england: (s) => s.places.join(', '),
  abroad: () => 'another country',
};

export function drawSorting(ctx, { work, job, look, view, t, air }) {
  workWalls(ctx, view, work.signColour);
  workWindow(ctx, { x: 846, y: 58, w: 88, h: 104 }, air);
  pigeonholes(ctx);
  guide(ctx);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);

  bosses(ctx, { job, work, t });
  person(ctx, look, 78, t);
  SORT_SACKS.forEach((s, i) => sack(ctx, s, i, work.flash?.sack === i ? work.flash : null, work.served));
  if (work.letter) letter(ctx, work.letter.address, work.served, t);

  if (work.scold?.t > 0) bubble(ctx, job.boss ? 120 : 826, 206, work.scold.text, { max: 280, cross: true });
  if (work.letter && !work.bell) paper(ctx, view, FLOOR + 14, 'Read the address, check the guide, then press 1, 2, 3 or 4 for its sack', { h: 38 });
  shiftSlip(ctx, view, `Letter ${Math.min(work.served + 1, SHIFTS.sort.size)} of ${SHIFTS.sort.size}`, { work, job });
}

// Which sack takes what, each line in its sack's own colour.
function guide(ctx) {
  const x = 18, y = 34, w = 330, h = 182;
  card(ctx, x, y, w, h, '#FFFDF6', '#FFF1E6');
  write(ctx, 'Where does it go?', x + 18, y + 28, { size: 16, weight: 800 });
  SORT_SACKS.forEach((s, i) => {
    const ry = y + 40 + i * 34;
    rr(ctx, x + 12, ry, w - 24, 30, 11, alpha(SACKS[s.id], 0.36)); badge(ctx, x + 29, ry + 15, i + 1, 10, darker(SACKS[s.id], 0.1));
    write(ctx, s.name, x + 46, ry + 20, { size: 13.5, most: 106 });
    write(ctx, GUIDE[s.id](s), x + 160, ry + 19.5, { size: 12, weight: 600, colour: SOFT, most: 152 });
  });
}

// Letters waiting in rows of little boxes along the wall.
function pigeonholes(ctx) {
  const x = 610, y = 44, w = 210, h = 128;
  sprite(ctx, 'sort-boxes', x - 12, y - 12, w + 24, h + 30, (c) => {
    c.translate(12, 12); const next = scatter(43), cw = w / 5, ch = h / 3;
    rr(c, -7, -3, w + 14, h + 16, 16, alpha(SHADOW, 0.24)); rr(c, -7, -7, w + 14, h + 16, 16, fade(c, 0, 0, 0, h, lighter(WOOD, 0.4), WOOD));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
      const px = k * cw + 3, foot = (r + 1) * ch - 4; rr(c, px, r * ch + 2, cw - 6, ch - 6, 7, fade(c, 0, r * ch, 0, foot, '#C79F97', '#EFD6C8'));
      for (let i = 0; i < 2 + Math.floor(next() * 4); i++) { const lh = 17 + next() * 11; c.save(); c.translate(px + 5 + i * 5.6, foot); c.rotate(0.13 - next() * 0.1); rr(c, 0, -lh, 4.8, lh, 1.4, ['#FFFDF6', '#FFE3E6', '#DCEBFA', '#FFF1CC'][Math.floor(next() * 4)]); rr(c, 0.8, -lh + 3, 3.2, 4.4, 1, ['#E5748A', '#7FB4E6', '#7CCBA6'][i % 3]); c.restore(); }
      rr(c, px - 1, foot - 1, cw - 4, 5, 2.5, '#FFF6EA');
    }
  });
}

const PAPERS = [['#FFFDF6', '#FBEBDD'], ['#FFEFF2', '#FBD3DC'], ['#EEF6FE', '#CFE3F6'], ['#FFF8DC', '#F8E6AE']];
const STAMPS = [['#F6A6B4', '♥'], ['#8FC9E6', '★'], ['#A9D9B4', '✿']];
// The letter to sort, big enough to read: a stamp, a wavy postmark and the address by hand.
function letter(ctx, address, n, t) {
  const w = 330, h = 128, k = n % PAPERS.length;
  ctx.save(); ctx.translate(528, 256 + Math.sin(t * 1.8) * 2); ctx.rotate((k % 2 ? 1 : -1) * 0.018);
  sprite(ctx, `sort-letter-${k}-${n % 3}`, -w / 2 - 12, -h / 2 - 10, w + 24, h + 30, (c) => {
    c.translate(w / 2 + 12, h / 2 + 10); const [top, foot] = PAPERS[k], [ink, mark] = STAMPS[n % 3];
    rr(c, -w / 2 + 2, -h / 2 + 7, w, h, 15, alpha(SHADOW, 0.32)); rr(c, -w / 2, -h / 2, w, h, 15, fade(c, 0, -h / 2, 0, h / 2, top, foot));
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; rr(c, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 12); c.stroke();
    const sx = w / 2 - 34, sy = -h / 2 + 34; rr(c, sx - 19, sy - 22, 38, 44, 5, '#FFFFFF'); for (let d = 0; d < 6; d++) for (const s of [-1, 1]) dot(c, sx + s * 19, sy - 19 + d * 7.6, 1.8, top);
    rr(c, sx - 14.5, sy - 17.5, 29, 35, 3, fade(c, 0, sy - 18, 0, sy + 18, lighter(ink, 0.35), ink)); write(c, mark, sx, sy + 8, { size: 21, colour: '#FFFFFF', align: 'center' });
    c.strokeStyle = alpha(SHADOW, 0.32); c.lineWidth = 2; for (let d = 0; d < 3; d++) { c.beginPath(); c.moveTo(sx - 92, sy - 12 + d * 9); for (let q = 0; q < 4; q++) c.quadraticCurveTo(sx - 82 + q * 20, sy - 18 + d * 9 + (q % 2) * 12, sx - 72 + q * 20, sy - 12 + d * 9); c.stroke(); }
    rr(c, -w / 2 + 20, 4, w - 40, 46, 12, 'rgba(255,255,255,0.75)');
  });
  let size = 21;
  for (; size > 13; size -= 0.5) { ctx.font = `700 ${size}px ${HAND}`; if (ctx.measureText(address).width <= w - 56) break; }
  ctx.fillStyle = PLUM; ctx.textAlign = 'center'; ctx.fillText(address, 0, 35); ctx.restore();
}

// A soft, squashy sack with letters peeping out. It lights up as you drop one in.
function sack(ctx, s, i, flash, served) {
  const x = sackX(i), colour = SACKS[s.id], push = flash?.good ? Math.sin(Math.min(1, flash.t / 0.6) * Math.PI) * 0.05 : flash ? Math.sin(flash.t * 40) * 0.02 : 0;
  ctx.save(); ctx.translate(x, FLOOR + 5); ctx.scale(1 + push, 1 - push);
  sprite(ctx, `sort-sack-${s.id}-${Math.min(3, Math.floor(served / 3))}`, -76, -122, 152, 134, (c) => {
    c.translate(76, 122); const next = scatter(i + 60);
    dot(c, 0, 1, 66, alpha(SHADOW, 0.3), 8);
    dot(c, 0, -82, 45, darker(colour, 0.35), 11);
    for (let k = 0; k < 4 + Math.min(3, Math.floor(served / 3)); k++) { c.save(); c.translate(-32 + k * 11 + next() * 4, -80); c.rotate(-0.3 + next() * 0.6); rr(c, -10, -27, 23, 30, 3, ['#FFFDF6', '#FFE3E6', '#DCEBFA', '#FFF1CC'][k % 4]); rr(c, 4, -24, 6, 7, 1.5, ['#E5748A', '#7FB4E6', '#7CCBA6'][k % 3]); c.restore(); }
    c.fillStyle = fade(c, -62, 0, 62, 0, lighter(colour, 0.5), colour, darker(colour, 0.2));
    c.beginPath(); c.moveTo(-46, -82); c.quadraticCurveTo(0, -66, 46, -82); c.bezierCurveTo(50, -62, 66, -46, 62, -14); c.quadraticCurveTo(60, 1, 44, 1); c.lineTo(-44, 1); c.quadraticCurveTo(-60, 1, -62, -14); c.bezierCurveTo(-66, -46, -50, -62, -46, -82); c.fill();
    c.strokeStyle = alpha(darker(colour, 0.5), 0.3); c.lineWidth = 2.4; c.lineCap = 'round'; for (const [a, b, d] of [[-38, -66, 5], [36, -68, -5], [-52, -26, 8], [53, -30, -8]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + d, b + 9, a + d * 0.6, b + 19); c.stroke(); }
    // The rolled top, with a cord through it.
    c.strokeStyle = lighter(colour, 0.4); c.lineWidth = 11; c.beginPath(); c.moveTo(-45, -82); c.quadraticCurveTo(0, -66, 45, -82); c.stroke(); c.strokeStyle = '#FFFBF0'; c.lineWidth = 2.6; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(-45, -82); c.quadraticCurveTo(0, -66, 45, -82); c.stroke(); c.setLineDash([]);
    ball(c, 46, -80, 5, '#FFFBF0');
  });
  ctx.restore();
  if (flash) { ctx.save(); ctx.globalAlpha = Math.min(1, flash.t * 3); ctx.strokeStyle = flash.good ? '#6FD49C' : '#F0819A'; ctx.lineWidth = 6; rr(ctx, x - 62, FLOOR - 62, 124, 60, 20); ctx.stroke(); ctx.restore(); }
  rr(ctx, x - 54, FLOOR - 53, 108, 42, 14, alpha(SHADOW, 0.2)); rr(ctx, x - 54, FLOOR - 55, 108, 42, 14, flash ? (flash.good ? '#D9F3E4' : '#FBD3D8') : '#FFFDF6');
  badge(ctx, x - 38, FLOOR - 34, i + 1, 12, darker(colour, 0.12));
  write(ctx, s.name, x + 13, FLOOR - 29, { size: 13, align: 'center', colour: flash ? (flash.good ? GOOD : BAD) : PLUM, most: 74 });
}
