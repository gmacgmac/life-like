// Inside your home (D144): a cosy room whose windows look out on where the home is, in the season
// and the light of the day. A caravan is cream and pink; a mobile home (D133) has a wider window
// and its own colour. Drawing only: what each thing does is in engine/home.js.

import { drawItalianHills } from './italyhills.js';
import { mildSeason } from '../engine/seasons.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter, grain } from './paint.js';
import { LOOK, drawSky, drawFar, drawHills, drawWeather, lightAtTime, lampsLit, leafBall, flowerBed, halo } from './scenery.js';
import { drawParkland } from './parkland.js';
import { drawSea, drawSand } from './coast.js';
import { drawSpanishHills } from './spaincoast.js';
import { SUNSET, drawPlains, drawSunset, sunsetLight } from './sunset.js';
import { pumpkin, star } from './decorations.js';
import { drawWardrobe } from './clothes.js';

const FLOOR = 440, WOOD = '#D9A982';
const NIGHT = '#37326E', DARKEST = 0.76;   // asleep, the room is deep blue, never black
const THEMES = {
  caravan: { wall: '#FFF6E8', accent: '#F0A6BC', door: '#8CCBB8' },
  'mobile-street': { wall: '#F3F6FB', accent: '#9DBFEA', door: '#F2B28C' },
  'mobile-sea': { wall: '#F0F9F6', accent: '#86CFCB', door: '#F4A7A0' },
  'mobile-italy': { wall: '#FFF4E4', accent: '#F2B08E', door: '#9CC79A' },
  'mobile-france': { wall: '#F8F3FC', accent: '#BDA9E8', door: '#F5CB7A' },
  'mobile-spain': { wall: '#FFF8E4', accent: '#F5CB6E', door: '#86C4DC' },
};
// The windows of the hotels (D154) hang their own curtains over the view of the same place.
const HOTEL_WINDOWS = {
  seaside: { accent: '#8DB9E8', view: 'mobile-sea' }, high: { accent: '#D98A7E', view: 'mobile-street' }, italy: { accent: '#E3A27E', view: 'mobile-italy' },
  france: { accent: '#F0A9C0', view: 'mobile-france' }, spain: { accent: '#F2BE66', view: 'mobile-spain' },
};
for (const [at, { accent }] of Object.entries(HOTEL_WINDOWS)) THEMES[`hotel-${at}`] = { accent };
const themeOf = (home) => THEMES[home] ?? THEMES.caravan;

// The windows. `down` slides the view behind the glass, so each shows a good piece of it.
const BED_WINDOW = { id: 'bed', x: 66, y: 150, w: 210, h: 150, r: 24, down: 136 };
const KITCHEN = { id: 'kitchen', x: 626, y: 104, w: 104, h: 96, r: 24, down: 48 };
const WIDE_KITCHEN = { id: 'wide', x: 622, y: 66, w: 200, h: 132, r: 24, down: 44 };
// Along the empty part of a long room (D148), one kind of window again and again. Each looks out on
// a piece of the view past the sun, the moon and the cliffs, so there is only ever one of those.
const MORE = { id: 'more', y: 104, w: 200, h: 150, r: 24, down: 82 }, MORE_FROM = 1130, MORE_APART = 460;
const windowsOf = (home, room) => {
  const list = [BED_WINDOW, home === 'caravan' ? KITCHEN : WIDE_KITCHEN];
  for (let x = MORE_FROM, i = 0; x + MORE.w < room.width - 40; x += MORE_APART, i++) list.push({ ...MORE, x, slide: x - (1230 + (i % 2) * 470) * FAR });
  return list.filter((win) => near(room, win.x + win.w / 2, win.w / 2 + 60));
};
// Whether something this far from `x` shows on the screen.
const near = (room, x, reach) => x + reach > (room.camera ?? 0) && x - reach < (room.camera ?? 0) + (room.seen ?? room.width);

const WARM = ['mobile-italy', 'mobile-spain'];   // no snow falls there

// What is outside, drawn small and far away. Both windows share one long view, so the sun and
// the moon are only ever in one of them.
const FAR = 0.42, SLIDE = -82, VIEW = { width: 2200, height: 560, camera: 0 };
function outside(ctx, win, home, { season: real, time, shower, t }) {
  const season = WARM.includes(home) ? mildSeason(real) : real;
  const air = { season, time, shower, t }, L = LOOK[season], slide = win.slide ?? SLIDE;
  ctx.save();
  rr(ctx, win.x, win.y, win.w, win.h, win.r); ctx.clip();
  ctx.translate(slide, win.down); ctx.scale(FAR, FAR);
  // In France it is always sunset, with the sun where the window by the bed can see it.
  const france = home === 'mobile-france';
  if (france) drawSunset(ctx, VIEW, { season, t, sunX: 640 }); else drawSky(ctx, VIEW, 412, air);
  if (home === 'mobile-sea' || home === 'mobile-spain') { drawSea(ctx, VIEW, air, home === 'mobile-spain' ? drawSpanishHills : undefined); drawSand(ctx, VIEW, 452, air); }
  else if (home === 'caravan') drawParkland(ctx, VIEW, 452, air);
  else if (france) {
    drawPlains(ctx, VIEW, 452, season);
    for (let row = 0; row < 4; row++) for (let x = 300; x < VIEW.width; x += 26 + row * 5) dot(ctx, x + row * 9, 382 + row * 11, 13 + row * 3, L.snow ? ['#D8D0EE', '#FFFFFF'][row % 2] : row % 2 ? '#B9A0E6' : '#A58AD6', 5 + row * 1.6);
  }
  else {
    if (home === 'mobile-street') drawFar(ctx, VIEW, 372, season); else if (home === 'mobile-italy') drawItalianHills(ctx, VIEW, 400, season); else drawHills(ctx, VIEW, 400, season);
    ctx.fillStyle = fade(ctx, 0, 340, 0, 452, lighter(L.grass, 0.2), darker(L.grass, 0.06)); ctx.fillRect(0, home === 'mobile-street' ? 366 : 344, VIEW.width, 200);
  }
  ctx.save(); ctx.translate((win.x - slide) / FAR, 0); drawWeather(ctx, { width: win.w / FAR, height: 460, camera: 0 }, air); ctx.restore();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = france ? sunsetLight(season) : lightAtTime(time).light; ctx.fillRect(0, -400, VIEW.width, 1200);
  ctx.restore();
}

