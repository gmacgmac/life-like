// Your room in a Stay Away hotel (D130, D131, D154). Every room has a bed under a window and a little
// kitchen; the TV room adds a sofa and a TV; the suite is posher again, with a dinner table under a
// chandelier and glass doors to your own garden, in the season and the light of the day.

import { ROOM_LAYOUT, TABLE_SEAT } from './hotel.js';
import { STYLE, FLOOR, GOLD, airOf, eveningOf, walls, lampLight, chandelier, seatBack, seatFront, plant, trough, shell, diamond } from './hotelstyle.js';
import { drawHotelWindow } from './interior.js';
import { drawOutlook, outlookLight } from './outlook.js';
import { sitter } from './lobby.js';
import { drawCharacter } from './character.js';
import { drawGroundShadow } from './effects.js';
import { lookFromSeed } from './looks.js';
import { signBoard } from './sign.js';
import { azulejos } from './spainhouses.js';
import { palm } from './spaincoast.js';
import { cypress } from './italyhills.js';
import { LOOK, drawTree, drawWeather, halo, leafBall } from './scenery.js';
import { twinkles } from './abroad.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';

const g = FLOOR;

// `sat` is you, sitting down somewhere ({ x, look, breath, facing }); `asleep` is you in bed.
export function drawRoom(ctx, view, { at, room, t, camera = 0, season, time, shower = 0, channel = null, flowers = 0, sat = null, asleep = null }) {
  const L = ROOM_LAYOUT[room], S = STYLE[at], posh = room === 'suite', wallTo = L.glassX ?? L.width;
  const air = airOf(at, { season, time, shower, t }), evening = eveningOf(at, time), seen = (x, reach) => x + reach > camera && x - reach < camera + view.width;
  ctx.save(); ctx.translate(-camera, 0);
  if (posh && seen((wallTo + L.width) / 2, 260)) garden(ctx, view, at, L, air, t, evening, sat, camera);
  ctx.save(); ctx.beginPath(); ctx.rect(camera, 0, Math.min(view.width, wallTo - camera), view.height); ctx.clip();
  walls(ctx, at, wallTo, view.height, [[L.bedX + 30, 210], ...(L.sofaX ? [[L.sofaX + 70, 150]] : []), ...(posh ? [[L.tableX + 6, 160]] : [])], room);
  // Clear of the card in the corner of the screen, where there is room to be.
  const over = L.sofaX ? 38 : 0;
  drawHotelWindow(ctx, at, { x: L.bedX - 84 + over, y: 142, w: 168, h: 124 }, air);
  if (flowers > 0) vase(ctx, L.bedX + 78 + over, 272, flowers, S);
  if (posh) drawHotelWindow(ctx, at, { x: 1070, y: 130, w: 176, h: 136 }, air);
  door(ctx, L.doorX, at);
  picture(ctx, L.sofaX ? L.sofaX - 6 : 518, 196, at);
  bed(ctx, L.bedX, at, room, asleep, t);
  bedside(ctx, L.bedX + 146, at);
  kitchen(ctx, L.kitchenX, at);
  if (L.tvX) {
    seatBack(ctx, L.sofaX, 124, S.accent); if (sat?.what === 'tv') sitter(ctx, sat.look, sat.x, sat.breath, 1); seatFront(ctx, L.sofaX, 124, S.accent);
    floorLamp(ctx, L.sofaX - 104, S); tv(ctx, L.tvX, t, channel, S);
  } else plant(ctx, 880, at);
  if (posh) { plant(ctx, 1372, at); chandelier(ctx, L.tableX, 96, t, S.accent); table(ctx, L.tableX, S, sat?.what === 'dine' ? sat : null); }
  const lamps = [[L.bedX + 146, g - 112, 230], ...(L.sofaX ? [[L.sofaX - 104, g - 156, 260]] : [[700, 60, 300]]), ...(posh ? [[L.tableX, 92, 380]] : [])];
  if (!L.sofaX) pendant(ctx, 700, S);
  ctx.save(); ctx.translate(camera, 0); lampLight(ctx, view.width, view.height, lamps.map(([x, ...rest]) => [x - camera, ...rest]), evening); ctx.restore();
  if (channel !== null) { ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, L.tvX, g - 112, 150, '#A8D8F4', 0.18 + 0.3 * evening + 0.03 * Math.sin(t * 9)); ctx.restore(); screen(ctx, L.tvX, t, channel); }
  ctx.restore();
  if (posh) glassDoors(ctx, wallTo, S);
  ctx.restore();
}

