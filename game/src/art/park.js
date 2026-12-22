// The park where home is (D89), painted soft and following the seasons (D144): a playground with
// swings, a slide and a roundabout, and the caravan on its own in the middle. The hills, the
// lawn and the pond behind it are in parkland.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { signBoard, GREEN } from './sign.js';
import { lampPost } from './street.js';
import { drawParkland, parkPath, parklandGlow } from './parkland.js';
import { picnic, snowman } from './beach.js';
import { bunny, pumpkin } from './decorations.js';
import { LOOK, drawSky, drawTree, drawWeather, drawSmoke, flowerBed, halo, lampsLit, snowCap } from './scenery.js';
import { drawGroundShadow } from './effects.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';

export const PARK = {
  groundY: 452,
  width: 1900,
  gateX: 140,       // back to the shops
  caravanX: 980,    // the caravan door
};

const LAMPS = [268, 640, 1136, 1716], SEASON_X = 1410;
const VAN = { left: PARK.caravanX - 160, w: 300, h: 150, top: PARK.groundY - 180 };
const RED = '#F0868F', YELLOW = '#F6C75A', TEAL = '#6FBFC4', STEEL = '#A79BB8';

export const parkLamps = (view) => LAMPS.map((x) => x - view.camera);
// The caravan's windows glow while you live there.
export const parkWindows = (view, { mine }) => (mine ? [
  ...[24, 210].map((dx) => ({ x: VAN.left + dx - view.camera, y: VAN.top + 28, w: 64, h: 46, r: 11 })),
  { x: PARK.caravanX - 13 - view.camera, y: VAN.top + 44, w: 26, h: 30, r: 11 },
] : []);

export function drawPark(ctx, view, t, { season = 'summer', time = 12 * 60, shower = 0, mine = true } = {}) {
  const g = PARK.groundY, cam = view.camera, air = { season, time, shower, t }, on = (x, half) => x + half > cam && x - half < cam + view.width;
  drawSky(ctx, view, g - 40, air);
  drawParkland(ctx, view, g, air);
  parkPath(ctx, view, g, air);
  ctx.save();
  ctx.translate(-cam, 0);
  gate(ctx, PARK.gateX, season);
  for (const [x, seed, size] of [[366, 5, 1.02], [1500, 8, 1.06], [1772, 11, 1]]) if (on(x, 130)) drawTree(ctx, x, g - 6, season, seed, t, size);
  bench(ctx, 312, season);
  if (on(520, 130)) swings(ctx, 520, t, season, outToPlay(time) > 0);
  if (on(1260, 130)) slide(ctx, 1260, season);
  if (on(1626, 110)) roundabout(ctx, 1626, t, season);
  if (on(SEASON_X, 90)) seasonThing(ctx, SEASON_X, t, season);
  if (on(PARK.caravanX, 260)) caravan(ctx, PARK.caravanX, t, season, mine);
  ctx.restore();
}

// The bandstand, and the caravan's fairy lights while you live there, once it is getting dark. The caravan stands in
// front of the bandstand, so none of that light falls on it.
export function parkGlow(ctx, view, t, { time, mine }) {
  const lit = lampsLit(time);
  if (lit <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, view.width, view.height); ctx.rect(VAN.left - view.camera, VAN.top - 10, VAN.w, VAN.h + 40); ctx.clip('evenodd');
  parklandGlow(ctx, view, t, time);
  ctx.restore();
  if (mine) fairyLights((x, y, colour, i) => halo(ctx, x - view.camera, y, 15, colour, lit * (0.65 + 0.35 * Math.sin(t * 1.6 + i * 1.9))));
  ctx.restore();
}

