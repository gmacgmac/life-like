// Inside the Big Home Shop (D146): one long hall of three rooms set out like a real home, each
// thing in its place with its price on it. Drawing only: buying is in engine/scenes/homeshop.js.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite, scatter, grain } from './paint.js';
import { signBoard } from './sign.js';
import { halo, lampsLit, leafBall } from './scenery.js';
import { drawThing } from './furniture.js';
import { bed, FLAGS } from './interior.js';
import { star } from './decorations.js';

const FLOOR = 440, HIGH = 540, WOOD = '#D9A982';
export const HOME_SHOP = { width: 2720, floor: FLOOR, doorX: 112, tillX: 236 };
// Where each thing stands or hangs, and how high its price tag is.
export const SHOP_SPOTS = [
  { id: 'rug', x: 424, y: 466, tag: 368 }, { id: 'armchair', x: 608, y: 438, tag: 286 }, { id: 'beanbag', x: 772, y: 438, tag: 322 }, { id: 'quilt', x: 974, y: 438, tag: 296 },
  { id: 'tv', x: 1250, y: 438, tag: 262 }, { id: 'music', x: 1430, y: 438, tag: 268 }, { id: 'dollshouse', x: 1594, y: 438, tag: 276 }, { id: 'train', x: 1800, y: 420, tag: 298 },
  { id: 'picture', x: 2086, y: 222, tag: 148 }, { id: 'poster', x: 2236, y: 222, tag: 142 }, { id: 'lights', x: 2410, y: 206, tag: 146 }, { id: 'lamp', x: 2600, y: 438, tag: 270 },
];
const HALLS = [
  { id: 'hall', x: 0, w: 312, wall: '#FFF3E0', trim: '#C9BDEE', floor: ['#E9CDB0', '#F6E2C6'] },
  { id: 'comfy', x: 312, w: 828, wall: '#FFE6DF', trim: '#F4A7B8', floor: ['#D3A07C', '#EBC19A'], sign: 'COMFY THINGS' },
  { id: 'fun', x: 1140, w: 820, wall: '#DDF0FA', trim: '#8FC7E0', floor: ['#BFDDEB', '#E6F3F6'], sign: 'FUN THINGS' },
  { id: 'pretty', x: 1960, w: 760, wall: '#EFE8FB', trim: '#B9A6E8', floor: ['#D9C9EC', '#F3E8F6'], sign: 'PRETTY THINGS' },
];

// Each room has its own wallpaper: hearts, clouds and stars, or flowers.
function pattern(c, id, x, y, next) {
  c.save(); c.translate(x, y);
  if (id === 'comfy') { c.fillStyle = 'rgba(244,150,170,0.34)'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-11, -1, -5, -9, 0, -3); c.bezierCurveTo(5, -9, 11, -1, 0, 6); c.fill(); }
  else if (id === 'fun') { if (next() < 0.5) star(c, 0, 0, 4.6, 'rgba(255,214,110,0.6)'); else for (const [dx, r] of [[-7, 4.4], [0, 6.6], [7, 4.4]]) dot(c, dx, 0, r, 'rgba(255,255,255,0.75)'); }
  else if (id === 'pretty') { for (let k = 0; k < 5; k++) dot(c, Math.cos(k * 1.257) * 4, Math.sin(k * 1.257) * 4, 3, 'rgba(185,166,232,0.4)'); dot(c, 0, 0, 2, 'rgba(255,226,140,0.9)'); }
  else dot(c, 0, 0, 2.6, 'rgba(201,189,238,0.5)');
  c.restore();
}
function hall(c, { id, w, wall, trim, floor }) {
  const next = scatter(id.length * 37);
  c.fillStyle = fade(c, 0, 0, 0, FLOOR, lighter(wall, 0.5), wall, darker(wall, 0.07)); c.fillRect(0, 0, w, FLOOR);
  for (let row = 0; row < 8; row++) for (let x = 24 + (row % 2) * 30; x < w; x += 60) pattern(c, id, x, 78 + row * 36, next);
  // A high white ceiling with a moulded edge.
  c.fillStyle = fade(c, 0, 0, 0, 34, '#FFFFFF', lighter(trim, 0.7)); c.fillRect(0, 0, w, 34); rr(c, 0, 32, w, 8, 0, lighter(trim, 0.35)); rr(c, 0, 39, w, 5, 0, alpha(SHADOW, 0.12));
  // Panels along the bottom.
  c.fillStyle = fade(c, 0, 352, 0, FLOOR, lighter(trim, 0.52), lighter(trim, 0.3)); c.fillRect(0, 352, w, FLOOR - 352);
  for (let x = 6; x < w - 30; x += 68) { rr(c, x, 366, 58, 54, 7, 'rgba(255,255,255,0.26)'); }
  rr(c, 0, 347, w, 9, 0, '#FFFFFF'); rr(c, 0, FLOOR - 11, w, 12, 0, '#FFFFFF');
  c.fillStyle = fade(c, 0, FLOOR, 0, HIGH, ...floor); c.fillRect(0, FLOOR, w, HIGH - FLOOR);
  if (id === 'fun') for (let row = 0; row < 5; row++) for (let k = 0; k < w / 41; k++) { if ((row + k) % 2) rr(c, k * 41, FLOOR + row * 20, 41, 20, 0, 'rgba(255,255,255,0.4)'); }
  else for (let row = 0; row < 5; row++) for (let x = -next() * 100; x < w;) { const long = 100 + next() * 110; rr(c, x + 1, FLOOR + row * 20 + 1, long - 2, 18, 4, next() < 0.5 ? 'rgba(255,250,235,0.22)' : alpha(SHADOW, 0.07)); x += long; }
  c.fillStyle = fade(c, 0, FLOOR, 0, FLOOR + 20, alpha(SHADOW, 0.24), alpha(SHADOW, 0)); c.fillRect(0, FLOOR, w, 20);
  PROPS[id](c, trim, next);
  grain(c, w, HIGH, id.length, 0.025);
}

