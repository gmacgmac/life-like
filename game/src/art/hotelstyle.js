// How each Stay Away hotel looks inside (D154): blue and white with shells by the sea, cosy with a
// fireplace in the town, warm stone in Italy, pink and gold in Paris, white with bright tiles in
// Spain. Its walls, its floor, its lamps and the things that stand about in every one.

import { SUNSET_TIME } from './sunset.js';
import { lampsLit, halo, flowerBed, leafBall, LOOK } from './scenery.js';
import { azulejos } from './spainhouses.js';
import { FLAGS } from './interior.js';
import { mildSeason } from '../engine/seasons.js';
import { tree, pumpkin } from './decorations.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter, grain } from './paint.js';

export const FLOOR = 452;
export const STYLE = {
  seaside: { wall: '#EFF7FD', accent: '#86B6E8', second: '#4F86C6', wood: '#E2C6A6', floor: ['#FBFDFF', '#CBE0F4'], rug: '#6FA4DC', trim: '#FFFFFF', sign: '#4672AE' },
  high: { wall: '#FBE7D0', accent: '#D98A7E', second: '#A8566A', wood: '#B98468', floor: ['#DDB08C', '#CD9C78'], rug: '#B85F72', trim: '#F3CF86', sign: '#A8566A' },
  italy: { wall: '#F8E3C6', accent: '#E3A27E', second: '#7FA98A', wood: '#C49070', floor: ['#E9B08C', '#DC9C7A'], rug: '#86AE8E', trim: '#FFF1DC', sign: '#6B9478' },
  france: { wall: '#FDE6EC', accent: '#F0A9C0', second: '#D98BB0', wood: '#EBC68E', floor: ['#FFF9F6', '#F6D3DC'], rug: '#E694B4', trim: '#F1CC83', sign: '#C9688F' },
  spain: { wall: '#FFFCF5', accent: '#F2BE66', second: '#5FA8D6', wood: '#C98F6C', floor: ['#EDA982', '#E09670'], rug: '#4FAFA6', trim: '#FFFFFF', sign: '#3F8FBE' },
};
export const GOLD = '#F3CF86';

// No snow falls in Italy or Spain, and in France it is always sunset.
export const airOf = (at, air) => ({ ...air, season: at === 'italy' || at === 'spain' ? mildSeason(air.season) : air.season, time: at === 'france' ? SUNSET_TIME : air.time });
export const eveningOf = (at, time) => lampsLit(at === 'france' ? SUNSET_TIME : time);

const shell = (c, x, y, r, colour) => {
  c.save(); c.translate(x, y); c.fillStyle = colour; c.beginPath(); c.moveTo(0, r * 0.75); c.quadraticCurveTo(-r * 1.25, r * 0.1, -r * 0.8, -r * 0.55); c.quadraticCurveTo(0, -r * 1.35, r * 0.8, -r * 0.55); c.quadraticCurveTo(r * 1.25, r * 0.1, 0, r * 0.75); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = Math.max(0.8, r * 0.12); c.lineCap = 'round'; for (const a of [-0.62, -0.3, 0, 0.3, 0.62]) { c.beginPath(); c.moveTo(0, r * 0.62); c.lineTo(Math.sin(a) * r * 1.1, -Math.cos(a) * r * 0.78); c.stroke(); } c.restore();
};
const diamond = (c, x, y, r, colour) => { c.fillStyle = colour; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y); c.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r); c.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y); c.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r); c.fill(); };