// Children play all day and go home as it gets dark.
const outToPlay = (time) => (lampsLit(time) > 0.95 ? 0 : 3);
export function drawParkPeople(ctx, view, t, { season, time, shower }) {
  const g = PARK.groundY, cam = view.camera;
  for (const x of LAMPS) if (x - cam > -60 && x - cam < view.width + 60) lampPost(ctx, x - cam, season);
  drawWeather(ctx, view, { season, shower, t });
  for (const [i, [seed, home]] of [[11, 700], [23, 1380], [37, 1690]].slice(0, outToPlay(time)).entries()) {
    const x = home + Math.sin(t * 0.7 + i * 2) * 60 - cam;
    if (x < -70 || x > view.width + 70) continue;
    drawGroundShadow(ctx, x, g + 8, 18, 0.2);
    drawCharacter(ctx, lookFromSeed(seed), { x, y: g + 8, height: 130, facing: Math.cos(t * 0.7 + i * 2) > 0 ? 1 : -1, pose: { phase: t * 7, walk: 1, breath: t } });
  }
}

// Curly iron gates between two brick posts, with a hedge either side.
function gate(ctx, x, season) {
  const g = PARK.groundY, L = LOOK[season];
  sprite(ctx, `park-gate-${season}`, x - 150, g - 136, 260, 144, (c) => {
    c.translate(150, 136);
    const iron = '#7F93A8', next = scatter(71);
    for (const [from, to] of [[-144, -48], [48, 100]]) {
      c.strokeStyle = iron; c.lineWidth = 2.6; c.beginPath(); for (let rx = from + 6; rx < to; rx += 13) { c.moveTo(rx, 0); c.lineTo(rx, -56); } c.stroke();
      for (let rx = from + 6; rx < to; rx += 13) dot(c, rx, -58, 2.8, lighter(iron, 0.3), 3.8);
      rr(c, from, -49, to - from, 4, 2, iron); rr(c, from, -12, to - from, 4, 2, iron);
      flowerBed(c, from + 2, 1, to - from - 4, season, 73 + from);
    }
    for (const px of [-40, 40]) {
      rr(c, px - 11, -96, 22, 98, 3, fade(c, px - 11, 0, px + 11, 0, '#EBC4B2', '#D9AFA0', '#BC8E88'));
      for (let y = 0; y < 8; y++) rr(c, px - 9 + (y % 2) * 8, -92 + y * 12, 9, 9, 2.4, next() < 0.5 ? 'rgba(255,248,236,0.35)' : alpha(SHADOW, 0.13));
      rr(c, px - 14, -101, 28, 8, 4, '#F6E3D4'); ball(c, px, -108, 7.5, '#F2D9C8'); if (L.snow) snowCap(c, px - 13, -99, 26, 4, 9);
    }
    // The two gates stand open against their posts.
    for (const s of [-1, 1]) { c.strokeStyle = iron; c.lineWidth = 2.4; c.beginPath(); c.moveTo(s * 29, 0); c.lineTo(s * 29, -74); c.quadraticCurveTo(s * 22, -66, s * 18, -60); c.lineTo(s * 18, -2); c.moveTo(s * 23.5, -4); c.lineTo(s * 23.5, -66); c.stroke(); }
  });
  signBoard(ctx, x, g - 142, '← SHOPS', { w: 104, h: 29, size: 13.5, colour: GREEN });
}

function bench(ctx, x, season) {
  const g = PARK.groundY;
  sprite(ctx, `park-bench-${season}`, x - 36, g - 48, 72, 54, (c) => {
    c.translate(36, 48);
    dot(c, 0, 1, 32, alpha(SHADOW, 0.24), 4);
    for (const s of [-1, 1]) rr(c, s * 24 - 2.5, -40, 5, 41, 2, '#8C82A8');
    for (const y of [-40, -31, -20]) rr(c, -32, y, 64, 7, 3, fade(c, 0, y, 0, y + 7, '#E3B394', '#C08E76'));
    if (LOOK[season].snow) { snowCap(c, -32, -38, 64, 5, 3); snowCap(c, -32, -18, 64, 5, 4); }
  });
}