const shelf = (c, x, y, w) => { rr(c, x, y, w, 8, 4, fade(c, 0, y, 0, y + 8, '#EBC4A0', '#C99878')); rr(c, x + 6, y + 8, w - 12, 4, 2, alpha(SHADOW, 0.16)); };
const plant = (c, x, y, s) => {
  c.save(); c.translate(x, y); c.scale(s, s);
  dot(c, 0, 0, 26, alpha(SHADOW, 0.25), 5);
  leafBall(c, 0, -72, 32, ['#7DB88C', '#9CCF9A', '#CDEBB4'], scatter(97), 60); rr(c, -2.5, -46, 5, 20, 2, '#A97C66');
  c.fillStyle = fade(c, -20, 0, 20, 0, '#FFF3E4', '#E3BFB4'); c.beginPath(); c.moveTo(-20, -30); c.lineTo(20, -30); c.lineTo(14, 0); c.lineTo(-14, 0); c.closePath(); c.fill(); rr(c, -23, -35, 46, 9, 4.5, '#FFFFFF');
  c.restore();
};
// What each room has round its things, painted on the wall behind them. x is from the room's edge.
const PROPS = {
  hall(c) {
    // The doors to the street: tall and round-topped, with daylight behind them.
    rr(c, 44, 172, 136, 270, [68, 68, 4, 4], '#FFFFFF');
    for (const x of [54, 114]) rr(c, x, 184, 56, 256, x < 100 ? [54, 4, 3, 3] : [4, 54, 3, 3], fade(c, 0, 184, 0, 440, '#BFE3F5', '#E6F4E4', '#D8D2E6'));
    for (const x of [104, 116]) rr(c, x, 306, 4, 46, 2, '#F6CF7A');
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(74, 200); c.lineTo(92, 190); c.lineTo(68, 436); c.lineTo(56, 436); c.closePath(); c.fill();
    rr(c, 52, 446, 122, 13, 6, '#B9A6E8'); rr(c, 60, 449, 106, 7, 3, lighter('#B9A6E8', 0.4));
  },
  comfy(c) {
    // Wool and folded blankets on the shelves, and a round mirror.
    shelf(c, 60, 236, 150);
    for (const [k, colour] of ['#F4A7B8', '#A9DDB4', '#FFD98A', '#C9BDEE', '#8FD0E8'].entries()) { ball(c, 78 + k * 28, 222, 13, colour); for (const s of [-1, 1]) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.arc(78 + k * 28 + s * 5, 222, 11, s < 0 ? -0.8 : 2.3, s < 0 ? 0.8 : 3.9); c.stroke(); } }
    shelf(c, 410, 252, 150);
    for (const [k, colour] of ['#F6C9A0', '#B9E0D4', '#F4A7B8'].entries()) for (let i = 0; i < 3 - (k % 2); i++) rr(c, 420 + k * 46, 240 - i * 12, 40, 12, 5, i % 2 ? lighter(colour, 0.4) : colour);
    dot(c, 295, 190, 34, '#FFFFFF'); dot(c, 295, 190, 28, fade(c, 270, 165, 320, 215, '#DDF1FA', '#B9DCEE')); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(286, 180, 5, 15, 0.7, 0, 7); c.fill();
    plant(c, 372, 436, 0.9);
  },
  fun(c) {
    shelf(c, 210, 226, 190);
    // Building blocks, a stacking ring and a ball.
    for (const [x, y, colour, letter] of [[222, 226, '#EE8F9E', 'F'], [250, 226, '#8FC7E0', 'U'], [278, 226, '#FFD07A', 'N']]) { rr(c, x, y - 24, 24, 24, 5, colour); rr(c, x + 4, y - 20, 16, 16, 3, '#FFF6E8'); c.fillStyle = darker(colour, 0.3); c.font = "700 14px ui-rounded, 'Arial Rounded MT Bold', sans-serif"; c.textAlign = 'center'; c.fillText(letter, x + 12, y - 7); }
    for (const [k, colour] of ['#8CC99A', '#FFD07A', '#F2A07E', '#EE8F9E'].entries()) rr(c, 322 + k * 2.6, 218 - k * 8, 34 - k * 5.2, 8, 4, colour);
    ball(c, 382, 214, 12, '#8FD0E8'); dot(c, 379, 211, 4, 'rgba(255,255,255,0.6)');
    // A kite flying up the wall by the train set.
    c.save(); c.translate(560, 178); c.rotate(0.5); for (const [a, colour] of [[0, '#F4A7B8'], [1, '#FFD98A'], [2, '#A9DDB4'], [3, '#C9BDEE']]) { c.fillStyle = colour; c.beginPath(); c.moveTo(0, 0); c.lineTo(...[[0, -34], [24, 0], [0, 44], [-24, 0]][a]); c.lineTo(...[[24, 0], [0, 44], [-24, 0], [0, -34]][a]); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = '#B9A6C8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(540, 216); c.bezierCurveTo(500, 260, 590, 280, 545, 330); c.stroke(); for (const [x, y] of [[531, 238], [558, 274], [562, 304]]) for (const s of [-1, 1]) { c.fillStyle = '#EE8F9E'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 9, y - 5); c.lineTo(x + s * 9, y + 5); c.closePath(); c.fill(); }
    // The train set stands on a low table, so you can see over it.
    rr(c, 556, 418, 208, 10, 5, lighter(WOOD, 0.3)); for (const x of [570, 742]) rr(c, x, 426, 9, 16, 4, WOOD);
  },
  pretty(c, trim) {
    plant(c, 56, 436, 0.85);
    // A long low bench to sit and look at the pictures from.
    dot(c, 200, 441, 92, alpha(SHADOW, 0.22), 6); for (const x of [126, 266]) rr(c, x, 414, 8, 27, 4, WOOD); rr(c, 112, 396, 176, 21, 10, fade(c, 0, 396, 0, 417, lighter(trim, 0.4), trim));
    shelf(c, 356, 344, 186);
    for (const [k, [colour, h]] of [['#F4A7B8', 34], ['#A9DDB4', 24], ['#FFD98A', 40], ['#8FD0E8', 28], ['#F2A07E', 34]].entries()) { const x = 378 + k * 34; rr(c, x - 8, 344 - h, 16, h, [6, 6, 8, 8], fade(c, x - 8, 0, x + 8, 0, lighter(colour, 0.5), colour)); rr(c, x - 5, 340 - h, 10, 6, 3, lighter(colour, 0.3)); if (k % 2 === 0) for (const s of [-1, 0, 1]) dot(c, x + s * 5, 337 - h - (s ? 0 : 5), 4.4, s ? '#FFFFFF' : '#FFE08A'); }
    plant(c, 716, 436, 1.05);
  },
};

