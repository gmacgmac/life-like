// The van round (D100, D157): the street of little numbered houses in its season and light, the red
// post van, and a clipboard of today's deliveries. Drawing only; the rules are in engine/van.js.

import { SHIFTS } from '../engine/office.js';
import { houseAt, ROAD_END, FIRST_DOOR, HOUSE_GAP } from '../engine/van.js';
import { drawSky, drawFar, drawWeather, lightStreet, drawLayer, lampsLit } from '../art/scenery.js';
import { HOUSE, drawHouse, houseWindows, houseNumber, roundTrees, roundGround, fence, postVan, vanGlow } from '../art/postround.js';
import { PLUM, GOOD, WOOD, write, shiftSlip } from '../art/workroom.js';
import { lookFromSeed } from '../art/looks.js';
import { drawCharacter } from '../art/character.js';
import { SHADOW, alpha, lighter, rr, dot, fade, sprite } from '../art/paint.js';
import { paper } from './card.js';
import { bubble } from './office.js';

export function drawVanRound(ctx, { work, job, look, view, t, air }) {
  const camera = Math.max(0, Math.min(ROAD_END - view.width, work.vanX - view.width * 0.4)), here = { ...view, camera }, { season, time } = air;
  const number = work.round.drops[work.served], near = houseAt(work.round, work.vanX), seen = work.round.houses.filter((h) => Math.abs(h.x - camera - view.width / 2) < view.width / 2 + 130);

  drawSky(ctx, here, HOUSE.base, { ...air, t });
  drawFar(ctx, here, HOUSE.base, season);
  roundTrees(ctx, [-1, ...work.round.houses.map((h) => h.number)].map((n) => [FIRST_DOOR + (n - 0.5) * HOUSE_GAP - camera, n + 3]).filter(([x]) => x > -90 && x < view.width + 90), season, t);
  roundGround(ctx, here, season);
  for (const h of seen) { drawHouse(ctx, h, h.x - camera, season, t); fence(ctx, h.x - camera, season); }
  drawWeather(ctx, here, { ...air, t });
  lightStreet(ctx, view, time, seen.flatMap((h) => houseWindows(h.x - camera)));

  // The van and the people keep more of their own colour, and the numbers can always be read.
  const x = work.vanX - camera;
  drawLayer(ctx, view, time, (c) => {
    if (work.thanks) thanks(c, work.thanks, camera, t);
    postVan(c, x, work.facing, { look, t, moving: work.moving, season, distance: work.vanX });
  });
  vanGlow(ctx, x, work.facing, lampsLit(time));
  for (const h of seen) houseNumber(ctx, h.x - camera, h.number, h === near);
  drawWeather(ctx, here, { ...air, t }, true);
  // Bubbles go on in screen space: drawSpeech keeps itself on screen, which only works there.
  if (work.thanks) bubble(ctx, doorAt(work.thanks.x) - camera + 92, 240, 'Thank you!', { max: 160 });
  if (work.scold?.t > 0) bubble(ctx, x, 344, work.scold.text, { max: 260, cross: true });

  clipboard(ctx, work, number);
  // At the top on the right, out of the way of the road.
  if (number && !work.bell) paper(ctx, view, 18, '← → drive  ·  Space: deliver at the door', { cx: 768, h: 36, size: 13.5 });
  shiftSlip(ctx, view, `Delivery ${Math.min(work.served + 1, SHIFTS.van.size)} of ${SHIFTS.van.size}`, { work, job });
}

const doorAt = (x) => Math.round((x - FIRST_DOOR) / HOUSE_GAP) * HOUSE_GAP + FIRST_DOOR;
// Whoever lives there comes to the door, someone different at every house.
function thanks(c, { x }, camera, t) {
  const door = doorAt(x) - camera;
  dot(c, door + 50, HOUSE.base + 12, 17, alpha(SHADOW, 0.28), 3.4);
  drawCharacter(c, lookFromSeed(Math.round(x / HOUSE_GAP) * 7 + 3), { x: door + 50, y: HOUSE.base + 12, height: 104, facing: 1, pose: { breath: t * 2 }, mood: 'glad' });
}

// Today's deliveries: done ones ticked, the next one big.
function clipboard(ctx, work, number) {
  const x = 24, y = 28, w = 256, h = 122;
  sprite(ctx, 'round-clipboard', x - 18, y - 22, w + 36, h + 46, (c) => {
    c.translate(18, 22);
    rr(c, -9, -3, w + 18, h + 18, 18, alpha(SHADOW, 0.32)); rr(c, -9, -9, w + 18, h + 18, 18, fade(c, 0, -9, w, h, lighter(WOOD, 0.3), '#C9936F'));
    rr(c, 0, 0, w, h, 12, fade(c, 0, 0, 0, h, '#FFFFFF', '#FFF6EC')); rr(c, w / 2 - 32, -17, 64, 19, 9, fade(c, 0, -17, 0, 2, '#F6DDA2', '#DDB25E')); dot(c, w / 2, -10, 4, '#FFF6DE');
  });
  write(ctx, work.round.street, x + 16, y + 26, { size: 13.5, weight: 600, colour: '#75668A', most: w - 32 });
  if (number) { write(ctx, 'Next parcel:', x + 16, y + 56, { size: 14 }); write(ctx, `Number ${number}`, x + 108, y + 58, { size: 23, weight: 800, colour: '#C9505A' }); }
  else write(ctx, 'All delivered!', x + 16, y + 58, { size: 20, weight: 800, colour: GOOD });
  work.round.drops.forEach((n, i) => {
    const cx = x + 32 + i * 38.4, cy = y + 90, done = i < work.served, now = i === work.served;
    dot(ctx, cx, cy + 2, 16, alpha(SHADOW, 0.2)); dot(ctx, cx, cy, 16, done ? '#CFEFDD' : now ? '#FFD75E' : '#F3EAF4');
    write(ctx, done ? '✓' : String(n), cx, cy + 5.5, { size: 15, weight: 800, align: 'center', colour: done ? GOOD : PLUM });
  });
}
