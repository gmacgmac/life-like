// Checking deliveries (D138, D155), the Manager's work: out in the yard behind the shop with the
// lorry, the boxes it brought in a jumble on the pallet, and the delivery note to check them against.
// Drawing only; the rules are in engine/promotion.js.

import { drawProduct } from '../art/product.js';
import { SHIFTS } from '../engine/office.js';
import { productName } from '../engine/catalogue.js';
import { ALL_HERE } from '../engine/promotion.js';
import { FLOOR, GOOD, BAD, PLUM, person, bosses, shiftSlip, write, badge } from '../art/workroom.js';
import { LOOK, drawSky, drawFar, drawTree, drawWeather, flowerBed, lightStreet, drawLayer, lightAtTime, lampsLit, halo, snowCap } from '../art/scenery.js';
import { signBoard } from '../art/sign.js';
import { bubble } from './office.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter, bricks, grain } from '../art/paint.js';

// Short enough to leave room for the count on the note.
const nameOf = (p) => { const n = p.name ?? productName(p); return n.length > 21 ? `${n.slice(0, 20)}…` : n; };
const WALL = 352;                      // where the top of the yard wall is
const LANTERN = { x: 336, y: 214 };

export function drawDeliveries(ctx, { work, job, look, view, t, air }) {
  const { season, time } = air, still = { ...view, camera: 0 };
  drawSky(ctx, still, FLOOR, { ...air, t });
  drawFar(ctx, still, WALL + 30, season);
  drawTree(ctx, 420, FLOOR - 24, season, 6, t, 0.9); drawTree(ctx, 940, FLOOR - 24, season, 3, t, 1);
  yard(ctx, view, season, work.signColour);
  lorry(ctx, work.signColour, season);
  drawWeather(ctx, still, { ...air, t });
  lightStreet(ctx, view, time, []);
  lantern(ctx, lampsLit(time));

  // People and boxes keep more of their own colour, so the boxes can always be told apart.
  drawLayer(ctx, view, time, (c) => {
    bosses(c, { job, work, t }, 860, 928);
    if (work.delivery) pallet(c, work.delivery.boxes);
    person(c, look, 66, t);
  }, mix(lightAtTime(time).light, '#FFFFFF', 0.5));
  if (work.delivery) note(ctx, work.delivery.lines, work.flash);
  if (work.scold?.t > 0) bubble(ctx, job.boss ? 100 : 862, 206, work.scold.text, { max: 176, cross: true });
  shiftSlip(ctx, view, work.mess ? 'One more to tidy up' : `Delivery ${Math.min(work.served + 1, SHIFTS.deliveries.size)} of ${SHIFTS.deliveries.size}`, { work, job });
}

