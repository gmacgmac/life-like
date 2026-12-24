// The lobby of a Stay Away hotel (D130, D154): the glass door to the street, a window on the place
// outside, armchairs, the front desk, something special to that hotel, and the tiny lift. Then the
// ride in the lift itself.

import { LOBBY } from './hotel.js';
import { STYLE, FLOOR, GOLD, airOf, eveningOf, walls, lampLight, chandelier, seatBack, seatFront, plant, seasonCorner, flags, trough, shell, diamond } from './hotelstyle.js';
import { drawHotelWindow } from './interior.js';
import { drawCharacter } from './character.js';
import { drawGroundShadow } from './effects.js';
import { lookFromSeed } from './looks.js';
import { signBoard, GOLD as SIGN_GOLD } from './sign.js';
import { azulejos } from './spainhouses.js';
import { pot } from './italyhouses.js';
import { LOOK, halo, leafBall } from './scenery.js';
import { SUNSET } from './sunset.js';
import { lightAtTime } from './scenery.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';

const g = FLOOR, SCREEN = '#4B4269', ART = 716;   // the lift's dark display, and where the special thing stands
const LAMPS = [[LOBBY.deskX, 92, 380], [624, 190, 200], [172, 190, 220]];

export function drawLobby(ctx, view, { at, name, t, guests, busy, liftOpen = 0, stops, season, time, shower = 0 }) {
  const S = STYLE[at], w = view.width, air = airOf(at, { season, time, shower, t }), evening = eveningOf(at, time);
  walls(ctx, at, w, view.height, [[500, 300]]);
  drawHotelWindow(ctx, at, { x: 278, y: 160, w: 128, h: 126 }, air);
  special(ctx, at, air, t, evening);
  flags(ctx, 290, w - 20, 30, season, t);
  wayOut(ctx, at, air);
  lift(ctx, at, liftOpen, stops);
  seasonCorner(ctx, 178, season, t, at);
  keys(ctx, at);
  signBoard(ctx, LOBBY.deskX, 112, name, { w: 232, h: 38, size: 20, colour: S.sign });
  chandelier(ctx, LOBBY.deskX, 74, t, S.accent, 0.78);
  for (const [x, y] of LAMPS.slice(1)) sconce(ctx, x, y, S);
  frontDesk(ctx, at, season, t);
  lampLight(ctx, w, view.height, LAMPS, evening);
  // The fire gives out light of its own, so the evening does not dim it.
  if (at === 'high') fire(ctx, ART, t, evening);
  // Guests: two in armchairs, then two queuing at the desk, then two waiting for the lift.
  const spots = [[262, 'sit'], [350, 'sit'], [440, 'stand'], [395, 'stand'], [690, 'stand'], [745, 'stand']];
  for (const [x, how] of spots) if (how === 'sit') seatBack(ctx, x, 62, S.accent);
  spots.slice(0, guests).forEach(([x, how], i) => {
    const look = lookFromSeed(200 + i * 7);
    if (how === 'sit') { sitter(ctx, look, x, t + i, 1); return; }
    drawGroundShadow(ctx, x, g + 10, 25, 0.24); drawCharacter(ctx, look, { x, y: g + 10, height: 176, facing: 1, pose: { breath: t + i } });
  });
  for (const [x, how] of spots) if (how === 'sit') seatFront(ctx, x, 62, S.accent);
  // Porters pushing luggage trolleys back and forth: busy, they hurry.
  const speed = busy ? 2.6 : 1;
  for (const [k, seed] of [[0, 123], [1, 321]]) {
    const a = t * 0.18 * speed + k * Math.PI, x = 420 + Math.sin(a) * 300, facing = Math.cos(a) > 0 ? 1 : -1;
    drawGroundShadow(ctx, x, g + 24, 25, 0.24);
    trolley(ctx, x + facing * 62, k, S);
    drawCharacter(ctx, { ...lookFromSeed(seed), top: 'jacket', topColour: 'burgundy', legs: 'trousers', legColour: 'charcoal', extras: [], mood: 'happy' }, { x, y: g + 24, height: 176, facing, pose: { phase: t * 6 * speed, walk: 0.9, breath: t }, hold: [34, -84] });
  }
}