function door(ctx, x, at) {
  const S = STYLE[at], top = g - 212;
  sprite(ctx, `room-door-${at}`, x - 54, top - 12, 108, 224, (c) => {
    c.translate(54 - x, 12 - top); const arch = at === 'italy' || at === 'spain' ? 43 : 20;
    rr(c, x - 46, top - 8, 92, 220, [arch + 3, arch + 3, 4, 4], fade(c, x - 46, 0, x + 46, 0, '#FFFFFF', lighter(S.trim, 0.1))); rr(c, x - 38, top, 76, 212, [arch, arch, 3, 3], fade(c, x - 38, 0, x + 38, 0, lighter(S.second, 0.36), S.second, darker(S.second, 0.12)));
    rr(c, x - 26, top + 26, 52, 70, [arch * 0.6, arch * 0.6, 8, 8], alpha('#FFFFFF', 0.22)); rr(c, x - 26, top + 110, 52, 84, 8, alpha('#FFFFFF', 0.16)); ball(c, x + 28, top + 116, 5, GOLD);
    dot(c, x, top + 56, 15, '#FFFDF6'); if (at === 'seaside') shell(c, x, top + 56, 9, S.accent); else diamond(c, x, top + 56, 9, S.accent);
  });
  signBoard(ctx, x, top - 31, 'WAY OUT', { h: 24, size: 12, colour: '#5F9E78' });
}