// The yard: a low brick wall with what is growing along it, and paving in the season's colours.
function yard(ctx, view, season, colour) {
  const L = LOOK[season], w = view.width, h = view.height;
  sprite(ctx, `work-yard-${season}-${colour}`, 0, WALL - 40, w, h - WALL + 40, (c) => {
    c.translate(0, 40 - WALL);
    const brick = mix(colour, '#E8BBA6', 0.76), next = scatter(157);
    flowerBed(c, 0, WALL + 6, w, season, 158);
    c.fillStyle = fade(c, 0, WALL, 0, FLOOR, lighter(brick, 0.3), brick); c.fillRect(0, WALL + 4, w, FLOOR - WALL);
    bricks(c, 0, WALL + 14, w, FLOOR - WALL - 10, brick, 159, 0.5);
    rr(c, -8, WALL, w + 16, 14, 7, fade(c, 0, WALL, 0, WALL + 14, '#FFF9F0', '#E2CFD0'));
    if (L.snow) snowCap(c, 0, WALL + 4, w, 9, 160);
    c.fillStyle = fade(c, 0, FLOOR, 0, h, darker(L.path, 0.1), lighter(L.path, 0.2)); c.fillRect(0, FLOOR, w, h - FLOOR);
    for (let row = 0, y = FLOOR; y < h; row++) { const tall = 18 + row * 8; for (let k = -1; k * 92 < w + 92; k++) rr(c, k * 92 + (row % 2) * 46 + 2, y + 2, 88, tall - 4, 8, alpha(next() < 0.5 ? darker(L.path, 0.16) : '#FFFFFF', 0.24 + next() * 0.18)); y += tall; }
    if (L.snow) for (let i = 0; i < 16; i++) dot(c, next() * w, FLOOR + 16 + next() * 90, 26 + next() * 50, 'rgba(255,255,255,0.72)', 4 + next() * 6);
    if (season === 'autumn') for (let i = 0; i < 44; i++) { c.fillStyle = L.leaf[Math.floor(next() * 3)]; c.beginPath(); c.ellipse(next() * w, FLOOR + 8 + next() * 96, 6, 3, next() * 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = fade(c, 0, FLOOR, 0, FLOOR + 18, alpha(SHADOW, 0.26), alpha(SHADOW, 0)); c.fillRect(0, FLOOR, w, 18);
    grain(c, w, h, 161, 0.03);
  });
}

// The back of a big round lorry with its doors open, and more boxes in the warm light inside.
function lorry(ctx, colour, season) {
  sprite(ctx, `work-lorry-${colour}-${season}`, 60, 84, 300, 366, (c) => {
    c.translate(-60, -84);
    const body = mix(colour, '#FFFFFF', 0.24), foot = FLOOR + 6;
    dot(c, 210, foot, 130, alpha(SHADOW, 0.34), 9);
    for (const x of [136, 284]) { rr(c, x - 19, foot - 52, 38, 52, 14, fade(c, 0, foot - 52, 0, foot, '#8B80A6', '#5C5278')); rr(c, x - 10, foot - 40, 20, 30, 8, '#756A92'); }
    rr(c, 102, 104, 216, foot - 134, [30, 30, 14, 14], fade(c, 102, 0, 318, 0, lighter(body, 0.4), body, darker(body, 0.18)));
    rr(c, 112, 122, 196, 254, 20, fade(c, 0, 122, 0, 376, '#FFE7BE', '#F4C99A', '#D9A483'));
    for (let k = 0; k < 5; k++) rr(c, 122 + k * 38, 128, 20, 240, 8, 'rgba(255,255,255,0.18)');
    // Boxes stacked at the back, up to the roof.
    const next = scatter(162);
    for (const [row, y] of [368, 318, 270].entries()) for (let k = 0; k < 4 - (row > 1 ? 1 : 0); k++) {
      const bx = 118 + k * 47 + (row % 2) * 6 + (row > 1 ? 18 : 0), bh = 40 + next() * 8, tone = ['#E8C39A', '#F0D0AC', '#DDB487', '#EBC9A6'][Math.floor(next() * 4)];
      rr(c, bx, y - bh, 43, bh, 5, fade(c, 0, y - bh, 0, y, lighter(tone, 0.35), tone, darker(tone, 0.1))); rr(c, bx + 18, y - bh, 7, bh, 1, 'rgba(255,255,255,0.5)'); rr(c, bx + 5, y - 13, 10, 7, 2, 'rgba(255,255,255,0.65)');
    }
    c.fillStyle = fade(c, 0, 122, 0, 168, alpha(SHADOW, 0.3), alpha(SHADOW, 0)); rr(c, 112, 122, 196, 60, 20, c.fillStyle);
    // The two doors, folded right back.
    for (const s of [-1, 1]) {
      const x = s < 0 ? 72 : 312;
      rr(c, x, 116, 36, 262, [s < 0 ? 16 : 6, s < 0 ? 6 : 16, s < 0 ? 6 : 16, s < 0 ? 16 : 6], fade(c, x, 0, x + 36, 0, s < 0 ? darker(body, 0.12) : lighter(body, 0.4), s < 0 ? lighter(body, 0.45) : darker(body, 0.1)));
      rr(c, x + 7, 130, 22, 108, 8, 'rgba(255,255,255,0.28)'); rr(c, x + 7, 250, 22, 112, 8, 'rgba(255,255,255,0.28)'); rr(c, x + (s < 0 ? 25 : 5), 230, 6, 32, 3, '#F3CF86');
    }
    rr(c, 98, 374, 224, 18, 8, fade(c, 0, 374, 0, 392, '#FFFBF4', '#D9CBDD')); for (const x of [114, 292]) { rr(c, x, 396, 16, 11, 5, '#F28C98'); rr(c, x + 2, 398, 6, 4, 2, '#FFE1E4'); }
    if (LOOK[season].snow) snowCap(c, 108, 108, 204, 11, 163);
  });
  signBoard(ctx, 210, 94, 'DELIVERY', { w: 118, h: 28, size: 14, colour: '#FFD36E' });
}

function lantern(ctx, lit) {
  const { x, y } = LANTERN;
  sprite(ctx, 'work-lantern', x - 16, y - 24, 32, FLOOR - y + 32, (c) => {
    c.translate(16, 24);
    dot(c, 0, FLOOR - y + 3, 14, alpha(SHADOW, 0.3), 4); rr(c, -3, 14, 6, FLOOR - y - 12, 3, fade(c, -3, 0, 3, 0, '#9C90B8', '#6C6485'));
    rr(c, -10, -14, 20, 28, 7, fade(c, 0, -14, 0, 14, '#FFF8DE', '#FFDF9E')); rr(c, -13, -20, 26, 8, 4, '#7C7196'); rr(c, -11, 12, 22, 6, 3, '#7C7196'); ball(c, 0, -21, 3.4, '#7C7196');
  });
  if (lit <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  // A lamp in the lorry too, softly, so its boxes still show.
  rr(ctx, 112, 122, 196, 254, 20, `rgba(255,190,104,${0.34 * lit})`);
  halo(ctx, x, y, 210, '#FFC77E', 0.6 * lit); halo(ctx, x, y, 34, '#FFF0C8', 0.9 * lit); ctx.restore();
}

// The boxes off the lorry, in rows on a wooden pallet, in no order at all.
function pallet(ctx, boxes) {
  const x0 = 356, perRow = 5;
  sprite(ctx, 'work-pallet', x0 - 14, FLOOR - 18, 304, 36, (c) => {
    c.translate(14, 18); dot(c, 138, 8, 140, alpha(SHADOW, 0.3), 6);
    for (const k of [0, 1, 2]) rr(c, k * 126, -6, 26, 14, 4, '#B98A72'); rr(c, -6, -12, 288, 11, 5, fade(c, 0, -12, 0, -1, '#F0D2B0', '#D2A27C'));
  });
  boxes.forEach((p, i) => {
    const px = x0 + 26 + (i % perRow) * 56, y = FLOOR - 13 - Math.floor(i / perRow) * 53;
    dot(ctx, px, y, 20, alpha(SHADOW, 0.2), 3); drawProduct(ctx, p, px, y, 1.5);
  });
}

// The delivery note on its clipboard: each line, how many were ordered, and the answers.
function note(ctx, lines, flash) {
  // Left of the boss and his telling off, and above the tallest pile of boxes.
  const x = 512, y = 24, w = 252, h = 214;
  sprite(ctx, 'work-clipboard', x - 18, y - 24, w + 36, h + 48, (c) => {
    c.translate(18, 24);
    rr(c, -10, -4, w + 20, h + 20, 20, alpha(SHADOW, 0.32)); rr(c, -10, -10, w + 20, h + 20, 20, fade(c, 0, -10, w, h, '#E9BE97', '#C9936F'));
    rr(c, 0, 0, w, h, 13, fade(c, 0, 0, 0, h, '#FFFFFF', '#FFF6EC'));
    rr(c, w / 2 - 34, -18, 68, 20, 9, fade(c, 0, -18, 0, 2, '#F6DDA2', '#DDB25E')); dot(c, w / 2, -11, 4, '#FFF6DE');
  });
  write(ctx, 'What is missing?', x + 16, y + 28, { size: 15 });
  write(ctx, 'Count the boxes', x + w - 14, y + 27, { size: 11, weight: 500, colour: '#8A7BA0', align: 'right' });
  const rows = [...lines.map((l) => ({ label: nameOf(l.product), count: `×${l.ordered}`, product: l.product })), { label: 'Everything is here ✓' }];
  rows.forEach((r, i) => {
    const ry = y + 38 + i * 43, lit = flash?.answer === i;
    rr(ctx, x + 10, ry, w - 20, 37, 12, lit ? (flash.good ? '#CFF1DC' : '#FBD3D8') : '#FBEFF0');
    badge(ctx, x + 27, ry + 18, i + 1, 10, lit ? (flash.good ? GOOD : BAD) : '#F2B84B');
    if (r.product) drawProduct(ctx, r.product, x + 56, ry + 34, 0.78);
    write(ctx, r.label, x + (r.product ? 76 : 46), ry + 23, { size: i === ALL_HERE ? 14 : 12, most: r.product ? 128 : 180, colour: PLUM });
    if (r.count) write(ctx, r.count, x + w - 20, ry + 25, { size: 17, weight: 800, align: 'right' });
  });
}
