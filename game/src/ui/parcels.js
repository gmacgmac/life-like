// Rae's own parcel shop on screen (D159): packing at the bench, the ride down Rose Street, and the
// card that says how the round went. Drawing only: the rules are in engine/parcels.js.

import { SHADOW, alpha, lighter, darker, rr, dot, fade } from '../art/paint.js';
import { drawSpeech, drawGroundShadow } from '../art/effects.js';
import { drawCharacter } from '../art/character.js';
import { sparkleBurst } from '../art/goldenticket.js';
import { drawRider } from '../art/story.js';
import { drawThing, openBox, shutBox, labelCard } from '../art/parcels.js';
import { signBoard } from '../art/sign.js';
import { lookFromSeed } from '../art/looks.js';
import { STREET, pavement, lampPost, drawStreetFront, LAMP_HEAD } from '../art/street.js';
import { drawWeather, drawLayer, lightStreet, lightLamps, drawTree } from '../art/scenery.js';
import { drawLand, house } from '../art/ridescape.js';
import { FLOOR, GOOD, BAD, WOOD, workWalls, workWindow, hangingLamps, evening, person, write, badge, card } from '../art/workroom.js';
import { BOXES, DOORS, OWN_SHOP } from '../../data/parcels.js';
import { CAST } from '../../data/story.js';
import { ROUND, QUICK, PARCEL_PAY, doorAt, parcelNow, inHand, onScooter, labelText, rightBox, quickPay } from '../engine/parcels.js';
import { money } from '../engine/catalogue.js';
import { heart } from './spotting.js';
import { paper } from './card.js';

const SOFT = '#75668A', G = STREET.groundY, BENCH = FLOOR - 56;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const BOX_AT = [566, 684, 838], LAMPS = [226, 716];

// How each parcel has gone so far, in a row.
function pips(ctx, round, x, y) {
  round.parcels.forEach((p, i) => {
    const px = x + i * 27, now = i === round.at && round.step !== 'ride';
    dot(ctx, px, y + 2, 11, alpha(SHADOW, 0.25));
    dot(ctx, px, y, 11, p.state === 'wrong' ? '#F6B4BE' : p.state === 'waiting' ? (now ? '#FFD66B' : '#FFFDF8') : '#A6DFC0');
    write(ctx, p.state === 'wrong' ? '✕' : p.state === 'waiting' ? String(i + 1) : '✓', px, y + 4.5, { size: 12, align: 'center' });
  });
}

function bench(ctx) {
  dot(ctx, 312, FLOOR + 6, 160, alpha(SHADOW, 0.28), 8);
  for (const x of [184, 424]) rr(ctx, x, BENCH + 8, 16, FLOOR - BENCH - 4, 4, darker(WOOD, 0.14));
  rr(ctx, 174, BENCH + 12, 276, 20, 5, darker(WOOD, 0.06));
  rr(ctx, 160, BENCH, 304, 14, 7, fade(ctx, 0, BENCH, 0, BENCH + 14, lighter(WOOD, 0.4), WOOD));
}
// Her own sign, and a shelf of parcels: only for the look of it, and well above what is being packed.
function wall(ctx) {
  signBoard(ctx, 312, 142, OWN_SHOP.name, { w: 176, h: 34, size: 17, colour: OWN_SHOP.signColour, ink: '#FFFFFF' });
  rr(ctx, 214, 241, 196, 9, 4.5, alpha(SHADOW, 0.2)); rr(ctx, 214, 236, 196, 10, 5, fade(ctx, 0, 236, 0, 246, lighter(WOOD, 0.4), WOOD));
  [[0, 244, 0.7], [1, 296, 0.5], [0, 344, 0.55], [0, 383, 0.8]].forEach(([b, x, f]) => shutBox(ctx, BOXES[b], x, 236, { label: true, f }));
}