// The frame, its curtains and what stands on the sill. `night` paints them as the dark room
// makes them look, so they can fade with it while the sky behind the glass stays clear.
function nightfall(c, w, h) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = alpha(NIGHT, DARKEST); c.fillRect(0, 0, w, h); }
function windowFrame(ctx, win, home, season, night) {
  const { accent } = themeOf(home), { x, y, w, h, r } = win;
  sprite(ctx, `window-${win.id}-${home}-${season}-${night}`, x - 34, y - 26, w + 68, h + 50, (c) => {
    c.translate(34 - x, 26 - y);
    const white = '#FFFFFF', cloth = lighter(accent, 0.35), fold = accent;
    c.strokeStyle = '#E4D3DC'; c.lineWidth = 13; rr(c, x - 3, y - 2, w + 6, h + 6, r + 3); c.stroke();
    c.strokeStyle = white; c.lineWidth = 9; rr(c, x - 3, y - 3, w + 6, h + 6, r + 3); c.stroke();
    const panes = w > 150 ? 3 : 2; for (let i = 1; i < panes; i++) rr(c, x + (w * i) / panes - 2.5, y, 5, h, 2, white);
    if (!night) { c.save(); rr(c, x, y, w, h, r); c.clip(); c.fillStyle = 'rgba(255,255,255,0.13)'; for (const f of [0.3, 0.42]) { c.beginPath(); c.moveTo(x + w * f, y); c.lineTo(x + w * f + 13, y); c.lineTo(x + w * f - 34, y + h); c.lineTo(x + w * f - 47, y + h); c.closePath(); c.fill(); } c.restore(); }
    // Curtains tied back at each side, on a wooden rail with a frill.
    for (const s of [-1, 1]) {
      const e = s < 0 ? x - 15 : x + w + 15, wide = Math.min(56, w * 0.27), d = -s, tie = y + h * 0.62;
      c.fillStyle = fade(c, e, 0, e + d * wide, 0, fold, cloth); c.beginPath(); c.moveTo(e, y - 12); c.lineTo(e + d * wide, y - 12); c.quadraticCurveTo(e + d * wide * 0.9, tie - 14, e + d * 15, tie); c.quadraticCurveTo(e + d * wide * 0.52, y + h * 0.8, e + d * wide * 0.5, y + h + 9); c.lineTo(e - d * 2, y + h + 9); c.closePath(); c.fill();
      c.strokeStyle = alpha(fold, 0.7); c.lineWidth = 2; for (const k of [0.28, 0.55, 0.8]) { c.beginPath(); c.moveTo(e + d * wide * k, y - 6); c.quadraticCurveTo(e + d * wide * k * 0.9, tie - 22, e + d * (5 + k * 8), tie - 3); c.stroke(); }
      rr(c, Math.min(e - d, e + d * 17), tie - 4, 18, 7, 3.5, white);
    }
    rr(c, x - 27, y - 18, w + 54, 6, 3, WOOD); for (const s of [x - 28, x + w + 28]) ball(c, s, y - 15, 5.5, WOOD);
    for (let k = 0, n = Math.round((w + 32) / 15); k < n; k++) { const step = (w + 32) / n; c.fillStyle = k % 2 ? cloth : fold; c.beginPath(); c.arc(x - 16 + (k + 0.5) * step, y - 12, step / 2, 0, Math.PI); c.fill(); }
    rr(c, x - 18, y + h + 6, w + 36, 9, 4.5, '#FFFDF8'); rr(c, x - 12, y + h + 15, w + 24, 4, 2, alpha(SHADOW, 0.2));
    if (night) nightfall(c, 2000, 2000);
  });
  sill(ctx, x + w * (win.id === 'bed' ? 0.7 : 0.5), y + h + 7, season, night);
}

// A pot on the windowsill, with what grows in the season.
function sill(ctx, x, y, season, night) {
  sprite(ctx, `sill-${season}-${night}`, x - 26, y - 44, 52, 46, (c) => {
    c.translate(26, 44);
    const next = scatter(91), L = LOOK[season];
    if (season === 'autumn') { c.save(); c.translate(0, -1); pumpkin(c, 13); c.restore(); if (night) nightfall(c, 200, 200); return; }
    if (season === 'winter') { leafBall(c, 0, -20, 11, ['#6E9F92', '#8CBCA6', '#B9DCC8'], next, 18); for (let i = 0; i < 6; i++) dot(c, next() * 18 - 9, -28 + next() * 14, 2.2, '#E0697C'); }
    else for (const [px, tall, i] of [[-9, 24, 0], [0, 31, 1], [9, 25, 2]]) {
      c.strokeStyle = '#7DB87F'; c.lineWidth = 2; c.beginPath(); c.moveTo(px * 0.4, -10); c.quadraticCurveTo(px * 0.6, -tall * 0.6, px, -tall); c.stroke();
      if (season === 'spring') { c.fillStyle = L.blooms[i]; c.beginPath(); c.moveTo(px - 5, -tall - 6); c.lineTo(px - 2.4, -tall - 3); c.lineTo(px, -tall - 8); c.lineTo(px + 2.4, -tall - 3); c.lineTo(px + 5, -tall - 6); c.quadraticCurveTo(px + 5, -tall + 4, px, -tall + 4); c.quadraticCurveTo(px - 5, -tall + 4, px - 5, -tall - 6); c.fill(); }
      else { for (let k = 0; k < 9; k++) dot(c, px + Math.cos(k * 0.7) * 5, -tall + Math.sin(k * 0.7) * 5, 2.8, '#FFD04D'); dot(c, px, -tall, 3.4, '#A9785C'); }
    }
    c.fillStyle = fade(c, -9, 0, 9, 0, '#F2B49A', '#CC8878'); c.beginPath(); c.moveTo(-10, -12); c.lineTo(10, -12); c.lineTo(7, 0); c.lineTo(-7, 0); c.closePath(); c.fill(); rr(c, -11.5, -15, 23, 5, 2.5, '#F6C3AA');
    if (night) nightfall(c, 200, 200);
  });
}