// Sat down: drawn whole and cut off at the seat, so the chair in front hides the legs.
export function sitter(ctx, look, x, t, facing = 1, seat = g - 36) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - 90, 0, 180, seat); ctx.clip();
  drawCharacter(ctx, look, { x, y: seat + 63, height: 180, facing, pose: { breath: t } });
  ctx.restore();
}

const sconce = (ctx, x, y, S) => sprite(ctx, `lobby-sconce-${S.accent}`, x - 18, y - 26, 36, 56, (c) => { c.translate(18, 26); ball(c, 0, 20, 6, GOLD); c.strokeStyle = GOLD; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, 10); c.stroke(); c.fillStyle = fade(c, 0, -20, 0, 12, '#FFFDF2', lighter(S.accent, 0.5)); c.beginPath(); c.moveTo(-8, -20); c.lineTo(8, -20); c.quadraticCurveTo(14, -4, 16, 9); c.quadraticCurveTo(0, 14, -16, 9); c.quadraticCurveTo(-14, -4, -8, -20); c.fill(); });

function trolley(ctx, x, k, S) {
  sprite(ctx, `luggage-${k}-${S.accent}`, x - 40, g - 104, 80, 134, (c) => {
    c.translate(40, 104); dot(c, 0, 24, 32, alpha(SHADOW, 0.28), 4.5);
    c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.moveTo(-27, 14); c.lineTo(-27, -60); c.bezierCurveTo(-27, -108, 27, -108, 27, -60); c.lineTo(27, 14); c.stroke();
    const cases = [['#E58A98', '#F3C3CB'], ['#7FA8DC', '#C6DAF2']][k];
    rr(c, -22, -26, 44, 38, 8, fade(c, -22, 0, 22, 0, lighter(cases[0], 0.3), cases[0])); for (const s of [-1, 1]) rr(c, s * 12 - 2.4, -26, 4.8, 38, 2, cases[1]); rr(c, -7, -31, 14, 7, 3, darker(cases[0], 0.3));
    rr(c, -15, -52, 32, 24, 7, fade(c, -15, 0, 17, 0, '#FFE6A6', '#EFBE62')); rr(c, -4, -57, 11, 6, 3, '#C9924C'); dot(c, 1, -40, 4, '#FFFFFF');
    rr(c, -34, 11, 68, 7, 3.5, fade(c, 0, 11, 0, 18, '#FFE9B4', '#D9A95C')); for (const s of [-1, 1]) { ball(c, s * 24, 22, 5.4, '#8C82A8'); dot(c, s * 24, 22, 1.8, '#FFFFFF'); }
  });
}

// The glass door, with the light of the street behind it and a mat in front.
function wayOut(ctx, at, { season, time }) {
  const S = STYLE[at], x = LOBBY.doorX, top = g - 208, L = LOOK[season], day = lightAtTime(time);
  const sky = at === 'france' ? SUNSET[season].sky : L.sky.map((s, i) => mix(s, day.sky[i], day.much));
  sprite(ctx, `lobby-door-${at}`, x - 62, top - 14, 124, 236, (c) => {
    c.translate(62 - x, 14 - top);
    rr(c, x - 54, top - 10, 108, 218, [54, 54, 4, 4], fade(c, x - 54, 0, x + 54, 0, lighter(S.trim, 0.5), mix(S.trim, S.wood, 0.45))); rr(c, x - 54, top - 10, 108, 218, [54, 54, 4, 4]); c.strokeStyle = alpha(SHADOW, 0.2); c.lineWidth = 1.6; c.stroke();
  });
  rr(ctx, x - 45, top, 90, 208, [45, 45, 0, 0], fade(ctx, 0, top, 0, g, ...sky, at === 'france' ? '#F2C7A8' : mix(L.path, day.light, 0.2)));
  sprite(ctx, `lobby-glass-${at}`, x - 48, top, 96, 216, (c) => {
    c.translate(48 - x, -top);
    c.fillStyle = 'rgba(255,255,255,0.22)'; for (const dx of [-26, 14]) { c.beginPath(); c.moveTo(x + dx + 14, top + 26); c.lineTo(x + dx + 26, top + 26); c.lineTo(x + dx - 2, g); c.lineTo(x + dx - 14, g); c.closePath(); c.fill(); }
    rr(c, x - 3, top, 6, 208, 3, lighter(S.trim, 0.3)); rr(c, x - 45, top + 116, 90, 6, 3, lighter(S.trim, 0.3)); for (const s of [-1, 1]) rr(c, x + s * 11 - 2.5, top + 92, 5, 42, 2.5, GOLD);
    rr(c, x - 44, g - 2, 88, 9, 4.5, alpha(SHADOW, 0.24));
  });
  dot(ctx, x, g + 22, 58, alpha(SHADOW, 0.16), 11); dot(ctx, x, g + 20, 56, mix(S.rug, '#8C6C78', 0.3), 10); dot(ctx, x, g + 20, 47, lighter(S.rug, 0.25), 7);
  signBoard(ctx, x, top - 31, 'WAY OUT', { h: 24, size: 12, colour: '#5F9E78' });
}