// What the wallpaper is made of, and the lower part of the wall, which is different in each.
const PAPER = {
  seaside(c, w, S) {
    for (let x = 0; x < w; x += 44) rr(c, x, 0, 22, 340, 0, alpha('#BFD9F2', 0.34));
    for (let row = 0; row < 7; row++) for (let x = 33 + (row % 2) * 44; x < w; x += 88) shell(c, x, 40 + row * 46, 7, alpha(S.accent, 0.42));
  },
  high(c, w, S) {
    for (let x = 0; x < w; x += 52) rr(c, x, 0, 26, 340, 0, alpha('#F2CDAE', 0.36));
    for (let row = 0; row < 8; row++) for (let x = 39 + (row % 2) * 52; x < w; x += 104) { for (const s of [-1, 1]) { c.fillStyle = alpha('#8FB08E', 0.5); c.beginPath(); c.ellipse(x + s * 6, 36 + row * 42, 6, 2.6, s * 0.7, 0, Math.PI * 2); c.fill(); } dot(c, x, 32 + row * 42, 4.4, alpha(S.accent, 0.62)); dot(c, x, 32 + row * 42, 1.8, '#FFE9B8'); }
  },
  italy(c, w) {
    const next = scatter(141);
    for (let row = 0; row < 12; row++) for (let x = -(row % 2) * 34; x < w; x += 68) if (next() < 0.62) rr(c, x + 2, row * 30 + 2, 63, 25, 7, next() < 0.5 ? alpha('#E9C49A', 0.26 + next() * 0.16) : alpha('#FFF8EA', 0.5));
  },
  france(c, w, S) {
    for (let row = 0; row < 10; row++) for (let x = 24 + (row % 2) * 24; x < w; x += 48) diamond(c, x, 26 + row * 33, 6, alpha(S.trim, 0.62));
    for (let x = 20; x < w; x += 190) { c.strokeStyle = alpha(S.trim, 0.9); c.lineWidth = 2.6; rr(c, x, 62, 170, 258, 16); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.4; rr(c, x + 5, 67, 160, 248, 12); c.stroke(); }
  },
  spain(c, w) {
    const next = scatter(142);
    for (let i = 0; i < w / 4; i++) dot(c, next() * w, next() * 300, 8 + next() * 26, alpha(next() < 0.5 ? '#F6E6D4' : '#FFFFFF', 0.4), 2 + next() * 4);
    azulejos(c, 0, 304, w, 34, 17);
  },
};
const DADO = {
  seaside(c, w, S) { for (let x = 0; x < w; x += 24) { rr(c, x + 1, 348, 22, 98, 5, alpha('#FFFFFF', 0.42)); rr(c, x - 0.8, 346, 1.6, 102, 0.8, alpha(S.second, 0.22)); } },
  high(c, w, S) { for (let x = 8; x < w; x += 84) { rr(c, x, 352, 72, 82, 9, alpha('#FFFFFF', 0.16)); rr(c, x + 7, 359, 58, 68, 7, fade(c, 0, 359, 0, 427, darker(S.wood, 0.08), lighter(S.wood, 0.16))); } },
  italy(c, w, S) { for (let x = 6; x < w; x += 96) { rr(c, x, 352, 86, 90, [40, 40, 4, 4], alpha('#FFFFFF', 0.34)); rr(c, x + 7, 359, 72, 83, [34, 34, 3, 3], alpha(S.accent, 0.3)); } },
  france(c, w, S) { for (let x = 10; x < w; x += 95) { rr(c, x, 352, 80, 82, 10, alpha('#FFFFFF', 0.4)); c.strokeStyle = alpha(S.trim, 0.95); c.lineWidth = 2; rr(c, x + 5, 357, 70, 72, 8); c.stroke(); diamond(c, x + 40, 393, 10, S.trim); } },
  spain(c, w) { azulejos(c, 0, 341, w, 108, 27); },
};
const DADO_COLOUR = { seaside: '#BBD6F0', high: '#C08C70', italy: '#F2CFA8', france: '#FAD3DE', spain: '#FFFFFF' };

