// The staff lunch room (D75, D90, D156): papered walls, a window on the season, round tables where
// the others are eating, and a counter with today's food. The clock on the wall counts down the
// break. Drawing only; the rules are in engine/office.js.

import { LUNCH_SECONDS, lunchMinutesLeft } from '../engine/office.js';
import { LUNCH_MENU } from '../../data/jobs.js';
import { lookFromSeed } from '../art/looks.js';
import { drawCharacter } from '../art/character.js';
import { drawLunch, steam } from '../art/food.js';
import { signBoard } from '../art/sign.js';
import { FLOOR, PLUM, workWalls, workWindow, hangingLamps, evening, person, write, card, options } from '../art/workroom.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite } from '../art/paint.js';
import { bubble } from './office.js';
import { paper, tummy } from './card.js';

const CORAL = '#E08A6E', LAMPS = [120, 316], SERVER = 70412, TOP = FLOOR - 96;
const TABLES = [{ x: 112, cloth: '#F7B6C8' }, { x: 312, cloth: '#A9D8C4' }];
const DINERS = [
  { seed: 5113, x: 58, facing: 1, food: 0, plate: 90 }, { seed: 90211, x: 166, facing: -1, food: 1, plate: 136 },
  { seed: 33870, x: 258, facing: 1, food: 2, plate: 290 }, { seed: 61442, x: 366, facing: -1, food: 3, plate: 338 },
];
const CHATTER = ['Busy morning?', 'This soup is yummy!', 'Not long until home time!', 'Love your uniform!', 'The boss is cross today.'];

export function drawLunchRoom(ctx, { lunch, look, view, t, hunger, day, energy, time, air }) {
  workWalls(ctx, view, CORAL);
  workWindow(ctx, { x: 372, y: 74, w: 96, h: 106 }, air);
  signBoard(ctx, 560, 40, 'STAFF LUNCH ROOM', { h: 32, size: 16, colour: '#D9785E' });
  clock(ctx, 560, 122, lunch.left);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);

  for (const { x, cloth } of TABLES) for (const s of [-1, 1]) chair(ctx, x + s * 62, s, cloth);
  // Everyone sits behind their table, so its cloth hides their laps.
  for (const d of DINERS) drawCharacter(ctx, lookFromSeed(d.seed), { x: d.x, y: FLOOR + 14, height: 160, facing: d.facing, pose: { breath: t * 2 + d.x }, mood: 'happy' });
  for (const { x, cloth } of TABLES) table(ctx, x, cloth);
  for (const d of DINERS) { drawLunch(ctx, LUNCH_MENU[d.food].id, d.plate, FLOOR - 66, 0.72); if (d.food === 1) steam(ctx, d.plate, FLOOR - 82, t, 0.5); }

  person(ctx, { ...lookFromSeed(SERVER), hat: 'chef', badge: 'apron' }, 884, t, { facing: -1, height: 186, mood: 'happy' });
  servery(ctx);
  LUNCH_MENU.forEach((food, i) => { drawLunch(ctx, food.id, 650 + i * 62, TOP + 2, 1); if (i === 1 || i === 2) steam(ctx, 650 + i * 62, TOP - 26, t + i); });
  person(ctx, look, 540, t, { height: 192, mood: lunch.ate ? 'glad' : undefined });

  // On the right, clear of the menu.
  ctx.save(); ctx.translate(view.width - 282, 14); tummy(ctx, 16, { hunger, day, energy, time }); ctx.restore();

  if (lunch.ate) {
    // With the menu put away there is room for the others to chat, a new line every few seconds.
    const n = Math.floor(t / 3);
    if (n % 2 === 0) bubble(ctx, DINERS[n % DINERS.length].x, FLOOR - 160, CHATTER[n % CHATTER.length], { max: 190 });
    bubble(ctx, 540, FLOOR - 196, `Yum! Lovely ${lunch.ate.name.toLowerCase()}!`, { max: 260 });
    paper(ctx, view, FLOOR + 34, 'Rest until the clock runs out, or press Enter to go back early', { least: 480 });
    return;
  }
  bubble(ctx, 860, FLOOR - 206, 'What would you like? It is free for staff!', { max: 210 });
  card(ctx, 16, 38, 336, 204);
  write(ctx, 'What will you have?', 184, 64, { size: 17, align: 'center' });
  options(ctx, [...LUNCH_MENU.map((f) => `${f.name}  ·  tummy +${f.fill}`), 'No thanks, back to work'], lunch.index, 30, 74, 308, { row: 32 });
  paper(ctx, view, FLOOR + 34, 'Up and down or a number, then Enter to choose', { least: 420 });
}