// Two swings going back and forth, with a child on one.
function swings(ctx, x, t, season, child) {
  const g = PARK.groundY, bar = g - 170;
  dot(ctx, x, g, 98, alpha(SHADOW, 0.16), 6);
  sprite(ctx, `swing-frame-${season}`, x - 104, bar - 16, 208, 192, (c) => {
    c.translate(104, 186);
    c.lineCap = 'round';
    for (const [dx, colour] of [[14, darker(RED, 0.2)], [0, RED]]) for (const s of [-1, 1]) { c.strokeStyle = colour; c.lineWidth = 9; c.beginPath(); c.moveTo(s * 72, -168); c.lineTo(s * (92 - dx * 2), -2); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 72 - 2, -160); c.lineTo(s * 92 - 2, -10); c.stroke(); }
    rr(c, -82, -176, 164, 12, 6, fade(c, 0, -176, 0, -164, lighter(YELLOW, 0.4), YELLOW)); for (const s of [-1, 1]) ball(c, s * 80, -170, 8.5, TEAL);
    if (LOOK[season].snow) snowCap(c, -76, -173, 152, 5, 15);
  });
  [-35, 35].forEach((sx, i) => {
    const a = Math.sin(t * 1.8 + i * 1.4) * (child ? 0.45 : 0.06), top = { x: x + sx, y: bar + 4 }, seat = { x: top.x + Math.sin(a) * 112, y: top.y + Math.cos(a) * 112 };
    const ropes = (from) => { ctx.strokeStyle = STEEL; ctx.lineWidth = 2; ctx.beginPath(); for (const d of from) { ctx.moveTo(top.x + d, top.y); ctx.lineTo(seat.x + d, seat.y); } ctx.stroke(); };
    ropes([-9]);
    if (i === 0 && child) drawCharacter(ctx, lookFromSeed(5), { x: seat.x, y: seat.y + 46, height: 110, facing: 1, pose: { breath: t } });
    ropes([9]);
    rr(ctx, seat.x - 15, seat.y - 3, 30, 7, 3.5, i ? TEAL : YELLOW);
  });
}

function slide(ctx, x, season) {
  const g = PARK.groundY;
  sprite(ctx, `slide-${season}`, x - 96, g - 196, 200, 204, (c) => {
    c.translate(96, 196);
    dot(c, 0, 0, 90, alpha(SHADOW, 0.22), 6);
    // A little tower with a pointed roof, a ladder up one side and a wavy slide down the other.
    for (const px of [-68, -32]) rr(c, px - 3.5, -168, 7, 169, 3, fade(c, px - 4, 0, px + 4, 0, lighter(TEAL, 0.35), TEAL));
    c.lineCap = 'round'; c.strokeStyle = lighter(STEEL, 0.2); c.lineWidth = 4; c.beginPath(); c.moveTo(-88, 0); c.lineTo(-74, -122); c.stroke();
    for (let i = 0; i < 6; i++) { c.strokeStyle = YELLOW; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-86 + i * 2.2, -14 - i * 19); c.lineTo(-68, -14 - i * 19); c.stroke(); }
    rr(c, -76, -124, 52, 10, 4, fade(c, 0, -124, 0, -114, '#EBCDB0', '#C99B82')); for (const y of [-142, -134]) rr(c, -68, y, 16, 3.4, 1.7, lighter(TEAL, 0.25));
    c.fillStyle = fade(c, -84, 0, -16, 0, lighter(RED, 0.3), RED, darker(RED, 0.15)); c.beginPath(); c.moveTo(-86, -160); c.quadraticCurveTo(-62, -172, -50, -193); c.quadraticCurveTo(-38, -172, -14, -160); c.quadraticCurveTo(-50, -151, -86, -160); c.closePath(); c.fill(); dot(c, -50, -192, 3.6, YELLOW);
    const chute = (lift) => { c.moveTo(-30, -122 - lift); c.bezierCurveTo(-2, -112 - lift, 2, -72 - lift, 24, -56 - lift); c.bezierCurveTo(44, -42 - lift, 48, -10 - lift, 92, -7 - lift); };
    c.strokeStyle = darker(YELLOW, 0.2); c.lineWidth = 15; c.beginPath(); chute(0); c.stroke();
    c.strokeStyle = fade(c, -30, -120, 90, 0, lighter(YELLOW, 0.4), YELLOW); c.lineWidth = 9; c.beginPath(); chute(4); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); chute(7); c.stroke();
    rr(c, 38, -26, 6, 27, 3, STEEL);
    if (LOOK[season].snow) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-86, -161); c.quadraticCurveTo(-64, -174, -50, -196); c.quadraticCurveTo(-36, -174, -14, -161); c.quadraticCurveTo(-24, -156, -32, -166); c.quadraticCurveTo(-42, -156, -52, -167); c.quadraticCurveTo(-64, -155, -86, -161); c.closePath(); c.fill(); dot(c, 88, -2, 22, '#FFFFFF', 6); }
  });
}