function windows(ctx, room, home, air, dark = 0) {
  const { season } = air;
  for (const win of windowsOf(home, room)) {
    outside(ctx, win, home, air);
    if (dark < 1) windowFrame(ctx, win, home, season, false);
    if (dark > 0) { ctx.save(); ctx.globalAlpha = dark; windowFrame(ctx, win, home, season, true); ctx.restore(); }
  }
}

// A window in a hotel, looking out on the same piece of the view wherever it hangs.
export function drawHotelWindow(ctx, at, { x, y, w, h }, air) {
  const win = { id: `${w}x${h}`, x, y, w, h, r: 24, down: y + h - 164, slide: x - 148 };
  outside(ctx, win, HOTEL_WINDOWS[at].view, air);
  windowFrame(ctx, win, `hotel-${at}`, WARM.includes(HOTEL_WINDOWS[at].view) ? mildSeason(air.season) : air.season, false);
}

// The whole room, before anyone is in it. `lamp` is how bright its lamp is: it goes out as you
// fall asleep. While you are `lying` in bed, `drawBedtime` draws the bed instead. Your own things
// (D146) go on in two layers: `onFloor` under the furniture, `inRoom` in front of it but still
// under the lamp's light. `starry` is whether the starry quilt is on the bed.
export function drawInterior(ctx, view, { home = 'caravan', season, time, shower = 0, t, spots, clothes = [], cooking = false, lamp = 1, lying = false, starry = false, onFloor, inRoom }) {
  const air = { season, time, shower, t }, at = (id) => spots.find((s) => s.id === id).x;
  walls(ctx, view, home);
  windows(ctx, view, home, air);
  bunting(ctx, view, t, season);
  shelf(ctx, home);
  onFloor?.();
  door(ctx, at('door'), home, season, time);
  cupboard(ctx, at('cupboard'), home, season);
  if (home === 'caravan') plant(ctx, at('table')); else makingTable(ctx, at('table'));
  cooker(ctx, at('cooker'), t, home, cooking);
  desk(ctx, at('desk'));
  if (near(view, at('wardrobe'), 90)) drawWardrobe(ctx, at('wardrobe'), FLOOR, home, themeOf(home).accent, clothes);
  if (!lying) bed(ctx, at('bed'), home, starry);
  inRoom?.();
  const lamps = lampsOf(view);
  for (const x of lamps) pendant(ctx, x, home);
  roomLight(ctx, view, lamps, time, lamp, cooking ? at('cooker') : null);
}

function walls(ctx, view, home) {
  const { wall, accent } = themeOf(home), w = view.width;
  sprite(ctx, `walls-${home}`, 0, 0, w, view.height, (c) => {
    const next = scatter(101);
    c.fillStyle = fade(c, 0, 0, 0, FLOOR, lighter(wall, 0.5), wall, darker(wall, 0.05)); c.fillRect(0, 0, w, FLOOR);
    // Wallpaper: little sprigs of flowers in rows.
    for (let row = 0; row < 9; row++) for (let x = (row % 2) * 24 + 12; x < w; x += 48) {
      const y = 22 + row * 38; c.save(); c.translate(x, y); c.rotate(next() - 0.5);
      for (const s of [-1, 1]) { c.fillStyle = alpha('#9CC9A4', 0.5); c.beginPath(); c.ellipse(s * 4, 4.5, 4, 1.8, s * 0.7, 0, Math.PI * 2); c.fill(); }
      for (let k = 0; k < 5; k++) dot(c, Math.cos(k * 1.257) * 2.6, Math.sin(k * 1.257) * 2.6, 2, alpha(accent, 0.5)); dot(c, 0, 0, 1.4, '#FFE9A8'); c.restore();
    }
    // The ceiling curves down at both ends, as it does in a caravan.
    c.fillStyle = fade(c, 0, 0, 0, 60, '#FFFFFF', lighter(accent, 0.72)); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 96); c.quadraticCurveTo(w - 8, 20, w - 90, 16); c.lineTo(90, 16); c.quadraticCurveTo(8, 20, 0, 96); c.closePath(); c.fill();
    // Wooden panels along the bottom, with a rail on top.
    c.fillStyle = fade(c, 0, 330, 0, FLOOR, lighter(accent, 0.45), lighter(accent, 0.22)); c.fillRect(0, 334, w, FLOOR - 334);
    for (let x = 0; x < w; x += 32) { rr(c, x + 1.5, 342, 29, 86, 5, 'rgba(255,255,255,0.2)'); rr(c, x - 1, 340, 2, 90, 1, alpha(darker(accent, 0.3), 0.22)); }
    rr(c, -8, 328, w + 16, 11, 5.5, fade(c, 0, 328, 0, 339, '#FFFFFF', lighter(accent, 0.6))); rr(c, -8, FLOOR - 13, w + 16, 15, 5, fade(c, 0, FLOOR - 13, 0, FLOOR, '#FFFFFF', lighter(accent, 0.55)));
    // Warm floorboards, each a slightly different brown.
    c.fillStyle = fade(c, 0, FLOOR, 0, view.height, '#D3A07C', '#EBC19A', '#E2B28D'); c.fillRect(0, FLOOR, w, view.height - FLOOR);
    for (let row = 0; row < 5; row++) { const y = FLOOR + row * 20, h = 20; for (let x = -next() * 120; x < w;) { const long = 110 + next() * 120; rr(c, x + 1, y + 1, long - 2, h - 2, 4, next() < 0.5 ? alpha('#FFE9CC', 0.12 + next() * 0.16) : alpha('#B0765E', 0.06 + next() * 0.1)); for (const e of [6, long - 6]) dot(c, x + e, y + 10, 1.2, alpha('#A06C58', 0.45)); x += long; } }
    c.fillStyle = fade(c, 0, FLOOR, 0, FLOOR + 22, alpha(SHADOW, 0.28), alpha(SHADOW, 0)); c.fillRect(0, FLOOR, w, 22);
    grain(c, w, view.height, 102, 0.035);
    // A round rug, plaited in rings.
    for (const [k, colour] of [lighter(accent, 0.1), '#FFFBF2', lighter(accent, 0.45), '#FFE7B4', '#FFFBF2', accent].entries()) dot(c, 480, 492, 190 - k * 27, colour, 33 - k * 4.8);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.4; c.setLineDash([5, 5]); for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(480, 492, 184 - k * 27, 31.6 - k * 4.8, 0, 0, Math.PI * 2); c.stroke(); } c.setLineDash([]);
  });
}