// Walls and floor, `w` long, painted once. `rugs` are [x, half its width].
export function walls(ctx, at, w, height, rugs = [], kind = 'lobby') {
  const S = STYLE[at];
  sprite(ctx, `hotel-walls-${at}-${kind}`, 0, 0, w, height, (c) => {
    c.fillStyle = fade(c, 0, 0, 0, FLOOR, lighter(S.wall, 0.5), S.wall, darker(S.wall, 0.06)); c.fillRect(0, 0, w, FLOOR);
    PAPER[at](c, w, S);
    c.fillStyle = fade(c, 0, 336, 0, FLOOR, lighter(DADO_COLOUR[at], 0.3), DADO_COLOUR[at]); c.fillRect(0, 340, w, FLOOR - 340);
    DADO[at](c, w, S);
    rr(c, -8, 332, w + 16, 13, 6.5, fade(c, 0, 332, 0, 345, lighter(S.trim, 0.5), mix(S.trim, S.accent, 0.35))); rr(c, -8, FLOOR - 13, w + 16, 15, 5, fade(c, 0, FLOOR - 13, 0, FLOOR, lighter(S.trim, 0.5), mix(S.trim, S.accent, 0.4)));
    // A moulded ceiling edge.
    rr(c, -8, -10, w + 16, 28, 12, fade(c, 0, 0, 0, 18, '#FFFFFF', mix(S.trim, S.wall, 0.4))); rr(c, -8, 18, w + 16, 5, 2.5, alpha(S.accent, 0.5));
    floor(c, w, height, at, S);
    c.fillStyle = fade(c, 0, FLOOR, 0, FLOOR + 24, alpha(SHADOW, 0.28), alpha(SHADOW, 0)); c.fillRect(0, FLOOR, w, 24);
    for (const [x, half] of rugs) {
      dot(c, x, FLOOR + 47, half + 3, alpha(SHADOW, 0.2), 27); dot(c, x, FLOOR + 45, half, S.rug, 25); dot(c, x, FLOOR + 45, half - 11, lighter(S.rug, 0.45), 21); dot(c, x, FLOOR + 45, half - 19, S.rug, 18);
      c.strokeStyle = alpha(GOLD, 0.95); c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, FLOOR + 45, half - 30, 14, 0, 0, Math.PI * 2); c.stroke();
      for (let k = 0; k < 9; k++) diamond(c, x + (k - 4) * (half * 0.17), FLOOR + 45, k % 2 ? 4 : 6.5, k % 2 ? lighter(S.rug, 0.55) : GOLD);
    }
    grain(c, w, height, 143, 0.03);
  });
}
// Boards in the town, tiles everywhere else, wider the nearer they are.
function floor(c, w, height, at, S) {
  const [light, dark] = S.floor, next = scatter(144), deep = height - FLOOR;
  c.fillStyle = fade(c, 0, FLOOR, 0, height, darker(light, 0.06), light); c.fillRect(0, FLOOR, w, deep);
  if (at === 'high') {
    for (let row = 0; row < 5; row++) for (let x = -next() * 120; x < w;) { const long = 110 + next() * 130, y = FLOOR + row * 18; rr(c, x + 1, y + 1, long - 2, 16, 4, alpha(next() < 0.5 ? dark : '#F3CDA6', 0.3 + next() * 0.3)); x += long; }
    return;
  }
  for (let row = 0, y = FLOOR; y < height; row++) { const tall = 13 + row * 5, wide = 58; for (let k = -1; k * wide < w + wide; k++) if ((k + row) % 2 === 0) rr(c, k * wide + 1.5, y + 1.5, wide - 3, tall - 3, 5, alpha(dark, 0.72)); y += tall; }
  c.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = 60; x < w; x += 300) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x + 70, FLOOR); c.lineTo(x + 20, height); c.lineTo(x - 70, height); c.closePath(); c.fill(); }
}

// The room as the evening comes on: the whole of it a little lavender, and gold round every lamp.
export function lampLight(ctx, w, h, lamps, evening) {
  ctx.save();
  if (evening > 0) {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mix('#FFFFFF', '#C9B4DC', 0.6 * evening); ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, r = 300] of lamps) { halo(ctx, x, y, r, '#FFAE58', 0.55 * evening); halo(ctx, x, y, r * 0.14, '#FFE9B8', 0.85 * evening); }
  } else {
    ctx.globalCompositeOperation = 'screen'; for (const [x, y] of lamps) halo(ctx, x, y, 34, '#FFE9B8', 0.4);
  }
  ctx.restore();
}

// A chandelier: hoops of little lamps under a gold stem, with glass drops that catch the light.
export function chandelier(ctx, x, y, t, colour, size = 1) {
  sprite(ctx, `chandelier-${colour}-${size}`, x - 100 * size, 0, 200 * size, y + 30 * size, (c) => {
    c.translate(100 * size, y); c.scale(size, size);
    rr(c, -1.6, -y / size, 3.2, y / size - 34, 1.6, '#DDB56E'); ball(c, 0, -38, 9, GOLD); ball(c, 0, 2, 11, GOLD, 9);
    c.lineCap = 'round'; c.strokeStyle = '#E3BA72'; c.lineWidth = 4;
    for (const [span, dy, n] of [[84, -2, 6], [48, -26, 3]]) for (let k = 0; k < n; k++) {
      const ax = -span + (2 * span * k) / (n - 1); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(ax * 0.55, dy + 22, ax, dy); c.stroke();
      rr(c, ax - 8, dy - 4, 16, 6, 3, GOLD); c.fillStyle = fade(c, 0, dy - 25, 0, dy - 3, '#FFFDF4', '#FFE3A6'); c.beginPath(); c.moveTo(ax - 5, dy - 24); c.lineTo(ax + 5, dy - 24); c.quadraticCurveTo(ax + 11, dy - 12, ax + 11, dy - 4); c.lineTo(ax - 11, dy - 4); c.quadraticCurveTo(ax - 11, dy - 12, ax - 5, dy - 24); c.fill();
    }
  });
  for (let k = -6; k <= 6; k++) {
    const cx = x + k * 12 * size, top = y + (10 + (6 - Math.abs(k)) * 3) * size, on = 0.5 + 0.5 * Math.sin(t * 2.2 + k * 1.7);
    ball(ctx, cx, top, 3 * size, mix(colour, '#FFFFFF', 0.5)); dot(ctx, cx, top + 7 * size, 2.4 * size, mix(colour, '#FFFFFF', 0.45 + on * 0.5), 4.4 * size);
  }
}