// The quilt in each hotel's own pattern, and grander the better the room is.
function pattern(c, x, y, w, h, at, room) {
  const S = STYLE[at], base = room === 'suite' ? S.second : room === 'tv' ? S.accent : lighter(S.accent, 0.42);
  c.fillStyle = fade(c, 0, y, 0, y + h, lighter(base, 0.22), base); c.fillRect(x, y, w, h);
  if (at === 'seaside') for (let k = 0; k * 26 < w; k++) rr(c, x + k * 26, y, 12, h, 0, 'rgba(255,255,255,0.5)');
  for (let row = 0; row * 24 < h; row++) for (let k = 0; k * 30 < w; k++) { const px = x + 14 + k * 30 + (row % 2) * 15, py = y + 13 + row * 24; if (at === 'seaside') { if (k % 2) shell(c, px, py, 6, '#FFFFFF'); } else if (at === 'high') { for (let q = 0; q < 5; q++) dot(c, px + Math.cos(q * 1.257) * 3.6, py + Math.sin(q * 1.257) * 3.6, 2.8, '#FFE6D6'); dot(c, px, py, 2.2, GOLD); } else if (at === 'italy') { c.fillStyle = 'rgba(255,248,230,0.7)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(px + s * 4, py, 6, 2.6, s * 0.7, 0, Math.PI * 2); c.fill(); } } else if (at === 'france') diamond(c, px, py, 6, k % 2 ? '#FFFFFF' : GOLD); else { dot(c, px, py, 6, '#FFFFFF'); dot(c, px, py, 3.4, S.accent); } }
  c.fillStyle = fade(c, 0, y, 0, y + h, 'rgba(255,255,255,0.32)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.2)); c.fillRect(x, y, w, h);
}
function bed(ctx, x, at, room, asleep, t) {
  const S = STYLE[at], posh = room === 'suite', wood = posh ? lighter(S.wood, 0.1) : S.wood, tall = posh ? 176 : 150;
  sprite(ctx, `hotel-bed-${at}-${posh}`, x - 130, g - tall - 16, 262, tall + 24, (c) => {
    c.translate(130 - x, tall + 16 - g); dot(c, x, g + 1, 120, alpha(SHADOW, 0.28), 6);
    rr(c, x + 96, g - tall, 22, tall + 1, [14, 14, 4, 4], fade(c, x + 96, 0, x + 118, 0, lighter(wood, 0.4), wood)); rr(c, x + 88, g - tall + 14, 12, tall - 70, 6, S.accent); ball(c, x + 107, g - tall, 9, GOLD); rr(c, x - 119, g - 98, 17, 99, [9, 9, 4, 4], fade(c, x - 119, 0, x - 102, 0, lighter(wood, 0.4), wood)); ball(c, x - 110.5, g - 98, 8, GOLD);
    rr(c, x - 104, g - 78, 204, 40, 12, fade(c, 0, g - 78, 0, g - 38, '#FFFFFF', '#E9DFF0')); rr(c, x - 106, g - 44, 208, 34, 6, fade(c, 0, g - 44, 0, g - 10, wood, darker(wood, 0.2)));
    for (const [dx, w, dy] of [[40, 64, -108], [34, 44, -96]]) rr(c, x + dx, g + dy, w, dy < -100 ? 38 : 26, 15, fade(c, 0, g + dy, 0, g + dy + 36, '#FFFFFF', dy < -100 ? '#E6DCF0' : lighter(S.accent, 0.4)));
  });
  if (asleep) {
    ctx.save(); ctx.translate(x - 96, g - 95); ctx.rotate(Math.PI / 2); drawCharacter(ctx, asleep, { x: 0, y: 0, height: 190, facing: -1, pose: { breath: t * 1.2 }, eyesClosed: true }); ctx.restore();
  }
  const y = asleep ? g - 122 : g - 91;
  sprite(ctx, `hotel-quilt-${at}-${room}-${!!asleep}`, x - 112, y - 4, 172, g - y - 22, (c) => { c.translate(112 - x, 4 - y); c.save(); rr(c, x - 108, y, 152, g - y - 28, 14); c.clip(); pattern(c, x - 108, y, 154, g - y - 28, at, room); c.restore(); rr(c, x + 30, y - 2, 22, g - y - 32, 10, fade(c, x + 30, 0, x + 52, 0, '#FFFFFF', '#F1E4EE')); });
}
function bedside(ctx, x, at) {
  const S = STYLE[at];
  sprite(ctx, `hotel-bedside-${at}`, x - 36, g - 146, 72, 152, (c) => {
    c.translate(36, 146); dot(c, 0, 1, 26, alpha(SHADOW, 0.26), 4.6); for (const s of [-1, 1]) rr(c, s * 16 - 3, -14, 6, 15, 3, darker(S.wood, 0.2));
    rr(c, -24, -62, 48, 52, 9, fade(c, -24, 0, 24, 0, lighter(S.wood, 0.4), S.wood)); rr(c, -18, -52, 36, 17, 5, alpha('#FFFFFF', 0.3)); rr(c, -18, -32, 36, 17, 5, alpha('#FFFFFF', 0.3)); ball(c, 0, -43.5, 3, GOLD); ball(c, 0, -23.5, 3, GOLD); rr(c, -28, -68, 56, 9, 4.5, lighter(S.trim, 0.3));
    ball(c, 0, -80, 11, lighter(S.second, 0.2), 12); rr(c, -1.6, -100, 3.2, 12, 1.6, GOLD); c.fillStyle = fade(c, 0, -136, 0, -98, '#FFFDF2', lighter(S.accent, 0.42)); c.beginPath(); c.moveTo(-13, -136); c.lineTo(13, -136); c.quadraticCurveTo(22, -116, 25, -99); c.quadraticCurveTo(0, -93, -25, -99); c.quadraticCurveTo(-22, -116, -13, -136); c.fill();
  });
}
const pendant = (ctx, x, S) => sprite(ctx, `hotel-pendant-${S.accent}`, x - 40, 14, 80, 66, (c) => { c.translate(40, 0); rr(c, -1.2, 0, 2.4, 24, 1.2, '#B9A9BE'); dot(c, 0, 56, 9, '#FFF6D8', 7); c.fillStyle = fade(c, -34, 0, 34, 0, lighter(S.accent, 0.5), S.accent, darker(S.accent, 0.14)); c.beginPath(); c.moveTo(-9, 22); c.quadraticCurveTo(30, 28, 34, 54); c.quadraticCurveTo(0, 61, -34, 54); c.quadraticCurveTo(-30, 28, 9, 22); c.fill(); });
const floorLamp = (ctx, x, S) => sprite(ctx, `hotel-lamp-${S.accent}`, x - 38, g - 194, 76, 200, (c) => { c.translate(38, 194); dot(c, 0, 1, 22, alpha(SHADOW, 0.26), 4); rr(c, -18, -7, 36, 8, 4, S.wood); rr(c, -2.4, -146, 4.8, 142, 2.4, fade(c, -3, 0, 3, 0, lighter(S.wood, 0.4), S.wood)); c.fillStyle = fade(c, 0, -186, 0, -138, '#FFFDF2', lighter(S.accent, 0.35)); c.beginPath(); c.moveTo(-17, -186); c.lineTo(17, -186); c.quadraticCurveTo(28, -160, 31, -140); c.quadraticCurveTo(0, -132, -31, -140); c.quadraticCurveTo(-28, -160, -17, -186); c.fill(); });

// A little framed picture of the place you are in.
function picture(ctx, x, y, at) {
  const S = STYLE[at];
  sprite(ctx, `hotel-picture-${at}`, x - 48, y - 40, 96, 84, (c) => {
    c.translate(48, 40); rr(c, -41, -31, 84, 68, 9, alpha(SHADOW, 0.22)); rr(c, -42, -34, 84, 68, 9, fade(c, -42, 0, 42, 0, lighter(GOLD, 0.4), GOLD)); c.save(); rr(c, -34, -26, 68, 52, 5); c.clip();
    c.fillStyle = fade(c, 0, -26, 0, 26, at === 'france' ? '#F9B7C6' : '#A9D8F4', '#FFF0D2'); c.fillRect(-34, -26, 68, 52);
    if (at === 'seaside') { c.fillStyle = '#6FB4E0'; c.fillRect(-34, 4, 68, 24); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(18, -4, 16, 2); c.lineTo(0, 2); c.fill(); c.fillStyle = '#F0909C'; c.beginPath(); c.moveTo(-2, -12); c.lineTo(-13, 2); c.lineTo(-2, 2); c.fill(); rr(c, -16, 4, 34, 8, [2, 2, 8, 8], '#E58A98'); }
    else if (at === 'high') for (const [dx, h, colour] of [[-30, 26, '#F3C9C0'], [-9, 34, '#F6DDB8'], [13, 28, '#C9DDEB']]) { rr(c, dx, 26 - h, 19, h, 2, colour); c.fillStyle = '#B98A92'; c.beginPath(); c.moveTo(dx - 2, 27 - h); c.lineTo(dx + 9.5, 14 - h); c.lineTo(dx + 21, 27 - h); c.fill(); rr(c, dx + 6, 33 - h, 6, 7, 2, '#FFE3A6'); }
    else if (at === 'italy') { dot(c, 0, 30, 52, '#A8CB92', 20); dot(c, 30, 32, 40, '#8FBA84', 18); for (const [dx, h] of [[-22, 28], [-13, 34], [16, 30]]) cypress(c, dx, 18, h); }
    else if (at === 'france') { dot(c, 14, 2, 10, '#FFE9A0'); c.fillStyle = '#A8788E'; c.beginPath(); c.moveTo(-20, 26); c.quadraticCurveTo(-5, 4, -2, -22); c.lineTo(2, -22); c.quadraticCurveTo(5, 4, 20, 26); c.lineTo(11, 26); c.quadraticCurveTo(0, 8, -11, 26); c.fill(); }
    else { c.fillStyle = '#7CC4DC'; c.fillRect(-34, 8, 68, 20); dot(c, 18, -10, 8, '#FFD766'); c.save(); c.translate(-10, 24); c.scale(0.2, 0.2); palm(c, 0, 0, 0); c.restore(); dot(c, 0, 30, 40, '#F6DFB4', 9); }
    c.restore();
  });
}

// The kitchen: cupboards, a round fridge, a counter with a hob and a sink.
function kitchen(ctx, k, at) {
  const S = STYLE[at], paint = mix(S.accent, '#FFF6EA', 0.5);
  sprite(ctx, `hotel-kitchen-${at}`, k - 104, g - 232, 220, 238, (c) => {
    c.translate(104, 232); dot(c, 6, 1, 104, alpha(SHADOW, 0.27), 6);
    if (at === 'spain' || at === 'seaside') azulejos(c, -90, -142, 140, 46, 14); else rr(c, -90, -142, 140, 46, 8, alpha('#FFFFFF', 0.5));
    for (let i = 0; i < 2; i++) { rr(c, -92 + i * 72, -216, 69, 66, 11, fade(c, 0, -216, 0, -150, lighter(paint, 0.45), paint)); rr(c, -85 + i * 72, -209, 55, 52, 8, alpha('#FFFFFF', 0.3)); ball(c, -57 + i * 58, -164, 3.4, GOLD); }
    rr(c, -90, -84, 140, 84, 8, fade(c, 0, -84, 0, 0, lighter(paint, 0.35), paint)); for (let i = 0; i < 2; i++) { rr(c, -84 + i * 67, -72, 61, 62, 9, alpha('#FFFFFF', 0.32)); ball(c, -32 + i * 14, -44, 3.4, GOLD); } rr(c, -97, -93, 153, 13, 6, fade(c, 0, -93, 0, -80, '#FFFFFF', '#E4D6E2'));
    // Hob with a pan, a tap over the sink, and a bowl of fruit.
    for (const dx of [-70, -38]) dot(c, dx, -93, 14, '#6E6590', 3); rr(c, -86, -113, 34, 18, [3, 3, 9, 9], fade(c, -86, 0, -52, 0, '#FFB9B4', '#E08891')); rr(c, -52, -109, 16, 5, 2.5, '#C98A80');
    c.strokeStyle = '#B9C4DA'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, -95); c.lineTo(24, -118); c.quadraticCurveTo(24, -128, 13, -128); c.quadraticCurveTo(6, -128, 6, -119); c.stroke(); rr(c, -8, -95, 30, 5, 2.5, '#B4C8DC'); for (const [dx, dy, colour] of [[-24, -103, '#FF9F7A'], [-15, -105, '#FFD766'], [-19, -111, '#9FD08F']]) ball(c, dx, dy, 6, colour); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-33, -102); c.lineTo(-7, -102); c.quadraticCurveTo(-10, -92, -20, -92); c.quadraticCurveTo(-30, -92, -33, -102); c.fill();
    rr(c, 56, -160, 52, 160, 17, fade(c, 56, 0, 108, 0, lighter(S.second, 0.62), lighter(S.second, 0.4), lighter(S.second, 0.18))); rr(c, 57, -108, 50, 2.4, 1.2, alpha(SHADOW, 0.35)); rr(c, 63, -136, 5, 20, 2.5, '#FFFDF6'); rr(c, 63, -98, 5, 32, 2.5, '#FFFDF6'); rr(c, 74, -152, 24, 7, 3.5, 'rgba(255,255,255,0.55)'); for (const [dx, dy, colour] of [[82, -84, '#FFD766'], [92, -70, '#F59DB8'], [80, -58, '#8FD0E8']]) dot(c, dx, dy, 4, colour);
  });
}

const TV = { x: -66, y: -164, w: 132, h: 84 };
function tv(ctx, x, t, channel, S) {
  sprite(ctx, `hotel-tv-${S.accent}`, x - 88, g - 200, 176, 206, (c) => {
    c.translate(88, 200); dot(c, 0, 1, 74, alpha(SHADOW, 0.28), 6); for (const s of [-1, 1]) rr(c, s * 58 - 5, -14, 10, 15, 4, darker(S.wood, 0.25));
    rr(c, -74, -62, 148, 54, 12, fade(c, 0, -62, 0, -8, lighter(S.wood, 0.35), S.wood)); for (const s of [-1, 1]) { rr(c, s * 36 - 32, -54, 64, 38, 8, alpha('#FFFFFF', 0.24)); ball(c, s * 10, -35, 3.4, GOLD); }
    c.strokeStyle = '#A79BB8'; c.lineWidth = 3; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -172); c.lineTo(s * 17, -190); c.stroke(); dot(c, s * 17, -191, 3.4, S.accent); }
    rr(c, -78, -174, 156, 108, 20, fade(c, 0, -174, 0, -66, lighter(S.accent, 0.5), S.accent)); rr(c, -24, -67, 48, 7, 3.5, darker(S.accent, 0.2)); rr(c, TV.x, TV.y, TV.w, TV.h, 13, '#5C5478'); c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.moveTo(-40, -164); c.lineTo(-12, -164); c.lineTo(-46, -80); c.lineTo(-62, -80); c.closePath(); c.fill(); for (let k = 0; k < 3; k++) dot(c, 48 + k * 9, -73, 2.6, '#FFFDF6');
  });
  if (channel !== null) screen(ctx, x, t, channel);
}
// What is on: cartoons, the news or nature.
function screen(ctx, x, t, channel) {
  const { w, h } = TV;
  ctx.save(); ctx.translate(x + TV.x, g + TV.y); rr(ctx, 0, 0, w, h, 13); ctx.clip();
  if (channel === 0) {
    // A bouncy ball with a face, off over the hills.
    ctx.fillStyle = fade(ctx, 0, 0, 0, h, '#8FD0F2', '#FFF1CF'); ctx.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) dot(ctx, ((k * 58 - t * 26) % 232 + 232) % 232 - 40, h + 14, 40, k % 2 ? '#9BD48F' : '#83C888', 34); for (let k = 0; k < 3; k++) { const cx = ((k * 60 - t * 9) % 180 + 180) % 180 - 20; dot(ctx, cx, 17 + k * 7, 11, 'rgba(255,255,255,0.85)', 5); dot(ctx, cx + 6, 14 + k * 7, 7, 'rgba(255,255,255,0.85)', 5); }
    const b = Math.abs(Math.sin(t * 3.6)), y = h - 22 - b * 34; dot(ctx, w / 2, h - 7, 11 - b * 4, alpha(SHADOW, 0.25), 2.6); ctx.save(); ctx.translate(w / 2, y); ctx.scale(1 + (b < 0.2 ? 0.16 : 0), 1 - (b < 0.2 ? 0.16 : 0)); ball(ctx, 0, 0, 13, '#F28FA9'); for (const s of [-1, 1]) { dot(ctx, s * 4.6, -2, 1.9, '#4A3F5C', 2.5); dot(ctx, s * 8, 3, 2.4, 'rgba(255,255,255,0.5)', 1.6); } ctx.strokeStyle = '#4A3F5C'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 2, 4, 0.3, Math.PI - 0.3); ctx.stroke(); ctx.restore();
  } else if (channel === 1) {
    ctx.fillStyle = fade(ctx, 0, 0, 0, h, '#8CA6E4', '#C6D4F6'); ctx.fillRect(0, 0, w, h); dot(ctx, 100, 28, 19, 'rgba(255,255,255,0.4)'); dot(ctx, 100, 28, 13, '#FFD766');
    drawCharacter(ctx, { ...lookFromSeed(77), top: 'jacket', topColour: 'rose', extras: [], mood: 'happy' }, { x: 48, y: 142, height: 136, facing: 1, pose: { breath: t * 1.5 } });
    rr(ctx, 14, 58, 70, 30, 7, '#FFFDF8'); rr(ctx, 0, h - 16, w, 16, 0, '#E07C84'); ctx.fillStyle = '#FFFFFF'; ctx.font = "700 9.5px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif"; ctx.fillText('NEWS  ·  A LOVELY DAY TOMORROW  ·  NEWS  ·  TRAINS ON TIME  ·', w - ((t * 34) % 480), h - 4.6);
  } else {
    ctx.fillStyle = fade(ctx, 0, 0, 0, h, '#FFD9B8', '#FFF3DC'); ctx.fillRect(0, 0, w, h); dot(ctx, 30, 24, 10, '#FFFFFF'); dot(ctx, 36, 94, 70, '#B4D9A6', 38); dot(ctx, 110, 96, 66, '#8FC48F', 34); leafBall(ctx, 104, 44, 16, ['#6FA984', '#8CC48E', '#C3E3A6'], scatter(153), 20); rr(ctx, 101.5, 56, 5, 16, 2, '#A97C66');
    const p = (t * 0.12) % 1, dx = -20 + p * (w + 40), hop = Math.abs(Math.sin(t * 5)) * 7; ctx.save(); ctx.translate(dx, h - 14 - hop); dot(ctx, 0, 0, 9, '#C9A184', 6.6); dot(ctx, 8, -6, 5.4, '#D9B494'); for (const s of [0, 3]) { ctx.save(); ctx.translate(6 + s, -10); ctx.rotate(-0.2); dot(ctx, 0, -5, 1.8, '#D9B494', 6); ctx.restore(); } dot(ctx, 10, -7, 1, '#4A3F5C'); dot(ctx, -9, -1, 3, '#FFFFFF'); ctx.restore();
    for (let k = 0; k < 2; k++) { const bx = ((t * 16 + k * 70) % (w + 30)) - 15, by = 18 + k * 9 + Math.sin(t * 2 + k) * 3, flap = Math.sin(t * 9 + k) * 4; ctx.strokeStyle = '#8C82A8'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 7, by - flap); ctx.quadraticCurveTo(bx - 3, by - 3, bx, by); ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by - flap); ctx.stroke(); }
  }
  ctx.restore();
}