// Brass doors that slide open, and the floors on an arc above them.
function lift(ctx, at, open, stops) {
  const S = STYLE[at], x = LOBBY.liftX, top = g - 204;
  sprite(ctx, `lobby-lift-${at}`, x - 70, top - 62, 140, 270, (c) => {
    c.translate(70 - x, 62 - top);
    c.fillStyle = fade(c, x - 62, 0, x + 62, 0, lighter(S.trim, 0.45), mix(S.trim, S.accent, 0.4)); c.beginPath(); c.moveTo(x - 62, g); c.lineTo(x - 62, top); c.bezierCurveTo(x - 62, top - 74, x + 62, top - 74, x + 62, top); c.lineTo(x + 62, g); c.closePath(); c.fill(); c.strokeStyle = alpha(SHADOW, 0.18); c.lineWidth = 1.6; c.stroke();
    rr(c, x - 50, top + 4, 100, 200, [16, 16, 0, 0], fade(c, 0, top, 0, g, '#FFF1D2', '#E9C39A'));
    rr(c, x - 38, top + 48, 76, 66, 12, fade(c, 0, top + 48, 0, top + 114, '#DDEBF6', '#C7D9EC')); rr(c, x - 44, top + 128, 88, 6, 3, GOLD);
    rr(c, x + 53, top + 100, 7, 26, 3.5, SCREEN); dot(c, x + 56.5, top + 108, 2.2, '#FFE08A'); dot(c, x + 56.5, top + 118, 2.2, '#FFE08A');
  });
  ctx.save(); rr(ctx, x - 50, top + 4, 100, 200, [16, 16, 0, 0]); ctx.clip();
  for (const s of [-1, 1]) {
    const e = x + (s < 0 ? -50 : 0) + s * 47 * open;
    rr(ctx, e, top + 4, 50, 200, 0, fade(ctx, e, 0, e + 50, 0, '#FBE2A8', '#EBC07A', '#D9A968')); rr(ctx, e + 7, top + 22, 36, 74, 8, 'rgba(255,255,255,0.28)'); rr(ctx, e + 7, top + 106, 36, 84, 8, 'rgba(255,255,255,0.2)');
    ctx.fillStyle = alpha(SHADOW, 0.3); ctx.fillRect(s < 0 ? e + 49 : e, top + 4, 1, 200);
  }
  ctx.restore();
  signBoard(ctx, x, top - 34, stops.map((s) => s.id).join('  '), { w: 82, h: 22, size: 12, colour: SCREEN, ink: SIGN_GOLD });
  signBoard(ctx, x, top - 84, 'LIFT', { h: 24, size: 12, colour: S.sign });
}

// Little cubby holes for the keys, on the wall behind the desk.
function keys(ctx, at) {
  const S = STYLE[at], x = LOBBY.deskX;
  sprite(ctx, `lobby-keys-${at}`, x - 90, 172, 180, 122, (c) => {
    c.translate(90, -172); const next = scatter(148);
    rr(c, -80, 178, 160, 108, 14, alpha(SHADOW, 0.2)); rr(c, -80, 174, 160, 108, 14, fade(c, 0, 174, 0, 282, lighter(S.wood, 0.3), S.wood));
    for (let row = 0; row < 3; row++) for (let k = 0; k < 5; k++) { const kx = -72 + k * 29.4, ky = 182 + row * 32; rr(c, kx, ky, 26, 28, 6, darker(S.wood, 0.3)); if (next() < 0.7) { dot(c, kx + 13, ky + 8, 3.4, GOLD); rr(c, kx + 11.8, ky + 10, 2.4, 11, 1.2, GOLD); dot(c, kx + 16, ky + 20, 2, S.accent); } else rr(c, kx + 6, ky + 10, 14, 11, 2, '#FFFDF6'); }
  });
}