export function drawPacking(ctx, view, { ui, look, t, air }) {
  const { round, index, said, result } = ui, p = parcelNow(round), best = BOXES[rightBox(p.thing)];
  workWalls(ctx, view, OWN_SHOP.colour);
  workWindow(ctx, { x: 40, y: 62, w: 132, h: 116 }, air);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);
  wall(ctx);
  bench(ctx);
  person(ctx, look, 92, t, { mood: result === 'right' ? 'glad' : result === 'small' ? 'calm' : result ? 'sad' : undefined });
  if (round.step === 'box') {
    drawThing(ctx, p.thing, 312, BENCH);
    BOXES.forEach((b, i) => {
      const on = i === index;
      if (on) { rr(ctx, BOX_AT[i] - b.wide / 2 - 30, FLOOR - b.tall - 58, b.wide + 60, b.tall + 104, 18, 'rgba(255,241,190,0.9)'); ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3; ctx.stroke(); }
      openBox(ctx, b, BOX_AT[i], FLOOR + 8, { on, t });
      badge(ctx, BOX_AT[i], FLOOR - b.tall - 34, i + 1, 13, on ? '#F2B84B' : '#C9B9DE');
      write(ctx, b.name, BOX_AT[i], FLOOR + 32, { size: 13.5, align: 'center' });
    });
  } else {
    shutBox(ctx, best, 312, BENCH, { label: result });
    p.labels.forEach((l, i) => { labelCard(ctx, l, 560, 156 + i * 82, 340, 66, { on: i === index }); badge(ctx, 584, 189 + i * 82, i + 1, 12, i === index ? '#F2B84B' : '#C9B9DE'); });
  }
  card(ctx, 292, 26, 376, 92);
  write(ctx, `Order ${round.at + 1} of ${ROUND}`, 480, 48, { size: 12.5, weight: 600, align: 'center', colour: SOFT });
  write(ctx, cap(p.thing.name), 480, 73, { size: 19, weight: 800, align: 'center' });
  write(ctx, `for ${p.door.who}, ${labelText(p.labels[p.answer]).split(', ')[1]}`, 480, 99, { size: 15.5, align: 'center' });
  pips(ctx, round, 778, 50);
  if (said) drawSpeech(ctx, 100, FLOOR - 206, said, { max: 190, size: 14 });
  paper(ctx, view, view.height - 46, round.step === 'box' ? 'Pick the smallest box it fits in: 1 2 3, or arrows and Enter  ·  Esc to stop' : 'Which label is exactly right? 1 2 3, or arrows and Enter  ·  Esc to stop', { h: 34, size: 13 });
}

// ---- The ride down Rose Street
const lookAt = (door) => (door.who === CAST.neighbour.name ? CAST.neighbour.look : lookFromSeed(door.number * 13 + 5));
export function drawParcelRide(ctx, size, { ui, look, t, air }) {
  const { round, x, facing } = ui, view = { ...size, camera: ui.camera }, { season, time } = air, windows = [], lamps = [];
  drawLand(ctx, view, G, { ...air, t, town: 0 });
  DOORS.forEach((d, i) => {
    const hx = doorAt(i) - view.camera;
    if (hx < -260 || hx > size.width + 260) return;
    drawTree(ctx, hx + 146, G - 2, season, i * 3 + 1, t, 0.8);
    windows.push(...house(ctx, i * 5 + 2, hx, G, season, false));
  });
  pavement(ctx, view, air, t);
  lightStreet(ctx, view, time, windows);
  drawLayer(ctx, view, time, (pen) => {
    for (let k = 0; k < 9; k++) { const lx = 116 + k * 290 - view.camera; if (lx > -40 && lx < size.width + 40) { lampPost(pen, lx, season); lamps.push(lx); } }
    drawWeather(pen, view, { ...air, t });
    // Every gate has its number out by the pavement, big enough to read as you go by.
    DOORS.forEach((d, i) => { const hx = doorAt(i) - view.camera; if (hx > -120 && hx < size.width + 120) signBoard(pen, hx - 88, G - 74, String(d.number), { w: 48, h: 34, size: 21, colour: '#FFFDF8', post: 40 }); });
    if (ui.answer) {
      const { i, good } = ui.answer, px = doorAt(i) + 66 - view.camera;
      drawGroundShadow(pen, px, G + 4, 24, 0.2);
      drawCharacter(pen, lookAt(DOORS[i]), { x: px, y: G + 4, height: 176, facing: -1, pose: { breath: t * 2 }, mood: good ? 'glad' : 'sad' });
    }
    drawRider(pen, look, x - view.camera, G + 26, { facing, roll: x / 15, breath: t * 2 });
    drawStreetFront(pen, view, t, air);
  });
  lightLamps(ctx, time, lamps, LAMP_HEAD);
  drawWeather(ctx, view, { ...air, t }, true);
  if (ui.answer) {
    const { i, good, pay, said, t: ago } = ui.answer, px = doorAt(i) + 66 - view.camera;
    drawSpeech(ctx, px, G - 186, said, { max: 220, size: 15, lean: 0.4, cross: !good });
    if (good) { const y = G - 122 - ago * 26; rr(ctx, px + 44, y - 23, 92, 32, 16, '#EAF8EF'); write(ctx, `+${money(pay)}`, px + 90, y, { size: 20, weight: 800, colour: GOOD, align: 'center' }); for (let k = 0; k < 4; k++) heart(ctx, px - 30 + k * 20, G - 200 - ago * 50 - (k % 2) * 14, 8 * Math.max(0, 1 - ago / 1.6)); }
  }
  if (round.step === 'done') return;
  hand(ctx, round);
  clock(ctx, size, round);
  paper(ctx, size, size.height - 46, onScooter(round).length > 1 ? 'Ride with the arrows  ·  Enter to give it to this house  ·  ↑ ↓ to swap parcels  ·  Esc to stop' : 'Ride with the arrows  ·  Enter to give it to this house  ·  Esc to stop', { h: 34, size: 13 });
}