// Slim cream pillars and an arch between one room and the next.
const pillar = (ctx, x) => sprite(ctx, 'home-shop-pillar', x - 24, 0, 48, 452, (c) => {
  rr(c, 11, 0, 30, 440, 0, alpha(SHADOW, 0.16)); rr(c, 8, 0, 28, 440, 0, fade(c, 8, 0, 36, 0, '#FFFFFF', '#FFF6EC', '#E6D8E6'));
  rr(c, 1, 40, 42, 12, 6, '#FFFFFF'); rr(c, 1, 420, 42, 24, 6, fade(c, 0, 420, 0, 444, '#FFFFFF', '#E9DCEA'));
});

function till(ctx, x) {
  sprite(ctx, 'home-shop-till', x - 62, FLOOR - 112, 124, 122, (c) => {
    c.translate(62, 112);
    dot(c, 0, 2, 56, alpha(SHADOW, 0.26), 6);
    rr(c, -50, -62, 100, 64, 10, fade(c, 0, -62, 0, 2, '#DDD2F4', '#B9A6E8')); rr(c, -55, -70, 110, 13, 6, '#FFFFFF');
    for (const px of [-28, 0, 28]) star(c, px, -28, 7, '#FFF6D8');
    rr(c, 8, -96, 34, 26, 6, '#8C82A8'); rr(c, 12, -92, 26, 12, 3, '#CDEBD6'); for (let k = 0; k < 4; k++) dot(c, 15 + k * 6.6, -75, 1.8, '#FFFFFF');
    rr(c, -40, -78, 22, 8, 3, '#F4A7B8'); rr(c, -36, -84, 14, 6, 2, '#FFD98A');
  });
}