function frontDesk(ctx, at, season, t) {
  const S = STYLE[at], x = LOBBY.deskX;
  drawCharacter(ctx, { ...lookFromSeed(91), top: 'jacket', topColour: at === 'france' ? 'rose' : at === 'high' ? 'burgundy' : 'navy', extras: [], mood: 'happy' }, { x: x + 20, y: g - 16, height: 180, facing: -1, pose: { breath: t } });
  sprite(ctx, `lobby-desk-${at}-${season}`, x - 116, g - 164, 252, 176, (c) => {
    c.translate(116, 164); const wood = lighter(S.wood, 0.1), next = scatter(149);
    dot(c, 10, 2, 114, alpha(SHADOW, 0.3), 8);
    rr(c, -92, -98, 204, 100, [8, 8, 18, 18], fade(c, 0, -98, 0, 0, wood, darker(wood, 0.16)));
    if (at === 'spain') { c.save(); rr(c, -80, -80, 180, 66, 12); c.clip(); azulejos(c, -80, -80, 190, 70, 22); c.restore(); }
    else for (let k = 0; k < 3; k++) { rr(c, -82 + k * 63, -80, 58, 66, 12, alpha('#FFFFFF', 0.26)); if (at === 'seaside') shell(c, -53 + k * 63, -46, 15, '#FFFFFF'); else if (at === 'italy') rr(c, -72 + k * 63, -70, 38, 56, [19, 19, 3, 3], alpha(S.second, 0.45)); else diamond(c, -53 + k * 63, -47, 15, GOLD); }
    rr(c, -102, -110, 224, 16, 8, fade(c, 0, -110, 0, -94, '#FFFFFF', lighter(S.trim, 0.1)));
    // A bell to ring, the guest book, and a little vase for the season.
    c.fillStyle = fade(c, -64, 0, -40, 0, '#FFEDB8', '#DDA95A'); c.beginPath(); c.arc(-52, -112, 11, Math.PI, 0); c.fill(); rr(c, -65, -113, 26, 4, 2, '#B98A72'); dot(c, -52, -124, 2.6, '#DDA95A');
    c.save(); c.translate(-14, -112); c.rotate(-0.05); rr(c, -19, -5, 38, 6, 2, '#FFFFFF'); rr(c, -1, -6, 2, 7, 1, '#D9CFE4'); c.restore();
    const blooms = LOOK[season === 'winter' ? 'winter' : season].blooms; for (let k = 0; k < 9; k++) { const bx = 84 + (next() - 0.5) * 34, by = -146 - next() * 14; c.strokeStyle = '#86BB88'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(84, -122); c.lineTo(bx, by); c.stroke(); ball(c, bx, by, 5, blooms[k % blooms.length]); }
    c.fillStyle = fade(c, 74, 0, 94, 0, '#FFFFFF', lighter(S.accent, 0.3)); c.beginPath(); c.moveTo(76, -130); c.lineTo(92, -130); c.quadraticCurveTo(100, -114, 90, -109); c.lineTo(78, -109); c.quadraticCurveTo(68, -114, 76, -130); c.fill();
  });
  signBoard(ctx, x + 10, g - 24, 'RECEPTION', { h: 22, size: 11.5, colour: S.sign });
}

