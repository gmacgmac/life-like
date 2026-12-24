// The words over the pool while you dive (D154): three stars for your bounces, how many somersaults
// so far, and the mark out of ten at the end.

import { panel } from './hud.js';
import { star } from '../art/decorations.js';
import { ROUNDED, dot, rr } from '../art/paint.js';
import { BOUNCES } from '../engine/diving.js';
import { MARK_AT } from '../art/pool.js';

const INK = '#4A3F5C', MUTED = '#6E6382';
const write = (ctx, words, x, y, size, colour = INK, weight = 700) => { ctx.font = `${weight} ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.fillText(words, x, y); ctx.textAlign = 'left'; };

export function drawDiveCard(ctx, view, dive) {
  if (!['bounce', 'air'].includes(dive.stage)) return;
  const x = view.width / 2 + 296, w = 330;
  panel(ctx, x - w / 2, 16, w, 62, 0.92);
  for (let i = 0; i < BOUNCES; i++) {
    const sx = x - w / 2 + 34 + i * 32, worth = dive.worth[i] ?? (i === dive.worth.length ? dive.pressed : null);
    if (worth === null || worth === undefined) dot(ctx, sx, 47, 10, '#EDE4F2');
    else star(ctx, sx, 47, 5 + worth * 8, worth > 0.9 ? '#FFC94A' : worth > 0.5 ? '#FFE08A' : '#D9CFE4');
  }
  rr(ctx, x - 46, 28, 2, 38, 1, '#E9DFF0');
  if (dive.stage === 'bounce') { write(ctx, 'Press Space', x + 62, 43, 17); write(ctx, 'just as the board dips!', x + 62, 63, 13, MUTED); return; }
  const done = Math.floor(dive.turns * 2 + 0.04) / 2, words = done === 0.5 ? 'Half a somersault!' : `${Math.floor(done)}${done % 1 ? '½' : ''} somersault${done > 1 ? 's' : ''}!`;
  write(ctx, done ? words : 'Hold Space to spin', x + 62, 43, 17); write(ctx, dive.tucked ? 'Let go to go in straight' : 'Stretch out for the splash', x + 62, 63, 13, MUTED);
}

const ENTRY = { neat: ['A lovely neat dive!', 'Hardly a splash at all'], wonky: ['A bit wonky!', 'Nearly straight, but not quite'], flop: ['BELLY FLOP!', 'Ouch! Let go sooner, or later'], cannonball: ['CANNONBALL!', 'Let go of Space before the water'] };
export function drawDiveMark(ctx, view, dive, { won, back, already }) {
  if (dive.stage !== 'splash' || dive.t < MARK_AT) return;
  const k = Math.min(1, (dive.t - MARK_AT) * 5), size = 0.7 + 0.3 * k + Math.sin(k * Math.PI) * 0.1, best = dive.mark === 10, [title, note] = best ? ['A PERFECT 10!', won ? (back ? `Tonight is free: ${back} back!` : 'Tonight is free!') : already ? "You've won tonight already" : 'Amazing!'] : ENTRY[dive.entry];
  ctx.save(); ctx.translate(view.width / 2 + 14, 176); ctx.scale(size, size);
  panel(ctx, -180, -66, 360, 132, 0.96);
  dot(ctx, -112, 0, 47, best ? '#FFD75E' : '#F3E6F6'); dot(ctx, -112, 0, 39, best ? '#FFF0B8' : '#FFFDF8'); write(ctx, dive.mark, -112, 12, 44, INK, 800); write(ctx, 'out of 10', -112, 30, 11, MUTED);
  write(ctx, title, 58, -16, title.length > 15 ? 18 : 21, best ? '#C77B1E' : INK, 800); write(ctx, note, 58, 9, 13.5, MUTED); write(ctx, 'Enter to get out', 58, 42, 12, MUTED);
  if (best) for (let i = 0; i < 5; i++) star(ctx, -160 + i * 80, -68 + (i % 2) * 6, 11 + Math.sin(dive.t * 4 + i) * 2, '#FFC94A');
  ctx.restore();
}