// Paper flags along the ceiling, in the season's colours, with fairy lights between them.
export const FLAGS = { winter: ['#E58A98', '#8CC4AE', '#FFFFFF'], spring: ['#F7A8C0', '#B9E2B4', '#FBDD7E'], summer: ['#8FD0E8', '#FFD04D', '#FF9FA8'], autumn: ['#F0A04B', '#D98A6A', '#FBCB6B'] };
// Flags about 27 wide, as many as the room is long.
const flagCount = (view) => Math.round((view.width - 316) / 27);
const flagLine = (view, i) => { const x = 286 + i * ((view.width - 316) / flagCount(view)); return { x, y: 24 + Math.sin(((i % 8) / 8) * Math.PI) * 17 }; };
function bunting(ctx, view, t, season) {
  ctx.save(); ctx.strokeStyle = '#D9CFE4'; ctx.lineWidth = 1.6; ctx.beginPath(); const n = flagCount(view); for (let i = 0; i <= n; i++) { const { x, y } = flagLine(view, i); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  for (let i = 0; i < n; i++) {
    const a = flagLine(view, i), b = flagLine(view, i + 1);
    if (!near(view, a.x, 40)) continue;
    const sway = Math.sin(t * 0.9 + i) * 0.8, colour = FLAGS[season][i % 3];
    ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(a.x + 3, a.y); ctx.lineTo(b.x - 3, b.y); ctx.quadraticCurveTo((a.x + b.x) / 2 + 5 + sway, a.y + 17, (a.x + b.x) / 2 + sway, a.y + 24); ctx.quadraticCurveTo((a.x + b.x) / 2 - 5 + sway, a.y + 17, a.x + 3, a.y); ctx.fill();
  }
  ctx.restore();
}

// A shelf of mugs and jars in the kitchen, under the window.
function shelf(ctx, home) {
  sprite(ctx, 'kitchen-shelf', 604, 212, 116, 62, (c) => {
    c.translate(-596, -212);
    for (const [x, tall, colour] of [[606, 25, '#F6C9A0'], [628, 20, '#BFE0C4'], [648, 27, '#F2B0BE']]) { rr(c, x, 246 - tall, 16, tall, 5, fade(c, x, 0, x + 16, 0, 'rgba(255,255,255,0.95)', '#DCE8F2')); rr(c, x + 1.5, 246 - tall * 0.66, 13, tall * 0.62, 4, colour); rr(c, x - 1, 242 - tall, 18, 6, 3, WOOD); }
    leafBall(c, 688, 226, 9, ['#7DB88C', '#9CCF9A', '#CDEBB4'], scatter(92), 14); rr(c, 680, 232, 16, 14, 4, '#F2B49A');
    rr(c, 598, 246, 112, 7, 3.5, fade(c, 0, 246, 0, 253, '#EBC4A0', '#C99878'));
    for (const [x, colour] of [[612, '#8FD0E8'], [640, '#FFD98A'], [668, '#F4A7B8']]) { c.strokeStyle = colour; c.lineWidth = 2.4; c.beginPath(); c.arc(x + 13, 263, 3.6, -1.3, 1.5); c.stroke(); rr(c, x, 257, 13, 13, 4, fade(c, x, 0, x + 13, 0, lighter(colour, 0.4), colour)); }
  });
}

// The door out: the same round-topped door as outside, with something for the season on it.
function door(ctx, x, home, season, time) {
  const colour = themeOf(home).door, top = FLOOR - 212, day = lightAtTime(time);
  sprite(ctx, `door-${home}-${season}`, x - 48, top - 12, 96, 222, (c) => {
    c.translate(48 - x, 12 - top);
    rr(c, x - 43, top - 8, 86, 218, [30, 30, 4, 4], '#FFFFFF'); rr(c, x - 43, top - 8, 86, 218, [30, 30, 4, 4]); c.strokeStyle = alpha(SHADOW, 0.16); c.lineWidth = 1.6; c.stroke();
    rr(c, x - 36, top, 72, 210, [24, 24, 3, 3], fade(c, x - 36, 0, x + 36, 0, lighter(colour, 0.32), colour, darker(colour, 0.12)));
    for (const px of [-18, 0, 18]) rr(c, x + px - 0.8, top + 104, 1.6, 100, 0.8, alpha(darker(colour, 0.4), 0.28));
    rr(c, x - 30, top + 96, 60, 5, 2.5, alpha('#FFFFFF', 0.42)); rr(c, x - 25, top + 16, 50, 66, 22, '#FFFFFF');
    ball(c, x + 26, top + 118, 4.6, '#F6CF7A');
    // A letter box, and a mat to wipe your feet on.
    rr(c, x - 14, top + 132, 28, 9, 4, '#F6CF7A'); rr(c, x - 10, top + 135, 20, 2.4, 1.2, '#C99B52');
  });
  const L = LOOK[season], sky = home === 'mobile-france' ? SUNSET[season].sky : L.sky.map((s, i) => mix(mix(s, day.sky[i], day.much), day.light, 0.12));
  rr(ctx, x - 21, top + 20, 42, 58, 18, fade(ctx, 0, top + 20, 0, top + 78, sky[0], sky[1], sky[2]));
  sprite(ctx, `door-hanging-${season}`, x - 24, top + 72, 48, 44, (c) => {
    c.translate(24, 22);
    const next = scatter(93), leaves = season === 'winter' ? ['#6E9F92', '#8CBCA6', '#B9DCC8'] : season === 'spring' ? ['#8CC79A', '#A9DDB4', '#D3F0C4'] : L.leaf;
    for (let i = 0; i < 40; i++) { const a = next() * Math.PI * 2, d = 12 + next() * 4; c.fillStyle = leaves[i % 3]; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, 4.4, 2, a + 0.8, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 7; i++) dot(c, Math.cos(i * 0.9) * 14, Math.sin(i * 0.9) * 14, 2.3, L.blooms[i % L.blooms.length]);
    if (season === 'winter') { for (const s of [-1, 1]) { c.fillStyle = '#E0697C'; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(s * 10, 6, s * 10, 14); c.quadraticCurveTo(s * 10, 21, 0, 14); c.fill(); } dot(c, 0, 14, 2.6, '#F08F9C'); }
  });
}

// The cupboard: a painted dresser with hearts cut in its doors, and the season on top.
function cupboard(ctx, x, home, season) {
  const top = FLOOR - 200, paint = mix(themeOf(home).door, '#BFE0EE', 0.55);
  sprite(ctx, `cupboard-${home}-${season}`, x - 72, top - 66, 144, 274, (c) => {
    c.translate(72 - x, 66 - top);
    dot(c, x, FLOOR + 1, 68, alpha(SHADOW, 0.26), 6);
    for (const s of [-1, 1]) rr(c, x + s * 48 - 5, FLOOR - 12, 10, 13, 4, darker(paint, 0.25));
    rr(c, x - 60, top + 4, 120, 190, 10, fade(c, x - 60, 0, x + 60, 0, lighter(paint, 0.35), paint, darker(paint, 0.12)));
    rr(c, x - 67, top - 4, 134, 14, 7, fade(c, 0, top - 4, 0, top + 10, '#FFFFFF', lighter(paint, 0.3)));
    for (const s of [-1, 1]) {
      const l = s < 0 ? x - 53 : x + 3;
      rr(c, l, top + 18, 50, 126, 8, lighter(paint, 0.42)); rr(c, l + 5, top + 23, 40, 116, 6, fade(c, 0, top + 23, 0, top + 139, lighter(paint, 0.12), paint));
      const hx = l + 25, hy = top + 58; c.fillStyle = darker(paint, 0.42); c.beginPath(); c.moveTo(hx, hy + 11); c.bezierCurveTo(hx - 17, hy, hx - 7, hy - 13, hx, hy - 4); c.bezierCurveTo(hx + 7, hy - 13, hx + 17, hy, hx, hy + 11); c.fill();
      ball(c, x + s * 9, top + 90, 4.4, '#F6CF7A');
      rr(c, l, top + 152, 50, 32, 7, lighter(paint, 0.42)); rr(c, l + 4, top + 156, 42, 24, 5, paint); ball(c, l + 25, top + 168, 4, '#F6CF7A');
    }
    c.save(); c.translate(x, top - 4);
    const next = scatter(94), L = LOOK[season];
    if (season === 'winter') { rr(c, -5, -8, 10, 8, 2, '#C99878'); for (let k = 0; k < 3; k++) { const y = -8 - k * 14, w = 23 - k * 6; c.fillStyle = fade(c, -w, 0, w, 0, '#9CCDB6', '#78AE9C'); c.beginPath(); c.moveTo(0, y - 24); c.quadraticCurveTo(w * 0.5, y - 6, w, y); c.quadraticCurveTo(0, y + 6, -w, y); c.quadraticCurveTo(-w * 0.5, y - 6, 0, y - 24); c.fill(); } for (let i = 0; i < 9; i++) dot(c, (next() - 0.5) * (30 - i * 2), -10 - i * 4, 2.2, ['#F08F9C', '#FFD98A', '#A9C8FF'][i % 3]); star(c, 0, -60, 5, '#FFD766'); }
    else if (season === 'autumn') { c.save(); c.translate(-16, 0); pumpkin(c, 15); c.restore(); c.save(); c.translate(17, 0); pumpkin(c, 10); c.restore(); }
    else { flowerBed(c, -24, -17, 48, season, 95); rr(c, -26, -20, 52, 20, 7, fade(c, -26, 0, 26, 0, '#F9D7B8', '#DBA988')); for (let k = -2; k < 3; k++) rr(c, k * 10 - 3.5, -15, 7, 10, 2.5, 'rgba(255,255,255,0.4)'); }
    if (season !== 'autumn') { for (const [k, colour] of ['#F4A7B8', '#8FC7E0', '#FFD98A'].entries()) rr(c, 32 + k * 7.4, -24 + k * 3, 6.6, 24 - k * 3, 2, colour); }
    c.restore();
  });
}

function plant(ctx, x) {
  sprite(ctx, 'floor-plant', x - 42, FLOOR - 124, 84, 130, (c) => {
    c.translate(42, 124);
    dot(c, 0, 1, 26, alpha(SHADOW, 0.26), 4.6);
    for (const [a, long] of [[-0.95, 62], [0.95, 60], [-0.55, 80], [0.6, 78], [-0.2, 90], [0.22, 86]]) { c.save(); c.translate(0, -34); c.rotate(a); c.fillStyle = fade(c, -10, 0, 10, 0, '#A8DBA6', '#78B98C'); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-16, -long * 0.4, -11, -long * 0.85, 0, -long); c.bezierCurveTo(11, -long * 0.85, 16, -long * 0.4, 0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, -long * 0.86); c.stroke(); c.restore(); }
    c.fillStyle = fade(c, -24, 0, 24, 0, '#FFF3E4', '#EED3C4', '#D3AFAA'); c.beginPath(); c.moveTo(-23, -36); c.lineTo(23, -36); c.quadraticCurveTo(22, 0, 14, 0); c.lineTo(-14, 0); c.quadraticCurveTo(-22, 0, -23, -36); c.fill(); rr(c, -26, -41, 52, 10, 5, '#FFF8EE');
    for (let k = -2; k < 3; k++) dot(c, k * 9, -18, 2.6, '#F0A6BC');
  });
}