// An armchair or a sofa in two halves, so whoever sits in it goes between them.
export function seatBack(ctx, x, wide, colour) {
  sprite(ctx, `seat-back-${wide}-${colour}`, x - wide / 2 - 22, FLOOR - 124, wide + 44, 128, (c) => {
    c.translate(wide / 2 + 22, 124); dot(c, 0, 0, wide / 2 + 14, alpha(SHADOW, 0.26), 6);
    rr(c, -wide / 2, -118, wide, 104, 26, fade(c, 0, -118, 0, -20, lighter(colour, 0.35), colour, darker(colour, 0.12)));
    for (let k = 0, n = Math.max(2, Math.round(wide / 40)); k < n; k++) dot(c, -wide / 2 + ((k + 0.5) * wide) / n, -76, 3.4, alpha(darker(colour, 0.5), 0.4));
  });
}
export function seatFront(ctx, x, wide, colour) {
  sprite(ctx, `seat-front-${wide}-${colour}`, x - wide / 2 - 24, FLOOR - 74, wide + 48, 90, (c) => {
    c.translate(wide / 2 + 24, 74);
    for (const s of [-1, 1]) rr(c, s * (wide / 2 - 4) - 5, -8, 10, 18, 4, '#A8785C');
    rr(c, -wide / 2 - 2, -42, wide + 4, 42, 12, fade(c, 0, -42, 0, 0, colour, darker(colour, 0.18))); rr(c, -wide / 2 + 8, -46, wide - 16, 20, 10, fade(c, 0, -46, 0, -26, lighter(colour, 0.5), lighter(colour, 0.15)));
    for (const s of [-1, 1]) rr(c, s * (wide / 2 + 4) - 13, -66, 26, 68, 13, fade(c, s * (wide / 2 + 4) - 13, 0, s * (wide / 2 + 4) + 13, 0, lighter(colour, 0.35), colour, darker(colour, 0.14)));
  });
}

// A tall plant in a pot of the hotel's own colours.
export function plant(ctx, x, at) {
  const S = STYLE[at];
  sprite(ctx, `hotel-plant-${at}`, x - 46, FLOOR - 142, 92, 148, (c) => {
    c.translate(46, 142); dot(c, 0, 1, 27, alpha(SHADOW, 0.28), 5);
    for (const [a, long] of [[-0.95, 70], [0.95, 68], [-0.55, 92], [0.6, 88], [-0.2, 102], [0.22, 98]]) { c.save(); c.translate(0, -36); c.rotate(a); c.fillStyle = fade(c, -10, 0, 10, 0, '#A8DBA6', '#74B489'); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-17, -long * 0.4, -12, -long * 0.85, 0, -long); c.bezierCurveTo(12, -long * 0.85, 17, -long * 0.4, 0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, -long * 0.86); c.stroke(); c.restore(); }
    c.fillStyle = fade(c, -24, 0, 24, 0, lighter(S.accent, 0.4), S.accent, darker(S.accent, 0.2)); c.beginPath(); c.moveTo(-23, -38); c.lineTo(23, -38); c.quadraticCurveTo(22, 0, 14, 0); c.lineTo(-14, 0); c.quadraticCurveTo(-22, 0, -23, -38); c.fill(); rr(c, -26, -43, 52, 10, 5, lighter(S.accent, 0.6));
    if (at === 'seaside') shell(c, 0, -18, 9, '#FFFFFF'); else if (at === 'spain') azulejos(c, -13, -27, 26, 13, 13); else diamond(c, 0, -19, 8, GOLD);
  });
}