// The parcel in your hand, label up, and what is still in the basket.
function hand(ctx, round) {
  const p = inHand(round), rest = onScooter(round).filter((o) => o !== p);
  if (!p) return;
  card(ctx, 18, 18, 316, 82 + (rest.length ? 24 : 0));
  shutBox(ctx, BOXES[rightBox(p.thing)], 66, 88, { label: true, f: 0.48 });
  write(ctx, p.door.who, 116, 44, { size: 15 });
  write(ctx, labelText(p.labels[p.answer]).split(', ')[1], 116, 74, { size: 21, weight: 800, most: 206 });
  if (rest.length) write(ctx, `Also on the scooter: ${rest.length} more`, 176, 112, { size: 12.5, weight: 600, align: 'center', colour: SOFT });
}
// How much a right door pays just now. The bar runs down to the next drop.
function clock(ctx, view, round) {
  const x = view.width - 226, extra = quickPay(round.seconds), last = QUICK.at(-1).under, left = Math.max(0, 1 - round.seconds / last);
  card(ctx, x, 18, 208, 86);
  write(ctx, extra ? `Quick! ${money(PARCEL_PAY + extra)} a door` : `${money(PARCEL_PAY)} a door`, x + 104, 44, { size: 16, weight: 800, align: 'center', colour: extra ? GOOD : undefined });
  rr(ctx, x + 18, 54, 172, 10, 5, '#EFE3E6');
  if (left > 0.03) rr(ctx, x + 18, 54, 172 * left, 10, 5, round.seconds < QUICK[0].under ? '#7CCBA2' : '#F2BE62');
  // Where the first drop comes.
  rr(ctx, x + 17 + 172 * (1 - QUICK[0].under / last), 51, 3, 16, 1.5, '#B7A6CC');
  write(ctx, `So far: ${money(round.earned)}`, x + 104, 89, { size: 13.5, align: 'center', colour: SOFT });
}

// ---- The end of a round
export function drawRoundDone(ctx, view, { round, t, again }) {
  const x = view.width / 2, right = round.parcels.filter((p) => p.state === 'delivered').length, all = right === ROUND, f = Math.min(1, t * 2.4);
  ctx.fillStyle = alpha('#4A3E78', 0.45 * f); ctx.fillRect(0, 0, view.width, view.height);
  if (all) sparkleBurst(ctx, x, 230, t);
  card(ctx, x - 230, 40, 460, 432);
  write(ctx, all ? 'Every one right!' : right ? 'Round done!' : 'Oh dear!', x, 88, { size: 28, weight: 800, align: 'center', colour: right ? GOOD : BAD });
  round.parcels.forEach((p, i) => {
    const y = 108 + i * 46, good = p.state === 'delivered', late = !['delivered', 'wrong'].includes(p.state);
    rr(ctx, x - 204, y, 408, 40, 12, good ? '#E4F5EA' : late ? '#F3EEF7' : '#FCE6E9');
    drawThing(ctx, p.thing, x - 174, y + 36, 30 / Math.max(p.thing.wide, p.thing.tall));
    write(ctx, cap(p.thing.name), x - 148, y + 25, { size: 14, most: 150 });
    write(ctx, good ? `+${money(p.pay)}` : late ? 'Not delivered' : p.why, x + 190, y + 25, { size: 13.5, align: 'right', colour: good ? GOOD : late ? SOFT : BAD, most: 200 });
  });
  write(ctx, `You earned ${money(round.earned)}, and it is all yours`, x, 412, { size: 17, align: 'center' });
  write(ctx, again ? 'Enter: another round   ·   Esc: back to the street' : 'Enter: back to the street', x, 446, { size: 13, weight: 600, align: 'center', colour: SOFT });
}