// The cooker: a fat round-cornered stove with a pan and a kettle. The oven glows as you cook.
function cooker(ctx, x, t, home, cooking) {
  const paint = mix(themeOf(home).accent, '#FFF3E4', 0.55), top = FLOOR - 112;
  sprite(ctx, `cooker-${home}`, x - 72, top - 48, 144, 168, (c) => {
    c.translate(72 - x, 48 - top);
    dot(c, x, FLOOR + 1, 68, alpha(SHADOW, 0.26), 6);
    for (const s of [-1, 1]) rr(c, x + s * 48 - 6, FLOOR - 10, 12, 11, 4, '#A79BB8');
    rr(c, x - 60, top + 4, 120, 102, 12, fade(c, x - 60, 0, x + 60, 0, lighter(paint, 0.55), paint, darker(paint, 0.1)));
    rr(c, x - 64, top - 3, 128, 11, 5.5, fade(c, 0, top - 3, 0, top + 8, '#FFFFFF', '#DCD0E0'));
    for (let k = -2; k < 3; k++) { ball(c, x + k * 20, top + 19, 5.4, '#FFFDF8'); rr(c, x + k * 20 - 0.8, top + 14.5, 1.6, 5, 0.8, '#A79BB8'); }
    rr(c, x - 46, top + 32, 92, 6, 3, '#D9CFE4'); rr(c, x - 48, top + 43, 96, 54, 12, '#FFFDF8'); rr(c, x - 41, top + 49, 82, 42, 9, fade(c, 0, top + 49, 0, top + 91, '#8C82A8', '#6E6590')); rr(c, x - 34, top + 53, 26, 5, 2.5, 'rgba(255,255,255,0.4)');
    for (const hx of [-29, 30]) dot(c, x + hx, top - 3, 21, '#6E6590', 3.4);
    // The pan with its lid, and a round kettle.
    c.strokeStyle = '#C98A80'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 50, top - 16); c.lineTo(x - 65, top - 19); c.stroke(); rr(c, x - 52, top - 26, 46, 23, [3, 3, 9, 9], fade(c, x - 52, 0, x - 6, 0, '#FFB9B4', '#EE8F94', '#CF7583')); rr(c, x - 55, top - 30, 52, 7, 3.5, '#FFD3CC'); ball(c, x - 29, top - 33, 4, '#F6CF7A');
    c.strokeStyle = '#8CC0D4'; c.lineWidth = 4; c.beginPath(); c.arc(x + 31, top - 24, 15, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(x + 17, top - 14); c.lineTo(x + 8, top - 25); c.stroke(); ball(c, x + 31, top - 15, 18, '#A5D3E4', 13); ball(c, x + 31, top - 29, 3.4, '#F6CF7A');
  });
  if (!cooking) return;
  rr(ctx, x - 41, top + 49, 82, 42, 9, `rgba(255,178,92,${0.6 + Math.sin(t * 6) * 0.08})`);
  for (let i = 0; i < 5; i++) { const p = (t * 0.5 + i / 5) % 1; dot(ctx, x - 29 + Math.sin(p * 6 + i) * 7, top - 36 - p * 54, 5 + p * 9, `rgba(255,255,255,${0.65 * Math.sin(p * Math.PI)})`); }
}