// The roundabout: a painted disc turning, seen from the side, with rails to hold on to.
const SLICES = ['#F0868F', '#FFF3DC', '#6FBFC4', '#FFF3DC', '#F6C75A', '#FFF3DC', '#B9A6E8', '#FFF3DC'];
function roundabout(ctx, x, t, season) {
  const g = PARK.groundY, y = g - 15, turn = t * 0.9, flat = 0.22;
  dot(ctx, x, g + 1, 80, alpha(SHADOW, 0.28), 11);
  dot(ctx, x, y + 6, 74, '#8C82A8', 74 * flat);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.rotate(turn);
  sprite(ctx, 'roundabout-top', -75, -75, 150, 150, (c) => { c.translate(75, 75); SLICES.forEach((colour, i) => { c.fillStyle = colour; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 74, i * Math.PI / 4, (i + 1) * Math.PI / 4 + 0.01); c.closePath(); c.fill(); }); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 72, 0, Math.PI * 2); c.stroke(); }, 2);
  ctx.restore();
  // The rails at the back first, then the post, then the ones in front.
  const rails = Array.from({ length: 6 }, (_, i) => turn + (i * Math.PI) / 3).map((a) => ({ px: x + Math.cos(a) * 58, py: y + Math.sin(a) * 58 * flat, near: Math.sin(a) })).sort((a, b) => a.near - b.near);
  ctx.save(); ctx.lineCap = 'round';
  const rail = ({ px, py }) => { ctx.strokeStyle = TEAL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 34); ctx.quadraticCurveTo(px, py - 44, px + (x - px) * 0.3, y - 44); ctx.lineTo(x, y - 44); ctx.stroke(); };
  rails.filter((r) => r.near < 0).forEach(rail);
  rr(ctx, x - 4.5, y - 50, 9, 50, 4, STEEL); ball(ctx, x, y - 52, 8, YELLOW);
  rails.filter((r) => r.near >= 0).forEach(rail);
  ctx.restore();
  if (LOOK[season].snow) dot(ctx, x, y - 58, 7, '#FFFFFF', 3);
}

// Something for each season by the playground.
function seasonThing(ctx, x, t, season) {
  const g = PARK.groundY - 2;
  if (season === 'winter') snowman(ctx, x, g, t, '#8FCBB2');
  else if (season === 'summer') picnic(ctx, x, g - 4);
  else if (season === 'spring') {
    // Two rabbits, one of them popping up now and then.
    for (const [dx, size, k] of [[-22, 0.42, 0], [26, 0.32, 2]]) { const hop = Math.max(0, Math.sin(t * 2.2 + k)) ** 6 * 12; ctx.save(); ctx.translate(x + dx, g - hop); ctx.scale(size, size); bunny(ctx, 0, 0, t + k); ctx.restore(); }
  } else {
    sprite(ctx, 'leaf-pile', x - 62, g - 48, 124, 56, (c) => {
      c.translate(62, 48);
      dot(c, 0, 1, 56, alpha(SHADOW, 0.25), 5);
      const next = scatter(81);
      for (let i = 0; i < 210; i++) { const f = next() * 2 - 1, tall = 36 * Math.cos(f * 1.45), px = f * 54, py = -next() * tall; c.fillStyle = mix(LOOK.autumn.leaf[i % 3], SHADOW, (1 + py / 40) * 0.2); c.beginPath(); c.ellipse(px, py, 6.4, 3.3, next() * 3, 0, Math.PI * 2); c.fill(); }
      c.save(); c.translate(38, -10); pumpkin(c, 13); c.restore();
    });
  }
}