// A vase on the windowsill with a flower for each one you picked.
function vase(ctx, x, sill, n, S) {
  const colours = ['#F28FA9', '#FFD766', '#FFFFFF', '#B79BE8', '#FFAE7A'], many = Math.min(n, 7);
  sprite(ctx, `hotel-vase-${many}-${S.accent}`, x - 30, sill - 66, 60, 70, (c) => {
    c.translate(30, 66);
    for (let k = 0; k < many; k++) { const f = many === 1 ? 0.5 : k / (many - 1), fx = -20 + f * 40, fy = -38 - Math.sin(f * Math.PI) * 14; c.strokeStyle = '#86BB88'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(fx * 0.3, fy * 0.7, fx, fy); c.stroke(); for (let q = 0; q < 6; q++) dot(c, fx + Math.cos(q * 1.047) * 4.4, fy + Math.sin(q * 1.047) * 4.4, 3.3, colours[k % 5]); dot(c, fx, fy, 2.7, k % 5 === 1 ? '#E59A5A' : '#FFE08A'); }
    c.fillStyle = fade(c, -11, 0, 11, 0, '#FFFFFF', lighter(S.second, 0.3), S.second); c.beginPath(); c.moveTo(-6, -22); c.lineTo(6, -22); c.bezierCurveTo(5, -15, 14, -12, 11, -3); c.quadraticCurveTo(9, 1, 0, 1); c.quadraticCurveTo(-9, 1, -11, -3); c.bezierCurveTo(-14, -12, -5, -15, -6, -22); c.fill();
  });
}

