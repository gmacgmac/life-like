// The spotting book (D153): what a ride says while you look out of the window, the book on your
// phone, and the moment the fox cub follows you home. Drawing only: the rules are in
// engine/spotting.js.

import { ROUNDED, SHADOW, alpha, lighter, rr, dot, fade } from '../art/paint.js';
import { drawSky, drawHills, drawTree, flowerBed, halo, LOOK } from '../art/scenery.js';
import { sightingIcon } from '../art/sightings.js';
import { sparkleBurst } from '../art/goldenticket.js';
import { drawFox } from '../art/fox.js';
import { drawCharacter } from '../art/character.js';
import { RIDE_ICONS } from '../../data/sightings.js';
import { wrapWords } from '../art/effects.js';
import { paper } from './card.js';

const PLUM = '#5A4B6C', SOFT = '#75668A', GREEN = '#2B7F5F';
const write = (ctx, words, x, y, size, { colour = PLUM, weight = 700, align = 'center' } = {}) => {
  ctx.font = `${weight} ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = align; ctx.fillText(words, x, y); ctx.textAlign = 'left';
};
const NOTE_SECS = 2.6, NOTHING_SECS = 1.1;

// Along the bottom of every ride: what the keys do. Then, when you press Space, what you saw.
export function drawLookout(ctx, view, { lookout, name, id, count, most, hint }) {
  const { note, t } = lookout, ago = note ? t - note.t : 99;
  if (note?.event === 'nothing' && ago < NOTHING_SECS) { paper(ctx, view, view.height - 54, 'Nothing special there... keep looking!', { tone: 'peach' }); return; }
  paper(ctx, view, view.height - 54, `Press Space when you spot something special${hint ? `  ·  ${hint}` : ''}`, { size: 13, h: 36 });
  if (!note || note.event === 'nothing' || ago > NOTE_SECS) return;
  const pop = Math.min(1, ago * 5), gone = Math.min(1, (NOTE_SECS - ago) * 4), fresh = note.event === 'new', w = 420, h = 98;
  ctx.save();
  ctx.globalAlpha = gone;
  ctx.translate(view.width / 2, 68); ctx.scale(0.6 + pop * 0.4 + Math.sin(pop * Math.PI) * 0.1, 0.6 + pop * 0.4 + Math.sin(pop * Math.PI) * 0.1);
  if (fresh) { ctx.save(); ctx.scale(0.62, 0.5); sparkleBurst(ctx, 0, 0, ago); ctx.restore(); ctx.globalAlpha = gone; }
  rr(ctx, -w / 2 + 2, -h / 2 + 5, w, h, 24, alpha(SHADOW, 0.35));
  rr(ctx, -w / 2, -h / 2, w, h, 24, fade(ctx, -w / 2, 0, w / 2, 0, '#FFEAF0', '#FFFBF4', '#E4F5EA'));
  dot(ctx, -w / 2 + 50, 0, 36, '#FFFFFF'); sightingIcon(ctx, id, -w / 2 + 50, 0, 58, true);
  const left = -w / 2 + 100;
  write(ctx, fresh ? 'You spotted it!' : 'Hello again!', left, -16, 15, { align: 'left', colour: fresh ? GREEN : SOFT });
  write(ctx, name, left, 8, name.length > 21 ? 17 : 20, { align: 'left' });
  write(ctx, fresh ? `In your spotting book: ${count} of ${most}` : 'This one is in your book already', left, 30, 13, { align: 'left', colour: SOFT, weight: 600 });
  ctx.restore();
}

// The book on the phone: twelve little pictures, grey until you have seen them, with a clue for
// the one you are on.
export function drawSpottingApp(ctx, { x, y, w, things, index, count, full }) {
  write(ctx, full ? 'You found them all! 🦊' : `${count} of ${things.length} spotted`, x + w / 2, y + 8, 13, { colour: full ? '#B07A1E' : SOFT });
  const cw = (w + 8) / 3, ch = 60;
  things.forEach(({ item, seen }, i) => {
    const cx = x - 4 + cw * (i % 3) + cw / 2, cy = y + 46 + Math.floor(i / 3) * ch, on = i === index;
    rr(ctx, cx - cw / 2 + 3, cy - ch / 2 + 3, cw - 6, ch - 6, 14, on ? '#FFF1C8' : seen ? '#FFFFFF' : '#F0EAF4');
    if (on) { ctx.strokeStyle = '#E9B64C'; ctx.lineWidth = 2.4; ctx.stroke(); }
    sightingIcon(ctx, item.id, cx, cy, 46, seen);
  });
  const { item, seen } = things[index], top = y + 268;
  rr(ctx, x - 2, top, w + 4, 72, 14, seen ? '#E4F5EA' : '#FFFFFF');
  ctx.font = `700 12.5px ${ROUNDED}`;
  const said = `${RIDE_ICONS[item.ride]} ${seen ? item.name : '???'}`;
  write(ctx, said, x + w / 2, top + 20, 12.5, { colour: seen ? GREEN : PLUM });
  ctx.font = `500 11.5px ${ROUNDED}`;
  wrapWords(ctx, seen ? 'Spotted! ✓' : item.clue, w - 16).slice(0, 2).forEach((line, k) => write(ctx, line, x + w / 2, top + 40 + k * 16, 11.5, { weight: 500, colour: SOFT }));
}

// All twelve: the fox cub comes out of the trees at sunset and follows you. `t` counts from then.
export function drawFoxWon(ctx, view, { t, look, season }) {
  const g = 418, { width: w, height: h } = view, still = { ...view, camera: 300 }, L = LOOK[season];
  drawSky(ctx, still, g, { season, time: 18.4 * 60, t });
  drawHills(ctx, still, g, season);
  for (const [x, seed, size] of [[70, 1, 1.2], [190, 4, 0.95], [880, 3, 1.25], [776, 6, 0.9]]) drawTree(ctx, x, g + 6, season, seed, t, size);
  ctx.fillStyle = fade(ctx, 0, g - 8, 0, h, lighter(L.grass, 0.2), L.grass); ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, g - 4); ctx.quadraticCurveTo(w / 2, g - 26, w, g - 4); ctx.lineTo(w, h); ctx.fill();
  for (const x of [20, 250, 620, 820]) flowerBed(ctx, x, g + 30, 120, season, x);
  halo(ctx, w / 2 + 40, g - 70, 330, '#FFE3A0', 0.75);
  const walked = Math.min(1, t / 1.9), fx = w - 60 - (w - 60 - (w / 2 + 62)) * walked, here = walked >= 1;
  if (here) sparkleBurst(ctx, w / 2 + 20, g - 80, t - 1.9);
  drawCharacter(ctx, { ...look, mood: 'glad' }, { x: w / 2 - 62, y: g + 34, height: 214, facing: 1, pose: { breath: t } });
  drawFox(ctx, fx, g + 40 - (here ? Math.max(0, Math.sin(t * 5)) * 7 : 0), { mode: here ? 'sit' : 'trot', t, facing: -1, scale: 1.4, happy: here });
  if (here) for (let k = 0; k < 4; k++) { const p = (t * 0.45 + k / 4) % 1; heart(ctx, fx - 34 + k * 22, g - 78 - p * 62, 9 * Math.sin(p * Math.PI)); }
  ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, (t - 1.2) * 2));
  const px = w / 2 - 280, pw = 560;
  rr(ctx, px + 2, 29, pw, 92, 26, alpha(SHADOW, 0.32)); rr(ctx, px, 24, pw, 92, 26, fade(ctx, px, 0, px + pw, 0, '#FFEAF0', '#FFFBF4', '#E4F5EA'));
  write(ctx, 'You spotted all 12! 🦊', w / 2, 62, 27, { weight: 800 });
  write(ctx, 'The fox cub followed you, and wants to live with you!', w / 2, 92, 16, { colour: SOFT, weight: 600 });
  if (t > 2.4) paper(ctx, view, h - 54, 'It will be waiting at home. Press Enter to go on');
  ctx.restore();
}
export function heart(ctx, x, y, r) {
  if (r < 0.5) return;
  ctx.fillStyle = '#F27F93'; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r, y - r * 1.2, x, y - r * 0.5); ctx.bezierCurveTo(x + r, y - r * 1.2, x + r * 1.6, y - r * 0.1, x, y + r); ctx.fill();
}