// The thing each hotel is proud of.
function special(ctx, at, air, t, evening) {
  const x = ART, S = STYLE[at];
  if (at === 'seaside') {
    // A fish tank set in the wall, over a shelf of shells.
    rr(ctx, x - 66, 186, 132, 106, 30, '#FFFFFF'); rr(ctx, x - 58, 194, 116, 90, 24, fade(ctx, 0, 194, 0, 284, '#A9DDF2', '#6FB6E4')); ctx.save(); rr(ctx, x - 58, 194, 116, 90, 24); ctx.clip();
    dot(ctx, x, 290, 74, '#F6DFB4', 16);
    for (const [k, dx] of [-40, -30, 36, 44].entries()) { ctx.strokeStyle = k % 2 ? '#7CC79A' : '#5FAF8C'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + dx, 280); ctx.quadraticCurveTo(x + dx + Math.sin(t * 1.3 + k) * 8, 262, x + dx + Math.sin(t * 1.3 + k + 0.8) * 6, 240 - k * 3); ctx.stroke(); }
    for (const [k, colour] of ['#FF9F7A', '#FFD766', '#F59DB8'].entries()) {
      const a = t * (0.4 + k * 0.12) + k * 2.2, fx = x + Math.sin(a) * 38, fy = 216 + k * 19 + Math.sin(t * 1.4 + k) * 3, d = Math.cos(a) > 0 ? 1 : -1;
      ctx.fillStyle = darker(colour, 0.1); ctx.beginPath(); ctx.moveTo(fx - d * 7, fy); ctx.lineTo(fx - d * 15, fy - 6); ctx.lineTo(fx - d * 15, fy + 6); ctx.closePath(); ctx.fill(); ball(ctx, fx, fy, 9.5, colour, 6.6); dot(ctx, fx + d * 4.6, fy - 1.4, 1.5, '#4A3F5C');
    }
    for (let k = 0; k < 5; k++) { const p = (t * 0.3 + k / 5) % 1; dot(ctx, x + 18 + Math.sin(p * 9 + k) * 4, 278 - p * 82, 1.6 + p * 2, 'rgba(255,255,255,0.75)'); }
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(x - 36, 194); ctx.lineTo(x - 18, 194); ctx.lineTo(x - 44, 284); ctx.lineTo(x - 62, 284); ctx.closePath(); ctx.fill(); ctx.restore();
    trough(ctx, x, 104, air.season, S.accent);
  } else if (at === 'high') fireplace(ctx, x);
  else if (at === 'italy') {
    sprite(ctx, 'lobby-niche', x - 76, 160, 152, 300, (c) => {
      c.translate(76, -160); rr(c, -64, 176, 128, 276, [64, 64, 0, 0], '#FFF3DF'); rr(c, -52, 188, 104, 264, [52, 52, 0, 0], fade(c, -52, 0, 52, 0, '#DDB48C', '#F3D6AE')); for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI; c.strokeStyle = alpha('#C99A74', 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(Math.cos(a) * 52, 240 + Math.sin(a) * 52); c.lineTo(Math.cos(a) * 64, 240 + Math.sin(a) * 64); c.stroke(); }
      // A little fountain: a bowl on a foot.
      dot(c, 0, 452, 44, alpha(SHADOW, 0.26), 6); rr(c, -9, 392, 18, 60, 6, fade(c, -9, 0, 9, 0, '#FFFFFF', '#E3CDB4')); rr(c, -26, 440, 52, 13, 6, '#F6E6CE'); c.fillStyle = fade(c, -46, 0, 46, 0, '#FFFFFF', '#E9D3B8'); c.beginPath(); c.moveTo(-46, 364); c.lineTo(46, 364); c.quadraticCurveTo(38, 398, 0, 398); c.quadraticCurveTo(-38, 398, -46, 364); c.fill(); rr(c, -50, 358, 100, 9, 4.5, '#FFFBF2'); rr(c, -5, 316, 10, 46, 5, '#F6E6CE'); ball(c, 0, 314, 9, '#F6E6CE');
    });
    ctx.lineCap = 'round'; for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.strokeStyle = 'rgba(160,212,236,0.8)'; ctx.lineWidth = 3 - k; ctx.setLineDash([9, 5]); ctx.lineDashOffset = -t * 46; ctx.beginPath(); ctx.moveTo(x, 310); ctx.quadraticCurveTo(x + s * (18 + k * 9), 296 - k * 4, x + s * (24 + k * 9), 360); ctx.stroke(); } ctx.setLineDash([]);
    for (const s of [-1, 1]) pot(ctx, x + s * 58, g + 4, air.season, true);
  } else if (at === 'france') {
    // A tall gold mirror over a little pink table, with roses.
    sprite(ctx, 'lobby-mirror', x - 72, 150, 144, 310, (c) => {
      c.translate(72, -150); rr(c, -56, 166, 112, 176, [56, 56, 14, 14], fade(c, -56, 0, 56, 0, '#FFE9B4', '#EBBF74')); rr(c, -46, 176, 92, 156, [46, 46, 8, 8], fade(c, -46, 176, 46, 332, '#FFF6F4', '#F3DDF0', '#DCE4F8')); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(-18, 180); c.lineTo(6, 178); c.lineTo(-24, 330); c.lineTo(-40, 330); c.closePath(); c.fill();
      for (const [dx, dy, r] of [[0, 162, 10], [-14, 167, 6], [14, 167, 6]]) ball(c, dx, dy, r, GOLD); dot(c, 0, 452, 56, alpha(SHADOW, 0.26), 6);
      for (const s of [-1, 1]) { c.strokeStyle = '#EBC68E'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 42, 372); c.bezierCurveTo(s * 58, 398, s * 28, 420, s * 46, 450); c.stroke(); } rr(c, -58, 358, 116, 17, 8, fade(c, 0, 358, 0, 375, '#FFFFFF', '#F6C6D5')); for (let k = 0; k < 5; k++) diamond(c, -40 + k * 20, 369, 3.6, GOLD);
      const next = scatter(150); leafBall(c, 0, 322, 25, ['#7DB88C', '#9CCF9A', '#CDEBB4'], next, 26); for (let k = 0; k < 12; k++) ball(c, (next() - 0.5) * 46, 304 + next() * 28, 6, ['#F28FA9', '#FBC3D2', '#FFFFFF'][k % 3]); rr(c, -12, 338, 24, 22, [4, 4, 10, 10], '#FFFFFF');
    });
    for (let k = 0; k < 5; k++) { const on = Math.max(0, Math.sin(t * 1.7 + k * 2.4)); diamond(ctx, x + [-44, 40, -30, 34, 2][k], [200, 226, 300, 318, 178][k], 6 * on, 'rgba(255,255,255,0.9)'); }
  } else {
    // A picture of the sun in bright tiles, and a fan turning slowly over it.
    sprite(ctx, 'lobby-tiles', x - 70, 176, 140, 124, (c) => {
      c.translate(70, -176); rr(c, -64, 182, 128, 112, 14, '#5FA8D6'); c.save(); rr(c, -56, 190, 112, 96, 9); c.clip(); c.fillStyle = '#FFFDF6'; c.fillRect(-56, 190, 112, 96); for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.fillStyle = k % 2 ? '#F2A65E' : '#F6C95E'; c.beginPath(); c.moveTo(Math.cos(a - 0.2) * 24, 238 + Math.sin(a - 0.2) * 24); c.lineTo(Math.cos(a) * 45, 238 + Math.sin(a) * 45); c.lineTo(Math.cos(a + 0.2) * 24, 238 + Math.sin(a + 0.2) * 24); c.fill(); } ball(c, 0, 238, 25, '#FFD766'); for (const s of [-1, 1]) { dot(c, s * 8, 235, 2.4, '#8A5A48', 3); dot(c, s * 14, 242, 4, 'rgba(240,130,110,0.5)', 2.6); } c.strokeStyle = '#8A5A48'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(0, 240, 7, 0.3, Math.PI - 0.3); c.stroke();
      c.strokeStyle = 'rgba(120,150,190,0.28)'; c.lineWidth = 1.2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-56 + k * 22.4, 190); c.lineTo(-56 + k * 22.4, 286); c.stroke(); } for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(-56, 190 + k * 24); c.lineTo(56, 190 + k * 24); c.stroke(); } c.restore();
    });
    plant(ctx, x, at);
    rr(ctx, x - 2, 20, 4, 62, 2, '#C98F6C'); for (let k = 0; k < 4; k++) { const a = t * 1.6 + (k * Math.PI) / 2; ctx.save(); ctx.translate(x, 86); ctx.scale(1, 0.18); ctx.rotate(a); rr(ctx, 8, -15, 62, 30, 15, '#DDA982'); ctx.restore(); } ball(ctx, x, 86, 10, GOLD, 7);
  }
}