function chair(ctx, x, side, cloth) {
  sprite(ctx, `lunch-chair-${side}-${cloth}`, x - 30, FLOOR - 104, 60, 116, (c) => {
    c.translate(30, 104); dot(c, 0, 6, 26, alpha(SHADOW, 0.26), 5);
    for (const d of [-14, 14]) rr(c, d - 3, -34, 6, 40, 3, '#C99A7C');
    rr(c, side * 12 - 9, -98, 18, 70, 9, fade(c, 0, -98, 0, -28, lighter(cloth, 0.35), cloth)); rr(c, -23, -44, 46, 16, 8, fade(c, 0, -44, 0, -28, lighter(cloth, 0.3), darker(cloth, 0.12)));
  });
}
function table(ctx, x, cloth) {
  sprite(ctx, `lunch-table-${cloth}`, x - 74, FLOOR - 84, 148, 102, (c) => {
    c.translate(74, 84); dot(c, 0, 10, 46, alpha(SHADOW, 0.3), 7);
    rr(c, -6, -60, 12, 68, 5, fade(c, -6, 0, 6, 0, '#E3BE9C', '#B98A72')); rr(c, -28, 3, 56, 8, 4, '#C99A7C');
    // The cloth hangs over the edge in soft folds.
    c.fillStyle = fade(c, 0, -68, 0, -30, lighter(cloth, 0.2), darker(cloth, 0.14)); c.beginPath(); c.moveTo(-66, -68);
    for (let k = 0; k < 8; k++) c.quadraticCurveTo(-66 + (k + 0.5) * 16.5, k % 2 ? -30 : -22, -66 + (k + 1) * 16.5, -38 - (k === 7 ? 30 : 0)); c.closePath(); c.fill();
    dot(c, 0, -68, 66, lighter(cloth, 0.4), 12); dot(c, 0, -69, 60, '#FFFBF6', 9.6);
  });
}

// The serving counter: warm lamps over it, a rail for trays along the front.
function servery(ctx) {
  sprite(ctx, 'lunch-servery', 596, TOP - 12, 350, 122, (c) => {
    c.translate(4, 12); dot(c, 170, 98, 172, alpha(SHADOW, 0.3), 8);
    rr(c, 4, 0, 330, 96, [8, 8, 18, 18], fade(c, 0, 0, 0, 96, '#FFEAD9', '#EDB79C'));
    for (let k = 0; k < 5; k++) { rr(c, 18 + k * 62, 30, 52, 50, 12, 'rgba(255,255,255,0.45)'); ball(c, 44 + k * 62, 55, 7, ['#F08F7E', '#FBD08A', '#8FD0B0'][k % 3]); }
    rr(c, 0, 14, 338, 7, 3.5, '#C9BEE0'); rr(c, -4, -4, 346, 14, 7, fade(c, 0, -4, 0, 10, '#FFFFFF', '#E9D5DE'));
  });
}

// The pink slice is the lunch break left, a quarter of the clock face for 15 minutes.
function clock(ctx, cx, cy, secondsLeft) {
  const r = 35, minutes = lunchMinutesLeft(secondsLeft), share = Math.max(0, secondsLeft) / LUNCH_SECONDS;
  dot(ctx, cx, cy + 4, r + 5, alpha(SHADOW, 0.28)); dot(ctx, cx, cy, r + 5, fade(ctx, 0, cy - r, 0, cy + r, '#F9B9A4', '#D9785E')); dot(ctx, cx, cy, r - 1, '#FFFDF6');
  ctx.fillStyle = '#FBC4CF'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + share * (Math.PI / 2)); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; dot(ctx, cx + Math.sin(a) * (r - 8), cy - Math.cos(a) * (r - 8), i % 3 ? 1.6 : 2.8, '#A99BC6'); }
  const hand = -Math.PI / 2 + share * (Math.PI / 2);
  ctx.strokeStyle = PLUM; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hand) * (r - 13), cy + Math.sin(hand) * (r - 13)); ctx.stroke(); dot(ctx, cx, cy, 4, '#E8849A');
  write(ctx, `${minutes} minute${minutes === 1 ? '' : 's'} left`, cx, cy + r + 22, { size: 14, align: 'center' });
}