const legs = (c, xs, top, colour) => { for (const x of xs) rr(c, x - 4, top, 8, FLOOR - top + 1, 4, fade(c, x - 4, 0, x + 4, 0, lighter(colour, 0.25), colour)); };

// Where you write your shopping list: paper, a jar of pencils and a little pinboard above.
function desk(ctx, x) {
  sprite(ctx, 'desk', x - 54, FLOOR - 192, 108, 198, (c) => {
    c.translate(54 - x, 192 - FLOOR);
    dot(c, x, FLOOR + 1, 48, alpha(SHADOW, 0.24), 5);
    rr(c, x - 31, FLOOR - 188, 54, 42, 6, WOOD); rr(c, x - 27, FLOOR - 184, 46, 34, 4, '#F6DFC2');
    for (const [px, py, colour, a] of [[-16, -173, '#FFF1A8', -0.1], [2, -170, '#CBE8F6', 0.08], [-10, -159, '#FBC9D6', 0.12]]) { c.save(); c.translate(x + px, FLOOR + py); c.rotate(a); rr(c, -6, -6, 13, 12, 2, colour); dot(c, 0, -5, 1.6, '#E0697C'); c.restore(); }
    legs(c, [x - 36, x + 36], FLOOR - 86, '#C99878');
    rr(c, x - 38, FLOOR - 86, 76, 20, 5, fade(c, 0, FLOOR - 86, 0, FLOOR - 66, '#D9A982', '#C08E74')); ball(c, x, FLOOR - 76, 3.6, '#F6CF7A'); rr(c, x - 47, FLOOR - 97, 94, 13, 6, fade(c, 0, FLOOR - 97, 0, FLOOR - 84, '#F2CBA6', WOOD));
    c.save(); c.translate(x - 13, FLOOR - 101); c.rotate(-0.04); rr(c, -21, -5, 42, 9, 2, '#FFFFFF'); for (const y of [-2, 1.4]) rr(c, -17, y - 0.6, 29, 1.2, 0.6, '#A9C4E4'); c.restore();
    for (const [px, tall, colour] of [[23, 24, '#FFD04D'], [28, 29, '#F08F9C'], [33, 25, '#8FD0E8']]) { rr(c, x + px - 1.8, FLOOR - 104 - tall, 3.6, tall + 4, 1.6, colour); c.fillStyle = '#F6DFC2'; c.beginPath(); c.moveTo(x + px - 1.8, FLOOR - 104 - tall); c.lineTo(x + px, FLOOR - 109 - tall); c.lineTo(x + px + 1.8, FLOOR - 104 - tall); c.fill(); }
    rr(c, x + 19, FLOOR - 115, 18, 19, 5, fade(c, x + 19, 0, x + 37, 0, '#D3ECD8', '#9CCDB0'));
  });
}

// The making table (D133), only in a mobile home: a sheet of stamps, ink and pens.
function makingTable(ctx, x) {
  sprite(ctx, 'making-table', x - 56, FLOOR - 136, 112, 142, (c) => {
    c.translate(56 - x, 136 - FLOOR);
    dot(c, x, FLOOR + 1, 50, alpha(SHADOW, 0.24), 5);
    legs(c, [x - 38, x + 38], FLOOR - 76, '#C99878');
    rr(c, x - 50, FLOOR - 87, 100, 14, 7, fade(c, 0, FLOOR - 87, 0, FLOOR - 73, '#F2CBA6', WOOD));
    // A big stamp propped up to dry, with its wavy edge.
    c.save(); c.translate(x - 25, FLOOR - 105); c.rotate(-0.08); rr(c, -14, -18, 28, 36, 3, '#FFFFFF'); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) dot(c, s * 14, -14 + k * 7, 2.2, '#FFFFFF'); rr(c, -10, -14, 20, 28, 3, fade(c, 0, -14, 0, 14, '#FFC2CC', '#F08F9C')); star(c, 0, 0, 5, '#FFF3C4'); c.restore();
    rr(c, x - 5, FLOOR - 92, 24, 6, 3, '#8C82A8'); rr(c, x - 3, FLOOR - 94, 20, 4, 2, '#B9A6E8');
    for (const [px, colour, a] of [[29, '#FFD04D', -0.16], [34, '#8CCB9A', 0.02], [39, '#B9A6E8', 0.2]]) { c.save(); c.translate(x + px, FLOOR - 104); c.rotate(a); rr(c, -2, -24, 4, 26, 2, colour); c.restore(); }
    rr(c, x + 24, FLOOR - 109, 20, 23, 6, fade(c, x + 24, 0, x + 44, 0, '#BFE3F2', '#86B9D4'));
  });
}