function fireplace(ctx, x) {
  sprite(ctx, 'lobby-fireplace', x - 88, 196, 176, 262, (c) => {
    c.translate(88, -196); dot(c, 0, 452, 82, alpha(SHADOW, 0.28), 7);
    rr(c, -52, 200, 104, 120, 10, fade(c, 0, 200, 0, 320, '#F6D2C0', '#E5AFA0')); const next = scatter(151); for (let row = 0; row < 8; row++) for (let k = -1; k < 4; k++) if (next() < 0.6) rr(c, -50 + k * 27 + (row % 2) * 13, 206 + row * 14, 24, 11, 4, alpha(next() < 0.5 ? '#D08C80' : '#FFE8DA', 0.4));
    rr(c, -76, 328, 152, 124, [12, 12, 4, 4], fade(c, -76, 0, 76, 0, '#FFF8EC', '#F3DCC8')); rr(c, -52, 350, 104, 102, [46, 46, 0, 0], fade(c, 0, 350, 0, 452, '#6E5470', '#9A6266')); rr(c, -86, 314, 172, 17, 8, fade(c, 0, 314, 0, 331, '#DDB08C', '#B98468')); rr(c, -84, 444, 168, 10, 5, '#E3CDBE');
    for (const [dx, a] of [[-14, 0.16], [12, -0.14], [0, 0]]) { c.save(); c.translate(dx, 440 - (dx ? 0 : 9)); c.rotate(a); rr(c, -26, -6, 52, 12, 6, fade(c, 0, -6, 0, 6, '#C99072', '#94604E')); dot(c, 26, 0, 4.6, '#F0C9A0', 6); c.restore(); }
    // A clock and candlesticks on the shelf.
    ball(c, 0, 298, 16, '#E0B078'); dot(c, 0, 298, 12, '#FFFDF4'); c.strokeStyle = '#5A4B6C'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 298); c.lineTo(0, 290); c.moveTo(0, 298); c.lineTo(5, 301); c.stroke(); for (const s of [-1, 1]) { rr(c, s * 56 - 3, 290, 6, 24, 3, '#FFFDF6'); rr(c, s * 56 - 9, 309, 18, 6, 3, GOLD); }
  });
}
function fire(ctx, x, t, evening) {
  for (const [k, [dx, tall, colour]] of [[-18, 34, '#FF9A5E'], [16, 38, '#FF9A5E'], [-2, 50, '#FFB45E'], [-9, 26, '#FFDC86'], [9, 28, '#FFDC86'], [0, 20, '#FFF3C4']].entries()) {
    const h = tall * (0.86 + 0.16 * Math.sin(t * 7 + k * 2)), sway = Math.sin(t * 4 + k) * 5, half = tall * 0.32; ctx.fillStyle = alpha(colour, 0.92); ctx.beginPath(); ctx.moveTo(x + dx, 436); ctx.bezierCurveTo(x + dx - half * 1.5, 432, x + dx - half, 436 - h * 0.6, x + dx + sway, 436 - h); ctx.bezierCurveTo(x + dx + half, 436 - h * 0.6, x + dx + half * 1.5, 432, x + dx, 436); ctx.fill();
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, x, 418, 120, '#FF9E52', 0.36 + 0.3 * evening + Math.sin(t * 9) * 0.03); for (const s of [-1, 1]) halo(ctx, x + s * 56, 284, 26, '#FFD98A', 0.8); ctx.restore();
  for (const s of [-1, 1]) dot(ctx, x + s * 56, 285 + Math.sin(t * 6 + s) * 0.6, 2.4, '#FFE9A8', 5);
}