// Fairy lights along the caravan's roof, in three loops: `each` gets a place and a colour.
const BULBS = ['#FFD98A', '#FF9FB0', '#9CE0C4', '#A9C8FF'];
function fairyLights(each) {
  for (let i = 0; i <= 18; i++) { const f = (i % 6) / 6, x = VAN.left + 14 + (i / 18) * (VAN.w - 28), y = VAN.top + 6 + Math.sin(f * Math.PI) * 11; each(x, y, BULBS[i % 4], i); }
}

// Home: a plump cream caravan with a pink stripe, curtains, flower boxes and a striped awning.
function caravan(ctx, doorX, t, season, mine) {
  const g = PARK.groundY, { left, w, h, top } = VAN, L = LOOK[season];
  if (mine && ['winter', 'autumn'].includes(season)) drawSmoke(ctx, left + 74, top - 34, t);
  sprite(ctx, `caravan-${season}`, left - 44, top - 44, w + 90, h + 82, (c) => {
    c.translate(44 - left, 44 - top);
    const pink = '#EC98B4', next = scatter(83), foot = g - 30;
    dot(c, left + w / 2, g + 1, 172, alpha(SHADOW, 0.3), 8);
    // The bar it is towed by, the legs that keep it level, and a little chimney.
    c.strokeStyle = STEEL; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(left + 14, foot + 2); c.lineTo(left - 32, foot + 9); c.stroke(); ball(c, left - 33, foot + 9, 5.5, STEEL); rr(c, left - 26, foot + 8, 5, 22, 2, STEEL);
    for (const px of [left + 20, left + w - 26]) rr(c, px, foot - 2, 6, 32, 2, STEEL);
    rr(c, left + 68, top - 26, 13, 28, 3, fade(c, left + 68, 0, left + 81, 0, '#D9CFE4', '#9A8FB0')); rr(c, left + 63, top - 30, 23, 7, 3.5, '#8C82A8');
    c.beginPath(); c.moveTo(left + 44, top); c.lineTo(left + w - 50, top); c.bezierCurveTo(left + w - 12, top, left + w + 4, top + 34, left + w, top + 78); c.lineTo(left + w - 4, foot - 16); c.quadraticCurveTo(left + w - 6, foot, left + w - 22, foot); c.lineTo(left + 22, foot); c.quadraticCurveTo(left + 4, foot, left + 2, foot - 18); c.lineTo(left, top + 56); c.bezierCurveTo(left - 2, top + 20, left + 12, top, left + 44, top); c.closePath();
    c.save(); c.clip();
    c.fillStyle = fade(c, 0, top, 0, foot, '#FFFFFF', '#FFF7E6', '#F0E0D8'); c.fillRect(left - 10, top - 5, w + 20, h + 10);
    c.fillStyle = fade(c, left, 0, left + w, 0, lighter(pink, 0.3), pink, darker(pink, 0.1)); c.beginPath(); c.moveTo(left - 6, top + 100); c.bezierCurveTo(left + 90, top + 82, left + 190, top + 110, left + w + 6, top + 92); c.lineTo(left + w + 6, top + 110); c.bezierCurveTo(left + 190, top + 128, left + 90, top + 100, left - 6, top + 118); c.closePath(); c.fill();
    rr(c, left - 4, foot - 12, w + 8, 12, 0, alpha(SHADOW, 0.12)); rr(c, left + 30, top + 4, w - 90, 5, 2.5, 'rgba(255,255,255,0.95)');
    c.restore();
    if (L.snow) snowCap(c, left + 24, top + 5, w - 52, 11, 6);
    for (const wx of [left + 24, left + 210]) {
      const wy = top + 28;
      rr(c, wx - 5, wy - 5, 74, 56, 15, '#FFFFFF'); rr(c, wx, wy, 64, 46, 11, fade(c, 0, wy, 0, wy + 46, '#BFD8F0', '#FFF0CF'));
      c.save(); rr(c, wx, wy, 64, 46, 11); c.clip();
      for (const s of [0, 1]) { const e = wx + s * 64, d = s ? -1 : 1; c.fillStyle = '#FFD9E2'; c.beginPath(); c.moveTo(e, wy); c.lineTo(e + d * 28, wy); c.quadraticCurveTo(e + d * 24, wy + 23, e + d * 7, wy + 28); c.quadraticCurveTo(e + d * 13, wy + 38, e + d * 12, wy + 46); c.lineTo(e, wy + 46); c.closePath(); c.fill(); for (const k of [6, 13]) dot(c, e + d * k, wy + 9 + k * 0.7, 1.8, '#FFFFFF'); }
      c.restore(); rr(c, wx + 31, wy, 2.4, 46, 1.2, 'rgba(255,255,255,0.9)');
      for (let i = 0; i < 24; i++) dot(c, wx + 1 + next() * 62, wy + 48 - next() * 6, 2.8 + next(), i % 3 ? mix(L.grass, '#5FA36E', L.snow ? 0.8 : 0.4) : L.blooms[i % L.blooms.length]);
      rr(c, wx - 4, wy + 49, 72, 10, 4, fade(c, 0, wy + 49, 0, wy + 59, '#D9A98A', '#B98872'));
    }
    // The door, its steps and a mat.
    rr(c, doorX - 27, top + 26, 54, foot - top - 24, [17, 17, 3, 3], '#FFFFFF'); rr(c, doorX - 23, top + 30, 46, foot - top - 29, [14, 14, 2, 2], fade(c, doorX - 23, 0, doorX + 23, 0, '#A9DCCB', '#7DC3B0', '#66A698'));
    rr(c, doorX - 13, top + 44, 26, 30, 11, '#CFE7F6'); c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.6; c.stroke(); dot(c, doorX + 16, top + 88, 3.2, '#FFE3A0'); c.fillStyle = '#F0868F'; c.beginPath(); c.moveTo(doorX, top + 104); c.bezierCurveTo(doorX - 13, top + 95, doorX - 5, top + 85, doorX, top + 92); c.bezierCurveTo(doorX + 5, top + 85, doorX + 13, top + 95, doorX, top + 104); c.fill();
    for (let k = 0; k < 6; k++) { const ax = doorX - 37 + k * 12.4; c.fillStyle = k % 2 ? '#FFFBF4' : pink; c.beginPath(); c.moveTo(ax + 2, top + 16); c.lineTo(ax + 13, top + 16); c.lineTo(ax + 12.4, top + 27); c.arc(ax + 6.2, top + 27, 6.2, 0, Math.PI); c.closePath(); c.fill(); }
    rr(c, doorX - 27, foot, 54, 13, 3, fade(c, 0, foot, 0, foot + 13, '#F2E4D6', '#CDB9BC')); rr(c, doorX - 35, foot + 13, 70, 18, 4, fade(c, 0, foot + 13, 0, foot + 31, '#F2E4D6', '#CDB9BC'));
    const wheel = left + 80; c.fillStyle = alpha(SHADOW, 0.45); c.beginPath(); c.arc(wheel, g - 20, 27, Math.PI, 0); c.fill(); ball(c, wheel, g - 19, 21, '#5A5276'); dot(c, wheel, g - 19, 11, '#FFFBF4'); dot(c, wheel, g - 19, 5, pink);
    for (const [px, tall] of [[doorX - 62, 17], [doorX + 44, 17], [doorX + 72, 12]]) { flowerBed(c, px, g - tall + 2, 21, season, Math.round(px)); c.fillStyle = fade(c, px, 0, px + 21, 0, '#E9A78C', '#C47F72'); c.beginPath(); c.moveTo(px, g - tall); c.lineTo(px + 21, g - tall); c.lineTo(px + 18, g + 1); c.lineTo(px + 3, g + 1); c.closePath(); c.fill(); }
  });
  ctx.save(); ctx.strokeStyle = '#8C82A8'; ctx.lineWidth = 1.2; ctx.beginPath(); fairyLights((x, y, _, i) => (i ? ctx.lineTo(x, y - 2) : ctx.moveTo(x, y - 2))); ctx.stroke(); ctx.restore();
  fairyLights((x, y, colour) => dot(ctx, x, y + 1, 2.8, colour, 3.6));
}