// The bed: a rounded wooden head, a patchwork quilt and a bear. In bed, `drawBedtime`
// pulls the quilt up over you, and the bear sits on the floor.
const PATCHES = ['#F7B9C8', '#FFF6E8', '#B9E0D4', '#FBDD9E', '#C9BDEE', '#FFF6E8', '#A9D4EC'];
function patchwork(c, x, y, w, h) {
  for (let row = 0; row * 17 < h; row++) for (let k = 0; k * 19 < w; k++) {
    const colour = PATCHES[(k * 3 + row * 2) % 7], px = x + k * 19, py = y + row * 17; c.fillStyle = colour; c.fillRect(px, py, 19.5, 17.5);
    if ((k + row) % 3 === 0) dot(c, px + 9.5, py + 8.5, 2.8, 'rgba(255,255,255,0.75)');
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.1; c.setLineDash([2.6, 2.6]); c.strokeRect(px + 1.6, py + 1.6, 16, 14);
  }
  c.setLineDash([]);
}
// The starry quilt from the Big Home Shop (D146): moons and stars on a night blue sky.
function starrySky(c, x, y, w, h) {
  const next = scatter(96);
  c.fillStyle = fade(c, 0, y, 0, y + h, '#8E9BD8', '#6F7CC0'); c.fillRect(x, y, w, h);
  for (let k = 0; k * 22 < w; k++) for (let row = 0; row * 20 < h; row++) {
    const px = x + 12 + k * 22 + (row % 2) * 11, py = y + 11 + row * 20;
    if ((k + row * 2) % 4 === 1) { dot(c, px, py, 6, '#FFF3C8'); dot(c, px + 3, py - 1.4, 5, '#7F8CCD'); }
    else star(c, px, py, 3.4 + next() * 1.6, (k + row) % 2 ? '#FFFFFF' : '#FFE08A');
  }
  for (let i = 0; i < 40; i++) dot(c, x + next() * w, y + next() * h, 0.9, 'rgba(255,255,255,0.8)');
}
export function bed(ctx, x, home, starry = false) {
  sprite(ctx, `bed-${home}-${starry}`, x - 124, FLOOR - 146, 250, 152, (c) => {
    c.translate(124 - x, 146 - FLOOR);
    bedFrame(c, x);
    rr(c, x + 44, FLOOR - 101, 62, 33, 15, fade(c, 0, FLOOR - 101, 0, FLOOR - 68, '#FFFFFF', '#E6DCF0'));
    quilt(c, x, FLOOR - 90, 156, 62, starry);
    rr(c, x + 34, FLOOR - 91, 20, 58, 9, fade(c, x + 34, 0, x + 54, 0, '#FFFFFF', '#F1E4EE'));
  });
  teddy(ctx, x + 62, FLOOR - 86);
}
const teddy = (ctx, x, y) => sprite(ctx, 'bear', x - 28, y - 56, 56, 58, (c) => { c.translate(28, 56); bear(c); });
function bedFrame(c, x) {
  dot(c, x, FLOOR + 1, 116, alpha(SHADOW, 0.28), 6);
  rr(c, x + 98, FLOOR - 142, 17, 143, [9, 9, 4, 4], fade(c, x + 98, 0, x + 115, 0, '#EFC7A2', '#C99878')); rr(c, x - 117, FLOOR - 100, 15, 101, [8, 8, 4, 4], fade(c, x - 117, 0, x - 102, 0, '#EFC7A2', '#C99878')); ball(c, x + 106.5, FLOOR - 142, 8.5, '#EBC09A'); ball(c, x - 109.5, FLOOR - 100, 7.5, '#EBC09A');
  rr(c, x - 104, FLOOR - 78, 204, 38, 12, fade(c, 0, FLOOR - 78, 0, FLOOR - 40, '#FFFFFF', '#E9DFF0')); rr(c, x - 106, FLOOR - 44, 208, 36, 6, fade(c, 0, FLOOR - 44, 0, FLOOR - 8, WOOD, '#B98870'));
  for (const s of [-1, 1]) { rr(c, x + s * 51 - 45, FLOOR - 38, 90, 24, 6, fade(c, 0, FLOOR - 38, 0, FLOOR - 14, '#F0CBA8', '#D3A080')); ball(c, x + s * 51, FLOOR - 26, 4, '#F6CF7A'); }
}
// The quilt from the foot of the bed, `wide` of it, hanging a little over the side.
function quilt(c, x, y, wide, deep, starry) {
  c.save(); rr(c, x - 108, y, wide, deep, 13); c.clip();
  (starry ? starrySky : patchwork)(c, x - 108, y, 170, deep);
  c.fillStyle = fade(c, 0, y, 0, y + deep, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.2)); c.fillRect(x - 108, y, 170, deep);
  c.restore();
}
function bear(c) {
  const fur = '#D9AE8A';
  for (const s of [-1, 1]) { ball(c, s * 10, -45, 5.6, fur); dot(c, s * 10, -45, 2.8, '#F6D5C0'); ball(c, s * 13, -5, 7, fur, 6); dot(c, s * 14, -5, 3.2, '#F6D5C0', 2.8); ball(c, s * 14, -19, 5, fur, 7); }
  ball(c, 0, -14, 14, fur); dot(c, 0, -12, 8, '#F6E0CA', 9); ball(c, 0, -35, 13, fur, 12); dot(c, 0, -31, 6, '#F6E0CA', 4.8); dot(c, 0, -33.4, 2.2, '#6B5A7A', 1.6); for (const s of [-1, 1]) dot(c, s * 5, -37.5, 1.7, '#5A4B6C');
  for (const s of [-1, 1]) { c.fillStyle = '#F08F9C'; c.beginPath(); c.moveTo(0, -22); c.lineTo(s * 8, -26); c.lineTo(s * 8, -18); c.closePath(); c.fill(); } dot(c, 0, -22, 2.4, '#F6B3C0');
}