const LIGHTS = [180, 470, 740, 980, 1290, 1540, 1810, 2110, 2340, 2600];
// `items` are the things for sale with whether you own them; `people` draws who else is here, and
// `you` draws you, in front of it all.
export function drawHomeShop(ctx, view, { t, time, season, items, near, people, you }) {
  const cam = view.camera, on = (x, room) => x > cam - room && x < cam + view.width + room, evening = lampsLit(time);
  for (const h of HALLS) if (h.x < cam + view.width && h.x + h.w > cam) sprite(ctx, `home-shop-${h.id}`, h.x - cam, 0, h.w, HIGH, (c) => hall(c, h), 2);
  // Paper flags in the season's colours, all the way down the shop.
  for (let i = Math.floor(cam / 30) - 1; i * 30 < cam + view.width; i++) {
    const x = i * 30 - cam, y = 46 + Math.abs(Math.sin((i / 9) * Math.PI)) * 13; ctx.fillStyle = FLAGS[season][((i % 3) + 3) % 3];
    ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + 28, y); ctx.lineTo(x + 15 + Math.sin(t + i), y + 20); ctx.closePath(); ctx.fill();
  }
  for (const h of HALLS) if (h.sign && on(h.x + h.w / 2, 240)) signBoard(ctx, h.x + h.w / 2 - cam, 84, h.sign, { h: 40, size: 21, colour: h.trim, hang: 36 });
  for (const h of HALLS.slice(1)) if (on(h.x, 40)) pillar(ctx, h.x - cam);
  for (const s of SHOP_SPOTS) {
    if (!on(s.x, 260)) continue;
    const x = s.x - cam, it = items[s.id];
    if (s.id === 'quilt') bed(ctx, x, 'caravan', true); else drawThing(ctx, s.id, x, s.y, { t, on: true, evening: Math.max(0.35, evening) });
    const words = { out: 'YOURS ✓', box: 'YOURS ✓', coming: 'COMING!' }[it.status] ?? it.price;
    const bob = near === s.id ? Math.sin(t * 5) * 2.5 : 0;
    signBoard(ctx, x, s.tag + bob, words, { h: 24, size: 13.5, colour: it.status !== 'none' ? '#A9DDB4' : near === s.id ? '#FFD36E' : '#FFF6E8' });
  }
  for (const x of LIGHTS) if (on(x, 200)) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, x - cam, 74, 150, '#FFDDA0', 0.2 + evening * 0.24); ctx.restore();
    rr(ctx, x - cam - 1, 34, 2, 26, 1, '#B9A9BE'); ball(ctx, x - cam, 72, 14, '#FFF3CF');
  }
  if (on(HOME_SHOP.tillX, 100)) { people('till', HOME_SHOP.tillX - 14 - cam); till(ctx, HOME_SHOP.tillX - cam); }
  people('shoppers');
  you();
}