// What stands by the door for the time of year: a Christmas tree with presents, tulips in spring,
// sunflowers in summer, pumpkins and russet leaves in autumn.
export function seasonCorner(ctx, x, season, t, at) {
  if (season === 'winter') { ctx.save(); ctx.translate(x, FLOOR); ctx.scale(0.84, 0.84); tree(ctx, 0, 0, t); ctx.restore(); return; }
  const S = STYLE[at];
  sprite(ctx, `hotel-season-${at}-${season}`, x - 60, FLOOR - 176, 120, 184, (c) => {
    c.translate(60, 176); const next = scatter(146); dot(c, 0, 2, 44, alpha(SHADOW, 0.26), 6);
    const stems = Array.from({ length: 13 }, (_, i) => [(i - 6) * 6.6 + next() * 5, 92 + Math.sin((i / 12) * Math.PI) * 48 + next() * 14]);
    for (const [px, tall] of stems) { c.strokeStyle = season === 'autumn' ? '#B98A62' : '#83BB85'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(px * 0.24, -50); c.quadraticCurveTo(px * 0.4, -tall * 0.7, px, -tall); c.stroke(); }
    for (const [i, [px, tall]] of stems.entries()) {
      if (season === 'spring') { const colour = ['#F59DB8', '#FFD766', '#C3A8EE', '#FF9F8E'][i % 4]; c.fillStyle = fade(c, px - 7, 0, px + 7, 0, lighter(colour, 0.35), colour); c.beginPath(); c.moveTo(px - 8, -tall - 9); c.lineTo(px - 4, -tall - 4); c.lineTo(px, -tall - 12); c.lineTo(px + 4, -tall - 4); c.lineTo(px + 8, -tall - 9); c.quadraticCurveTo(px + 9, -tall + 8, px, -tall + 9); c.quadraticCurveTo(px - 9, -tall + 8, px - 8, -tall - 9); c.fill(); }
      else if (season === 'summer') { if (i % 2) continue; for (let k = 0; k < 12; k++) dot(c, px + Math.cos(k * 0.524) * 11, -tall + Math.sin(k * 0.524) * 11, 4.8, k % 2 ? '#FFD04D' : '#FFDE7A'); dot(c, px, -tall, 7.5, '#A9785C'); dot(c, px - 2, -tall - 2, 3, '#C79A78'); }
      else leafBall(c, px, -tall, 10, ['#D98A6A', '#F0A04B', '#FBCB6B'], next, 10);
    }
    c.fillStyle = fade(c, -26, 0, 26, 0, lighter(S.second, 0.5), S.second, darker(S.second, 0.18)); c.beginPath(); c.moveTo(-15, -62); c.lineTo(15, -62); c.bezierCurveTo(11, -48, 30, -40, 27, -18); c.quadraticCurveTo(24, 0, 12, 0); c.lineTo(-12, 0); c.quadraticCurveTo(-24, 0, -27, -18); c.bezierCurveTo(-30, -40, -11, -48, -15, -62); c.fill(); rr(c, -18, -67, 36, 8, 4, lighter(S.second, 0.6)); rr(c, -26, -27, 52, 6, 3, alpha('#FFFFFF', 0.55));
    if (season === 'autumn') { for (const [px, r] of [[-38, 15], [38, 12]]) { c.save(); c.translate(px, 0); pumpkin(c, r); c.restore(); } }
  });
}
// Paper flags hung along the top of the wall, in the season's colours.
export function flags(ctx, from, to, y, season, t) {
  const n = Math.round((to - from) / 27), at = (i) => [from + ((to - from) * i) / n, y + Math.sin(((i % 7) / 7) * Math.PI) * 14];
  for (let i = 0; i < n; i++) { const [ax, ay] = at(i), [bx, by] = at(i + 1), mid = (ax + bx) / 2 + Math.sin(t * 0.9 + i) * 0.8; ctx.strokeStyle = '#D9CFE4'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.fillStyle = FLAGS[season][i % 3]; ctx.beginPath(); ctx.moveTo(ax + 3, ay); ctx.lineTo(bx - 3, by); ctx.quadraticCurveTo(mid + 5, ay + 17, mid, ay + 23); ctx.quadraticCurveTo(mid - 5, ay + 17, ax + 3, ay); ctx.fill(); }
}
// The bright bed of flowers in a trough, for a sill or a garden.
export const trough = (ctx, x, w, season, colour) => sprite(ctx, `trough-${w}-${season}-${colour}`, x - w / 2 - 10, FLOOR - 74, w + 20, 82, (c) => {
  c.translate(w / 2 + 10, 74); dot(c, 0, 1, w / 2 + 4, alpha(SHADOW, 0.26), 6); flowerBed(c, -w / 2 + 6, -24, w - 12, season, 147); if (LOOK[season].snow) for (let k = 0; k * 16 < w - 20; k++) dot(c, -w / 2 + 14 + k * 16, -28, 11, '#FFFFFF', 5);
  rr(c, -w / 2, -27, w, 27, 9, fade(c, 0, -27, 0, 0, lighter(colour, 0.35), colour)); for (let k = 0; k * 22 < w - 24; k++) dot(c, -w / 2 + 18 + k * 22, -13, 4, 'rgba(255,255,255,0.5)');
});
export { shell, diamond };