// In bed: `you` draws the sleeper lying down, between the pillow and the quilt.
export function drawBedtime(ctx, x, cover, you, starry = false) {
  sprite(ctx, 'bed-empty', x - 124, FLOOR - 152, 250, 158, (c) => { c.translate(124 - x, 152 - FLOOR); bedFrame(c, x); rr(c, x + 44, FLOOR - 106, 64, 37, 16, fade(c, 0, FLOOR - 106, 0, FLOOR - 69, '#FFFFFF', '#E6DCF0')); });
  teddy(ctx, x + 146, FLOOR + 6);
  you();
  if (cover <= 0) return;
  const wide = 154 * cover;
  quilt(ctx, x, FLOOR - 120, wide, 90, starry);
  if (wide > 24) rr(ctx, x - 108 + wide - 18, FLOOR - 121, 20, 86, 9, '#FFFBF6');
}

// The lamps over the room, one to each screen of it, and their light as the day ends. The window glass keeps the sky's own
// colours; everything else warms up.
const LAMP = { x: 452, y: 92, apart: 960 };
const lampsOf = (room) => { const list = []; for (let x = LAMP.x; x < room.width; x += LAMP.apart) if (near(room, x, 400)) list.push(x); return list; };
function pendant(ctx, x, home) {
  const { accent } = themeOf(home);
  sprite(ctx, `pendant-${home}`, x - 40, 10, 80, 96, (c) => {
    c.translate(40, -10);
    rr(c, -1.2, 14, 2.4, 40, 1.2, '#B9A9BE'); dot(c, 0, 17, 9, '#FFFFFF', 4); dot(c, 0, LAMP.y - 3, 9, '#FFF6D8', 8);
    c.fillStyle = fade(c, -34, 0, 34, 0, lighter(accent, 0.5), accent, darker(accent, 0.14)); c.beginPath(); c.moveTo(-10, 52); c.quadraticCurveTo(0, 46, 10, 52); c.quadraticCurveTo(32, 62, 35, LAMP.y - 5); c.quadraticCurveTo(0, LAMP.y + 3, -35, LAMP.y - 5); c.quadraticCurveTo(-32, 62, -10, 52); c.fill();
    for (const [px, py] of [[-20, 76], [-6, 66], [7, 78], [20, 72]]) dot(c, px, py, 2.6, 'rgba(255,255,255,0.75)');
  });
}
function roomLight(ctx, view, lamps, time, lamp, stove) {
  const evening = lampsLit(time), lit = evening * lamp;
  ctx.save();
  if (lit > 0) {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mix('#FFFFFF', '#C9B4DC', 0.62 * lit); ctx.fillRect(0, 0, view.width, view.height);
    ctx.globalCompositeOperation = 'screen';
    for (const x of lamps) {
      halo(ctx, x, LAMP.y, 380, '#FFAE58', 0.62 * lit); halo(ctx, x, LAMP.y, 46, '#FFE9B8', 0.9 * lit);
      ctx.fillStyle = fade(ctx, 0, LAMP.y, 0, 510, `rgba(255,196,120,${0.2 * lit})`, 'rgba(255,196,120,0.02)'); ctx.beginPath(); ctx.moveTo(x - 32, LAMP.y); ctx.lineTo(x + 32, LAMP.y); ctx.lineTo(x + 210, 510); ctx.lineTo(x - 210, 510); ctx.closePath(); ctx.fill();
    }
  } else if (evening === 0) {
    // By day the sun comes in over the bed and lies on the floor.
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = fade(ctx, 170, 300, 330, 500, 'rgba(255,236,190,0)', 'rgba(255,236,190,0.24)'); ctx.beginPath(); ctx.moveTo(296, 448); ctx.lineTo(420, 448); ctx.lineTo(500, 520); ctx.lineTo(350, 520); ctx.closePath(); ctx.fill();
  }
  if (stove) { ctx.globalCompositeOperation = 'screen'; halo(ctx, stove, FLOOR - 40, 110, '#FFB05E', 0.4); }
  ctx.restore();
}

// Asleep: the room goes deep blue, but the windows keep the night sky, then the dawn.
export function drawNightRoom(ctx, view, { home = 'caravan', season, time, shower = 0, t, dark, dawn }) {
  if (dark > 0) { ctx.fillStyle = alpha(NIGHT, DARKEST * dark); ctx.fillRect(0, 0, view.width, view.height); }
  const glow = Math.sin(Math.PI * dawn);
  if (glow > 0) { ctx.fillStyle = `rgba(255,186,150,${0.24 * glow})`; ctx.fillRect(0, 0, view.width, view.height); }
  if (dark > 0) windows(ctx, view, home, { season, time: nightSky(time, dawn), shower, t }, dark);
}
// The street's day ends at midnight and starts at eight, so between them the sky stays at
// midnight, and dawn is a sunset run backwards.
const nightSky = (time, dawn) => (dawn > 0 ? (22 - 5 * dawn) * 60 : time > 12 * 60 ? time : 24 * 60 - 1);

// The wall clock (D122). It glows in the dark, so you can watch it go round while you sleep.
export function drawWallClock(ctx, x, y, time, dark) {
  const r = 32, face = mix('#FFFDF6', '#FFF0C4', dark);
  if (dark > 0) halo(ctx, x, y, 78, '#FFF0BE', 0.5 * dark);
  sprite(ctx, 'wall-clock', x - 44, y - 44, 88, 90, (c) => { c.translate(44, 44); dot(c, 2, 4, r + 7, alpha(SHADOW, 0.22)); ball(c, 0, 0, r + 7, '#E3B48E'); });
  dot(ctx, x, y, r, face);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; dot(ctx, x + Math.sin(a) * (r - 6), y - Math.cos(a) * (r - 6), i % 3 ? 1.4 : 2.8, i % 3 ? '#B9A9CE' : '#EE8F9E'); }
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  for (const [turn, long, width, colour] of [[(time % 720) / 720, r * 0.5, 4.6, '#5A4B6C'], [(time % 60) / 60, r * 0.72, 3, '#EE8F9E']]) { const a = turn * Math.PI * 2; ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * long, -Math.cos(a) * long); ctx.stroke(); }
  ctx.restore(); dot(ctx, x, y, 3.4, '#5A4B6C');
}
