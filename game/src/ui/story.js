// Rae's story on screen (D159): people acting out a scene, the card at the end of a mission, the
// slip that says what to do next, the memory book on the phone, and the toy shop. Drawing only: the
// rules are in engine/story.js and the words in data/story.js.

import { SHADOW, alpha, rr, dot, fade } from '../art/paint.js';
import { drawCharacter } from '../art/character.js';
import { drawSpeech, drawGroundShadow, wrapWords } from '../art/effects.js';
import { sparkleBurst } from '../art/goldenticket.js';
import { star } from '../art/decorations.js';
import { lookFromSeed } from '../art/looks.js';
import { drawToy, giftBox, drawScooter, drawPhoto, partyTable, balloons, giftScooter } from '../art/story.js';
import { FLOOR, GOOD, workWalls, workWindow, hangingLamps, evening, person, write, card } from '../art/workroom.js';
import { TOYS, TOY_PRICE } from '../../data/toys.js';
import { CAST } from '../../data/story.js';
import { money } from '../engine/catalogue.js';
import { heart } from './spotting.js';
import { paper } from './card.js';

const SOFT = '#75668A', TALL = 186;
const FACE = 0.84;   // how far up somebody their eyes are

function happyTears(ctx, x, y, t) {
  for (let k = 0; k < 4; k++) {
    const p = (t * 0.7 + k / 4) % 1, side = k % 2 ? 1 : -1, s = Math.sin(p * Math.PI) * 4;
    ctx.fillStyle = '#7FC4EC'; ctx.beginPath(); ctx.ellipse(x + side * (15 + p * 13), y + p * p * 34 - p * 12, s * 0.72, s, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// `s` is the scene as it is now: where the two stand, their faces, what is shown, and who hugs.
export function drawActors(ctx, { s, me, them, ground, camera, t }) {
  const mx = s.meX - camera, tx = s.themX - camera, side = mx < tx ? 1 : -1;
  const height = { me: 196, them: TALL * (them.height ?? 1) }, close = s.hug && Math.abs(s.themX - s.meX) < 64;
  // Arms right round the other one's back, at the smaller one's shoulders.
  // Behind everybody, so that no balloon hides a face.
  if (s.feast || s.balloons) for (const d of s.feast ? [-168, 178] : [-188, 188]) balloons(ctx, s.middle + d - camera, ground - 96, t + d, 3);
  for (const o of s.others ?? []) {
    const look = CAST[o.who].look, x = o.x - camera;
    drawGroundShadow(ctx, x, ground + 8, 24, 0.2);
    drawCharacter(ctx, look, { x, y: ground + 8, height: TALL, facing: o.x < s.middle ? 1 : -1, pose: { breath: t * 2 + o.x }, mood: s.all ?? 'happy' });
  }
  const arms = close ? [Math.abs(s.themX - s.meX) + 12, -height.them * 0.6] : null;
  if (s.show === 'gift') giftScooter(ctx, s.middle - 22 - camera, ground + 8);
  if (s.show === 'scooter') drawScooter(ctx, mx - side * 104, ground + 14, side);
  drawGroundShadow(ctx, tx, ground + 10, 24, 0.2);
  drawCharacter(ctx, them, { x: tx, y: ground + 10, height: TALL, facing: -side, pose: { breath: t * 2.1 + 1 }, mood: s.them, hold: arms });
  drawGroundShadow(ctx, mx, ground + 14, 27, 0.24);
  drawCharacter(ctx, me, { x: mx, y: ground + 14, height: 196, facing: side, pose: { breath: t * 2, walk: s.walk, phase: t * 8.4 }, mood: s.me, hold: arms });
  const mid = (mx + tx) / 2, chest = ground - height.them * 0.42;
  if (s.feast) partyTable(ctx, s.middle - camera, ground + 26, s.feast, t);
  if (s.show === 'box' && !s.walk) giftBox(ctx, mid, chest, 44);
  if (s.show === 'letters' && !s.walk) for (let k = 0; k < 5; k++) { rr(ctx, mid - 18 + (k % 2) * 4, chest - k * 8, 34, 21, 3, '#FFFDF8'); ctx.strokeStyle = '#D9BDD4'; ctx.lineWidth = 1.3; ctx.stroke(); dot(ctx, mid + (k % 2) * 4, chest + 9 - k * 8, 2.6, '#EC7892'); }
  if (s.show === 'toy' && s.toy) drawToy(ctx, s.toy, close ? tx + side * 52 : mid, close ? ground - 16 : chest, 58);
  if (s.tears) happyTears(ctx, s.tears === 'me' ? mx : tx, ground - (s.tears === 'me' ? height.me : height.them) * FACE, t);
  if (s.fx === 'sparkles') { ctx.save(); ctx.translate(mid, chest); ctx.scale(0.55, 0.55); sparkleBurst(ctx, 0, 0, s.t); ctx.restore(); }
  if (s.fx === 'hearts') for (let k = 0; k < 6; k++) { const p = (t * 0.4 + k / 6) % 1; heart(ctx, mid - 46 + k * 18 + (k > 2 ? 26 : -26) + Math.sin(t * 2 + k) * 5, ground - 130 - p * 80, 9 * Math.sin(p * Math.PI)); }
}
// The camera comes in close while people act something out, less so for a crowd. The ground stays where it
// is on the screen.
export const CLOSE = 0.42, WIDER = 0.2;
export function closeUp(ctx, much, x, ground, paint) {
  const f = 1 + much;
  ctx.save();
  ctx.translate(x, ground + 26); ctx.scale(f, f); ctx.translate(-x, -ground - 26);
  paint();
  ctx.restore();
  return { x: (px) => x + (px - x) * f, y: (py) => ground + 26 + (py - ground - 26) * f };
}
export function drawLine(ctx, view, { s, ground, camera, at }) {
  if (s.walk) return;
  const mine = s.by === 'me', other = s.others?.find((o) => o.who === s.by), px = mine ? s.meX : other?.x ?? s.themX, x = at.x(px - camera);
  // In a crowd, above the tallest of them, so that a small one's words hide nobody's face.
  const high = mine || s.others ? 206 : 190 * (CAST[other?.who ?? s.who].look.height ?? 1) + 8, middle = s.others ? s.middle : (s.meX + s.themX) / 2;
  // The words lean away from the other person's face; over a hug they go up above both heads.
  drawSpeech(ctx, x, at.y(ground - (s.hug ? 214 : high)), s.say, { max: 330, size: 17, weight: 700, lean: Math.sign(px - middle), cross: s[mine ? 'me' : other ? 'all' : 'them'] === 'cross' });
  paper(ctx, view, view.height - 62, 'Press Enter to go on', { least: 200 });
}

// The end of a mission: the photo, and what it won.
export function drawMissionDone(ctx, view, { mission, look, photo, won, t }) {
  const f = Math.min(1, t * 2.2), x = view.width / 2;
  ctx.fillStyle = alpha('#4A3E78', 0.45 * f); ctx.fillRect(0, 0, view.width, view.height);
  sparkleBurst(ctx, x, 250, t);
  card(ctx, x - 250, 36, 500, 440);
  write(ctx, mission.title ?? 'You put it right!', x, 84, { size: 28, weight: 800, align: 'center', colour: GOOD });
  const pop = 0.6 + 0.4 * f + Math.sin(f * Math.PI) * 0.08;
  drawPhoto(ctx, mission, x, 246, 330 * pop, { look, ...photo, tilt: -0.035 });
  write(ctx, mission.name, x, 412, { size: 18, align: 'center' });
  write(ctx, `${won ? `+${won} reputation  ·  ` : ''}The photo is in your memory book`, x, 438, { size: 14, weight: 600, align: 'center', colour: SOFT });
  write(ctx, 'Press Enter', x, 463, { size: 12.5, weight: 600, align: 'center', colour: SOFT });
}

// Under the card on the street: what to do next.
export function drawGoalSlip(ctx, words, y) {
  const x = 16, w = 250;
  ctx.save();
  ctx.font = '700 12.5px ui-rounded, system-ui, sans-serif';
  const lines = wrapWords(ctx, words, w - 54), h = 16 + lines.length * 17;
  rr(ctx, x + 1, y + 4, w, h, 15, alpha(SHADOW, 0.3)); rr(ctx, x, y, w, h, 15, fade(ctx, x, y, x + w, y + h, '#FFF6D6', '#FFE7B8'));
  star(ctx, x + 21, y + h / 2, 9, '#F2B030');
  lines.forEach((l, i) => write(ctx, l, x + 40, y + 21 + i * 17, { size: 12.5 }));
  ctx.restore();
}

// On the phone: a photo for every mission done, and an empty frame for each still to come.
export function drawMemoryBook(ctx, { x, y, w, missions, index, look, goal }) {
  const cw = w / 2, ch = 84;
  missions.forEach((m, i) => {
    const cx = x + cw * (i % 2) + cw / 2, cy = y + 36 + Math.floor(i / 2) * ch;
    if (i === index) rr(ctx, cx - cw / 2 + 1, cy - ch / 2 + 1, cw - 2, ch - 2, 12, '#FFE39A');
    if (m.done) { drawPhoto(ctx, m.mission, cx, cy, 90, { look, ...m.photo, tilt: i % 2 ? 0.03 : -0.03 }); return; }
    rr(ctx, cx - 44, cy - 36, 88, 72, 8, m.on ? '#FFF6D6' : '#F0EAF4'); ctx.strokeStyle = m.on ? '#F2B84B' : '#CDBFDC'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    if (m.on) star(ctx, cx, cy, 15, '#F2B84B'); else write(ctx, '?', cx, cy + 10, { size: 28, align: 'center', colour: '#CDBFDC' });
  });
  const m = missions[index], top = y + 262;
  rr(ctx, x - 2, top, w + 4, 82, 14, m.done ? '#E4F5EA' : '#FFFFFF');
  write(ctx, m.done || m.on || m.waiting ? m.mission.name : `Mission ${index + 1}`, x + w / 2, top + 21, { size: 13, align: 'center', colour: m.done ? GOOD : undefined });
  ctx.font = '600 11.5px ui-rounded, system-ui, sans-serif';
  const words = m.done ? `${m.mission.title ?? 'You put it right!'} ✓` : m.on ? goal : m.waiting ? goal : m.next ? `Starts when your reputation is ${m.mission.needs}. Be kind and honest!` : 'Finish the ones before it first';
  wrapWords(ctx, words, w - 14).slice(0, 3).forEach((l, k) => write(ctx, l, x + w / 2, top + 41 + k * 15, { size: 11.5, weight: 600, align: 'center', colour: SOFT }));
}

// The toy shop: two shelves of toys, and what she remembers.
const SHELF = { x: 300, w: 480, top: 150, row: 134 };
export function drawToyShop(ctx, view, { index, words: said, held, clues, look, purse, t, air }) {
  workWalls(ctx, view, '#A98FD6');
  workWindow(ctx, { x: 826, y: 58, w: 104, h: 100 }, air);
  for (const r of [0, 1]) {
    const y = SHELF.top + r * SHELF.row + 92;
    rr(ctx, SHELF.x - 14, y + 5, SHELF.w + 28, 14, 7, alpha(SHADOW, 0.25)); rr(ctx, SHELF.x - 14, y, SHELF.w + 28, 14, 7, fade(ctx, 0, y, 0, y + 14, '#F0D2B4', '#D9B392'));
  }
  hangingLamps(ctx, view, [70, 868]);
  evening(ctx, view, [70, 868], air.time);
  TOYS.forEach((toy, i) => {
    const cw = SHELF.w / 4, cx = SHELF.x + cw * (i % 4 + 0.5), y = SHELF.top + Math.floor(i / 4) * SHELF.row, on = i === index;
    if (on) { rr(ctx, cx - 56, y - 5, 112, 95, 16, 'rgba(255,241,190,0.95)'); ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.stroke(); }
    drawToy(ctx, toy.id, cx, y + 44 + (on ? Math.sin(t * 5) * 2 : 0), 78);
    write(ctx, toy.name, cx, y + 121, { size: 12, align: 'center', colour: held === toy.id ? GOOD : undefined });
  });
  person(ctx, look, 96, t);
  person(ctx, { ...lookFromSeed(312), top: 'vest', topColour: 'purple', trimColour: 'white' }, 868, t, { facing: -1, mood: 'happy' });
  drawSpeech(ctx, 872, FLOOR - 206, said, { max: 172, size: 14 });
  card(ctx, 284, 28, 512, 100);
  write(ctx, 'What she remembers', 540, 52, { size: 14, align: 'center' });
  clues.forEach((c, i) => write(ctx, c, 540, 74 + i * 19, { size: 13.5, weight: 600, align: 'center', colour: SOFT }));
  const toy = TOYS[index], words = held === toy.id ? `You have the ${toy.name.toLowerCase()}  ·  Esc to take it to her`
    : held ? `Swap for the ${toy.name.toLowerCase()} for nothing: press Enter  ·  Esc to leave` : `${toy.name}, £${TOY_PRICE}: press Enter to buy it  ·  Esc to leave`;
  paper(ctx, view, FLOOR + 18, words, { least: 420 });
  paper(ctx, view, FLOOR + 66, `You have ${money(purse)}`, { h: 30, size: 12.5 });
}