// The posh dinner table, with a tall chair at each end. You sit in the one on the right.
function table(ctx, x, S, sat) {
  const chair = (cx, side) => sprite(ctx, `posh-chair-${side}-${S.accent}`, cx - 34, g - 168, 68, 174, (c) => { c.translate(34, 168); dot(c, 0, 1, 26, alpha(SHADOW, 0.26), 4.4); for (const s of [-1, 1]) rr(c, s * 18 - 3.5, -46, 7, 47, 3, S.wood); rr(c, side * 20 - 7, -160, 14, 124, 7, fade(c, side * 20 - 7, 0, side * 20 + 7, 0, lighter(S.wood, 0.4), S.wood)); rr(c, side * 14 - 6, -150, 12, 84, 6, S.accent); ball(c, side * 20, -161, 5, GOLD); });
  const seat = (cx) => sprite(ctx, `posh-seat-${S.accent}`, cx - 32, g - 60, 64, 26, (c) => { c.translate(32, 60); rr(c, -27, -52, 54, 16, 8, fade(c, 0, -52, 0, -36, lighter(S.accent, 0.35), S.accent)); });
  chair(x - TABLE_SEAT, -1); seat(x - TABLE_SEAT); chair(x + TABLE_SEAT, 1);
  if (sat) sitter(ctx, sat.look, sat.x, sat.breath, -1, g - 44);
  seat(x + TABLE_SEAT);
  sprite(ctx, `posh-table-${S.accent}`, x - 106, g - 150, 212, 158, (c) => {
    c.translate(106, 150); dot(c, 0, 1, 84, alpha(SHADOW, 0.24), 6); for (const s of [-1, 1]) rr(c, s * 62 - 6, -60, 12, 61, 5, fade(c, s * 62 - 6, 0, s * 62 + 6, 0, lighter(S.wood, 0.3), S.wood));
    c.fillStyle = fade(c, 0, -92, 0, -40, '#FFFFFF', '#EADFEF'); c.beginPath(); c.moveTo(-94, -90); c.lineTo(94, -90); c.lineTo(92, -50); for (let k = 0; k < 8; k++) c.quadraticCurveTo(92 - k * 23 - 11.5, -34, 92 - (k + 1) * 23, -50); c.closePath(); c.fill(); rr(c, -96, -96, 192, 12, 6, '#FFFFFF'); rr(c, -22, -95, 44, 46, [0, 0, 10, 10], alpha(S.accent, 0.55));
    for (const s of [-1, 1]) { dot(c, s * 48, -95, 22, '#F1E6F2', 5.4); dot(c, s * 48, -96, 21, '#FFFFFF', 4.8); dot(c, s * 48, -96, 14, lighter(S.accent, 0.62), 3); } for (const dx of [-11, 11]) { rr(c, dx - 6, -100, 12, 6, 3, GOLD); rr(c, dx - 3, -126, 6, 28, 3, '#FFFDF6'); }
    for (const [k, dx] of [-5, 5, 0].entries()) ball(c, dx, -102 - (k === 2 ? 6 : 0), 6, ['#F28FA9', '#FFFFFF', '#FFD766'][k]);
  });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const dx of [-11, 11]) halo(ctx, x + dx, g - 132, 28, '#FFD98A', 0.85); ctx.restore(); for (const dx of [-11, 11]) dot(ctx, x + dx, g - 131, 2.6, '#FFE9A8', 5.4);
}
// Your dinner, steaming.
export function drawPlate(ctx, x, t) {
  dot(ctx, x, g - 95, 23, '#EFE4F0', 6.6); dot(ctx, x, g - 96.6, 22, '#FFFFFF', 6); for (const [dx, dy, r, colour] of [[-7, -100, 6, '#F0B27A'], [3, -102, 7, '#E89A78'], [10, -99, 5, '#A8CF8E'], [-1, -99, 5, '#FFD98A']]) ball(ctx, x + dx, g + dy, r, colour, r * 0.78);
  ctx.lineCap = 'round'; for (let k = -1; k <= 1; k++) { const p = (t * 0.5 + (k + 1) / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(p * Math.PI)})`; ctx.lineWidth = 2.6; const y = g - 110 - p * 20, sx = x + k * 8; ctx.beginPath(); ctx.moveTo(sx, y); ctx.quadraticCurveTo(sx + 5, y - 7, sx, y - 13); ctx.quadraticCurveTo(sx - 5, y - 19, sx, y - 25); ctx.stroke(); }
}
// The waiter bringing room service: a silver dome on a tray.
export function drawWaiter(ctx, x, t, facing) {
  drawGroundShadow(ctx, x, g + 12, 25, 0.24);
  drawCharacter(ctx, { ...lookFromSeed(55), top: 'jacket', topColour: 'charcoal', legs: 'trousers', legColour: 'charcoal', extras: [], mood: 'happy' }, { x, y: g + 12, height: 180, facing, pose: { phase: t * 6, walk: 0.8, breath: t }, hold: [34, -98] });
  const tx = x + facing * 48; sprite(ctx, 'silver-dome', tx - 34, g - 136, 68, 40, (c) => { c.translate(34, 136); c.fillStyle = fade(c, -24, -124, 24, -98, '#FFFFFF', '#DDE3F0', '#B4BCD4'); c.beginPath(); c.arc(0, -101, 22, Math.PI, 0); c.fill(); ball(c, 0, -125, 4, '#DDE3F0'); rr(c, -31, -103, 62, 6, 3, fade(c, 0, -103, 0, -97, '#F4F6FC', '#A9B1CA')); dot(c, -9, -113, 4, 'rgba(255,255,255,0.9)', 6); });
}

// Your own garden, past the glass doors: grass, a tree that belongs there, a bench, a bed of
// flowers to pick and a little fountain. It has the season, the weather and the evening lights.
function garden(ctx, view, at, L, air, t, evening, sat, camera) {
  const from = L.glassX, w = L.width - from, S = STYLE[at], K = LOOK[air.season];
  ctx.save(); ctx.beginPath(); ctx.rect(from, 0, w, view.height); ctx.clip();
  ctx.save(); ctx.translate(from - 330, 0); drawOutlook(ctx, { width: 760, height: view.height, camera: 0 }, at, air, g - 66); ctx.restore();
  sprite(ctx, `hotel-garden-${at}-${air.season}`, from, g - 128, w, view.height - g + 128, (c) => {
    c.translate(-from, 128 - g); const next = scatter(154), leaf = K.snow ? ['#8CB4AC', '#A9CCC0', '#DCEBE4'] : air.season === 'autumn' ? ['#C98A62', '#E5A968', '#F6CE8A'] : ['#6FAE82', '#8FC893', '#C3E6AE'];
    for (let x = from - 10; x < L.width + 30; x += 26) leafBall(c, x, g - 74 + (next() - 0.5) * 6, 29, leaf, next, 22); if (K.snow) for (let x = from; x < L.width; x += 26) dot(c, x, g - 100, 17, '#FFFFFF', 6);
    c.fillStyle = fade(c, 0, g - 56, 0, view.height, lighter(K.grass, 0.25), K.grass); c.fillRect(from, g - 54, w, view.height - g + 60); for (let i = 0; i < 90; i++) { const x = from + next() * w, y = g - 46 + next() * 128; c.strokeStyle = K.snow ? 'rgba(255,255,255,0.8)' : alpha(darker(K.grass, 0.25), 0.4); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1, y - 4, x + 3, y - 7); c.stroke(); }
    c.fillStyle = fade(c, 0, g + 2, 0, g + 40, lighter(K.path, 0.3), K.path); rr(c, from - 20, g + 2, w + 40, 34, 8); c.fill(); for (let k = 0; k * 46 < w; k++) rr(c, from + 4 + k * 46, g + 6, 40, 26, 10, 'rgba(255,255,255,0.3)');
  });
  if (at === 'spain') palm(ctx, from + 100, g - 8, t); else if (at === 'italy') sprite(ctx, 'garden-cypress', from + 40, g - 250, 100, 246, (c) => { cypress(c, 26, 240, 180); cypress(c, 64, 244, 226); }); else drawTree(ctx, from + 98, g - 8, air.season, 3, t, 0.8);
  twinkles(ctx, from + 30, 120, L.width - 20, 104, t, 0.25 + evening * 0.75);
  // The bench, with you on it.
  const b = L.benchX; sprite(ctx, 'garden-bench-back', b - 72, g - 104, 144, 112, (c) => { c.translate(72, 104); dot(c, 0, 1, 62, alpha(SHADOW, 0.28), 5); for (const s of [-1, 1]) rr(c, s * 54 - 4, -92, 8, 92, 4, '#B98468'); for (const y of [-88, -70, -52]) rr(c, -62, y, 124, 12, 6, fade(c, 0, y, 0, y + 12, '#F0CBA4', '#CF9C78')); });
  if (sat?.what === 'rest') sitter(ctx, sat.look, sat.x, sat.breath, 1, g - 38);
  sprite(ctx, 'garden-bench-seat', b - 72, g - 48, 144, 52, (c) => { c.translate(72, 48); for (const s of [-1, 1]) rr(c, s * 50 - 5, -34, 10, 35, 4, '#A8785C'); rr(c, -66, -42, 132, 13, 6.5, fade(c, 0, -42, 0, -29, '#F6D6B0', '#D3A07C')); });
  trough(ctx, L.flowersX, 132, air.season, S.accent);
  const fx = L.width - 42; sprite(ctx, 'garden-fountain', fx - 46, g - 74, 92, 80, (c) => { c.translate(46, 74); dot(c, 0, 1, 40, alpha(SHADOW, 0.26), 5); rr(c, -7, -40, 14, 40, 5, '#E9DDEA'); rr(c, -20, -8, 40, 10, 5, '#F6EEF4'); c.fillStyle = fade(c, -36, 0, 36, 0, '#FFFFFF', '#DDD0E2'); c.beginPath(); c.moveTo(-36, -54); c.lineTo(36, -54); c.quadraticCurveTo(28, -32, 0, -32); c.quadraticCurveTo(-28, -32, -36, -54); c.fill(); dot(c, 0, -54, 36, '#FFFFFF', 6); dot(c, 0, -54, 31, '#A9DCF0', 4.4); });
  ctx.lineCap = 'round'; ctx.setLineDash([8, 5]); ctx.lineDashOffset = -t * 40; for (const s of [-1, 1]) for (const k of [10, 22]) { ctx.strokeStyle = 'rgba(190,230,246,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(fx, g - 56); ctx.quadraticCurveTo(fx + s * k * 0.5, g - 96, fx + s * k, g - 56); ctx.stroke(); } ctx.setLineDash([]);
  ctx.save(); ctx.translate(camera, 0); drawWeather(ctx, { ...view, camera }, air, true); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = outlookLight(at, air); ctx.fillRect(from, g - 130, w, view.height); ctx.restore();
  if (evening > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, from + w / 2, 120, 260, '#FFC77E', 0.4 * evening); ctx.restore(); }
  ctx.restore();
}
// The doors onto it, folded back.
const glassDoors = (ctx, x, S) => sprite(ctx, `glass-doors-${S.accent}`, x - 16, 34, 66, g - 26, (c) => { c.translate(16, -34); rr(c, -11, 38, 20, g - 34, [10, 10, 2, 2], fade(c, -11, 0, 9, 0, '#FFFFFF', mix(S.trim, S.accent, 0.3))); rr(c, 9, 52, 34, g - 48, [4, 14, 4, 4], 'rgba(255,255,255,0.26)'); c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; rr(c, 11, 54, 30, g - 52, [3, 12, 3, 3]); c.stroke(); for (const y of [170, 290]) rr(c, 11, y, 30, 4, 2, '#FFFFFF'); rr(c, 33, 250, 4, 22, 2, GOLD); });