// The tiny lift: just room for you, a mirror, and a button for each stop. `stops` are the stops
// from the bottom up, and `f` runs from 0 to 1 on the way between two of them.
export function drawLiftRide(ctx, view, { at, f, from, to, stops, look, t }) {
  const S = STYLE[at], w = view.width, h = view.height, cx = w / 2, bottom = h - 34, up = to > from;
  // The dark shaft, with a lit doorway sliding by at each floor.
  ctx.fillStyle = fade(ctx, 0, 0, 0, h, '#6A6096', '#544A80'); ctx.fillRect(0, 0, w, h);
  const next = scatter(152); for (let k = 0; k < 90; k++) { const bx = next() * w, by = (((next() * 700 + (up ? 1 : -1) * f * 900) % 640) + 640) % 640 - 50; rr(ctx, bx, by, 54, 22, 6, `rgba(255,255,255,${0.03 + next() * 0.05})`); }
  const floor = from + (to - from) * (f * f * (3 - 2 * f));
  for (const [i] of stops.entries()) for (const sx of [cx - 330, cx + 330]) { const y = bottom - 218 - (i - floor) * 420; if (y > h || y < -240) continue; rr(ctx, sx - 58, y - 8, 116, 226, [50, 50, 6, 6], '#8C82B4'); rr(ctx, sx - 48, y + 2, 96, 216, [42, 42, 0, 0], fade(ctx, 0, y, 0, y + 216, '#FFE9B8', '#F6BE86')); signBoard(ctx, sx, y + 40, stops[i].word, { h: 30, size: 15, colour: S.sign }); }
  for (const s of [-1, 1]) rr(ctx, cx + s * 100 - 3, 0, 6, 110, 3, '#9A90BE');
  sprite(ctx, `lift-inside-${at}`, cx - 160, 70, 320, h - 70, (c) => {
    c.translate(160 - cx, -70);
    rr(c, cx - 148, 84, 296, bottom - 62, 34, fade(c, cx - 148, 0, cx + 148, 0, '#FFEDBE', '#DFB06C')); rr(c, cx - 134, 98, 268, bottom - 104, 24, fade(c, 0, 98, 0, bottom, lighter(S.wall, 0.3), darker(S.wall, 0.08)));
    for (let k = 0; k < 6; k++) rr(c, cx - 128 + k * 43.4, bottom - 128, 38, 116, 8, alpha(S.accent, 0.55)); rr(c, cx - 134, bottom - 140, 268, 10, 5, GOLD);
    rr(c, cx - 104, 140, 176, 170, 26, GOLD); rr(c, cx - 96, 148, 160, 154, 20, fade(c, cx - 96, 148, cx + 64, 302, '#F4FAFF', '#D3E3F4')); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(cx - 62, 150); c.lineTo(cx - 30, 150); c.lineTo(cx - 74, 300); c.lineTo(cx - 92, 300); c.closePath(); c.fill();
    rr(c, cx - 134, bottom - 12, 268, 18, [0, 0, 22, 22], fade(c, 0, bottom - 12, 0, bottom + 6, S.rug, darker(S.rug, 0.2))); dot(c, cx, 104, 36, '#FFFDF2', 7);
  });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, cx, 112, 210, '#FFD28A', 0.42); ctx.restore();
  const here = Math.round(floor), n = stops.length;
  rr(ctx, cx + 84, 312 - n * 30, 36, n * 30 + 12, 14, GOLD); rr(ctx, cx + 87, 315 - n * 30, 30, n * 30 + 6, 12, SCREEN);
  stops.forEach((s, i) => { const by = 300 - i * 30; dot(ctx, cx + 102, by, 11, i === here ? '#FFE08A' : '#8C82B4'); ctx.fillStyle = i === here ? '#5A4B6C' : '#FFFFFF'; ctx.font = "700 12px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif"; ctx.textAlign = 'center'; ctx.fillText(s.id, cx + 102, by + 4.4); ctx.textAlign = 'left'; });
  signBoard(ctx, cx, 62, `${up ? '▲' : '▼'}  ${stops[here].id}`, { w: 104, h: 34, size: 19, colour: SCREEN, ink: SIGN_GOLD });
  drawGroundShadow(ctx, cx - 16, bottom, 28, 0.26);
  drawCharacter(ctx, look, { x: cx - 16, y: bottom + (f < 0.9 ? Math.sin(t * 20) * 0.7 : 0), height: 200, facing: 1, pose: { breath: t } });
  if (f > 0.85) signBoard(ctx, cx, 20, 'Ding!', { h: 34, size: 20, colour: SIGN_GOLD });
}
