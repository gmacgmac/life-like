// The street on the post round (D100, D157), painted soft: twelve little houses with their gardens,
// in the season and light of the day, the road, and the round red van. `HOUSE` is where things are.

import { LOOK, drawTree, flowerBed, drawSmoke, halo, snowCap } from './scenery.js';
import { drawCharacter } from './character.js';
import { ROUNDED, SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter, grain, bricks } from './paint.js';

export const HOUSE = { base: 344, w: 152, top: 184, pavement: 372, road: 394, wheels: 474 };
const { base, w: W, top } = HOUSE, H = base - top, PAD = { side: 24, up: 100 };
const ROOFS = ['#D98A7C', '#A79CC4', '#C99A78', '#8FAFA4'];
const PANES = [[-58, 24, 34, 40], [24, 24, 34, 40], [-58, 90, 34, 38], [24, 90, 34, 38]];

// The windows that light up in the evening, for a house whose door is at `x` on screen.
export const houseWindows = (x) => PANES.map(([dx, dy, w, h]) => ({ x: x + dx, y: top + dy, w, h, r: 8 }));

export function drawHouse(ctx, h, x, season, t) {
  const colour = h.wall, door = mix(h.door, '#FFE9E4', 0.2), roof = ROOFS[h.number % ROOFS.length], kind = h.number % 3, snow = LOOK[season].snow;
  if (season === 'winter' || season === 'autumn') drawSmoke(ctx, x + 47, top - 78, t, h.number * 0.3);
  sprite(ctx, `round-house-${h.number}-${h.wall}-${h.door}-${season}`, x - W / 2 - PAD.side, top - PAD.up, W + PAD.side * 2, H + PAD.up + 34, (c) => {
    c.translate(W / 2 + PAD.side, PAD.up);
    rr(c, 38, -78, 18, 52, [6, 6, 0, 0], fade(c, 38, 0, 56, 0, lighter('#D9A08E', 0.3), '#C68A7C')); rr(c, 34, -82, 26, 9, 4, '#F3D9CC');
    // Walls first, then the roof over them.
    rr(c, -W / 2, -6, W, H + 6, [14, 14, 5, 5], fade(c, -W / 2, 0, W / 2, 0, lighter(colour, 0.3), colour, darker(colour, 0.16))); bricks(c, -W / 2 + 4, 6, W - 8, H - 8, darker(colour, 0.12), h.number + 200, 0.18);
    const slope = (p) => {
      if (kind === 0) { p.moveTo(-W / 2 - 16, 4); p.quadraticCurveTo(-24, -70, 0, -74); p.quadraticCurveTo(24, -70, W / 2 + 16, 4); }
      else if (kind === 1) { p.moveTo(-W / 2 - 15, 4); p.quadraticCurveTo(-W / 2 + 2, -30, -W / 2 + 16, -52); p.quadraticCurveTo(-W / 2 + 20, -58, -W / 2 + 32, -58); p.lineTo(W / 2 - 32, -58); p.quadraticCurveTo(W / 2 - 20, -58, W / 2 - 16, -52); p.quadraticCurveTo(W / 2 - 2, -30, W / 2 + 15, 4); }
      else { p.moveTo(-W / 2 - 14, 6); p.bezierCurveTo(-W / 2 - 4, -66, W / 2 + 4, -66, W / 2 + 14, 6); }
      p.quadraticCurveTo(0, 14, -W / 2 - 15, 4);
    };
    c.beginPath(); slope(c); c.closePath(); c.fillStyle = fade(c, 0, -74, 0, 8, lighter(roof, 0.35), roof, darker(roof, 0.12)); c.fill();
    c.save(); c.clip(); for (let r = 0; r < 7; r++) for (let k = -8; k < 9; k++) { c.fillStyle = (r + k) % 3 ? 'rgba(255,255,255,0.13)' : alpha(SHADOW, 0.13); c.beginPath(); c.arc(k * 15 + (r % 2) * 7.5, -70 + r * 12, 8, 0, Math.PI); c.fill(); } c.restore();
    c.fillStyle = fade(c, 0, 6, 0, 20, alpha(SHADOW, 0.24), alpha(SHADOW, 0)); c.fillRect(-W / 2, 8, W, 13);
    if (snow) { if (kind === 1) snowCap(c, -W / 2 + 14, -54, W - 28, 10, h.number); else snowCap(c, -36, kind ? -44 : -56, 72, 12, h.number); snowCap(c, 32, -80, 30, 5, 2); }
    PANES.forEach(([x0, y0, pw, ph], i) => pane(c, x0, y0, pw, ph, i < 2 ? null : LOOK[season], h.number + i));
    // The door, under a little porch.
    dot(c, 0, H + 1, 28, alpha(SHADOW, 0.24), 4); rr(c, -22, 60, 44, H - 58, [22, 22, 0, 0], '#FFFBF4'); rr(c, -18, 64, 36, H - 64, [18, 18, 2, 2], fade(c, -18, 0, 18, 0, lighter(door, 0.3), door, darker(door, 0.12)));
    rr(c, -11, H - 26, 22, 18, 5, alpha('#FFFFFF', 0.2)); rr(c, -7, H - 33, 14, 3.6, 1.8, '#F3CF86'); ball(c, 12, H - 34, 2.6, '#F3CF86');
    c.fillStyle = fade(c, 0, 44, 0, 62, lighter(roof, 0.3), roof); c.beginPath(); c.moveTo(-32, 62); c.quadraticCurveTo(-20, 42, 0, 42); c.quadraticCurveTo(20, 42, 32, 62); c.quadraticCurveTo(0, 55, -32, 62); c.fill(); if (snow) snowCap(c, -24, 50, 48, 6, 7);
    // The path to the gate, with something growing either side of it.
    c.fillStyle = fade(c, 0, H, 0, H + 28, '#F3E3D6', '#E2CEC6'); c.beginPath(); c.moveTo(-15, H); c.lineTo(15, H); c.lineTo(24, H + 28); c.lineTo(-24, H + 28); c.fill();
    c.save(); c.translate(0, H + 7); flowerBed(c, -W / 2 - 4, 0, 50, season, h.number); flowerBed(c, 28, 0, 50, season, h.number + 30); c.restore();
    c.save(); c.translate(-W / 2 - PAD.side, -PAD.up); grain(c, W + PAD.side * 2, H + PAD.up, h.number, 0.03); c.restore();
  });
}
function pane(c, x, y, w, h, look, seed) {
  rr(c, x - 5, y - 5, w + 10, h + 10, 11, alpha(SHADOW, 0.2)); rr(c, x - 4, y - 5, w + 8, h + 9, 10, '#FFFDF8'); rr(c, x, y, w, h, 8, fade(c, x, y, x + w, y + h, '#BFDDF2', '#E8F4FA'));
  c.save(); rr(c, x, y, w, h, 8); c.clip(); for (const s of [0, 1]) { c.fillStyle = alpha(['#F6B3C4', '#FBDD9C', '#B9DDC8', '#C9BDEE'][seed % 4], 0.92); c.beginPath(); c.moveTo(x + s * w, y); c.lineTo(x + (s ? w - 15 : 15), y); c.quadraticCurveTo(x + (s ? w - 12 : 12), y + h * 0.5, x + s * w, y + h * 0.8); c.fill(); } c.restore();
  rr(c, x + w / 2 - 1.2, y, 2.4, h, 1, '#FFFDF8'); rr(c, x, y + h / 2 - 1.2, w, 2.4, 1, '#FFFDF8'); rr(c, x - 6, y + h + 2, w + 12, 6, 3, '#F6E6DC');
  if (!look) return;
  const next = scatter(seed); for (let k = 0; k < 9; k++) { dot(c, x - 1 + k * (w + 2) / 8, y + h + 1 - next() * 5, 4, look.snow ? '#FFFFFF' : mix(look.grass, '#5FA36E', 0.4 + next() * 0.4)); if (k % 2) dot(c, x - 1 + k * (w + 2) / 8, y + h - 4 - next() * 3, 2.4, look.blooms[k % look.blooms.length]); }
}

// The number, on its own round plate over the door: bright whatever the light, gold when the van
// has stopped there.
export function houseNumber(ctx, x, n, lit) {
  const y = top + 30, r = lit ? 20 : 17;
  if (lit) halo(ctx, x, y, 46, '#FFE08A', 0.9);
  dot(ctx, x, y + 2.5, r, alpha(SHADOW, 0.32)); dot(ctx, x, y, r, lit ? '#F2B84B' : '#C9B9DE'); dot(ctx, x, y, r - 3, lit ? '#FFF1C0' : '#FFFDF8');
  ctx.font = `800 ${lit ? 20 : 17}px ${ROUNDED}`; ctx.fillStyle = '#5A4B6C'; ctx.textAlign = 'center'; ctx.fillText(String(n), x, y + (lit ? 7 : 6)); ctx.textAlign = 'left';
}

// Trees in the gaps behind the houses, then lawns, the pavement and the road, sliding along.
export function roundTrees(ctx, xs, season, t) { xs.forEach(([x, seed]) => drawTree(ctx, x, base + 6, season, seed, t, 0.95 + (seed % 3) * 0.14)); }
export function roundGround(ctx, view, season) {
  const { pavement, road } = HOUSE, g = base - 8, high = view.height - g;
  strip(ctx, `round-ground-${season}`, view, { depth: 1, period: 960, top: g, height: high }, (c) => {
    const L = LOOK[season], next = scatter(77), p = pavement - g, r = road - g;
    c.fillStyle = fade(c, 0, 0, 0, p, lighter(L.grass, 0.25), L.grass, darker(L.grass, 0.1)); c.fillRect(0, 0, 960, p);
    if (!L.snow) for (let i = 0; i < 120; i++) { c.strokeStyle = alpha(i % 2 ? '#FFFFFF' : darker(L.grass, 0.3), 0.3); c.lineWidth = 1.4; const x = next() * 960, y = 8 + next() * (p - 10); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.5, y - 5); c.stroke(); }
    c.fillStyle = fade(c, 0, p, 0, r, L.path, lighter(L.path, 0.4)); c.fillRect(0, p, 960, r - p);
    for (let k = 0; k < 16; k++) rr(c, k * 60 + 2, p + 3, 56, r - p - 8, 4, alpha(k % 3 ? '#FFFFFF' : SHADOW, k % 3 ? 0.25 : 0.08));
    c.fillStyle = fade(c, 0, r - 5, 0, r + 4, lighter(L.path, 0.6), darker(L.path, 0.3)); c.fillRect(0, r - 5, 960, 9);
    c.fillStyle = fade(c, 0, r + 4, 0, high, darker(L.road, 0.16), L.road, lighter(L.road, 0.1)); c.fillRect(0, r + 4, 960, high);
    for (let i = 0; i < 300; i++) dot(c, next() * 960, r + 8 + next() * (high - r), 0.8 + next(), next() < 0.5 ? 'rgba(255,255,255,0.15)' : alpha(SHADOW, 0.15));
    for (let x = 0; x < 960; x += 80) rr(c, x + 16, r + 96, 44, 6, 3, 'rgba(255,250,240,0.85)');
    if (L.snow) for (let i = 0; i < 26; i++) dot(c, 30 + next() * 900, next() < 0.6 ? r - 2 + next() * 10 : r + 30 + next() * 90, 20 + next() * 34, 'rgba(255,255,255,0.6)', 3 + next() * 3);
    if (season === 'autumn' || season === 'spring') for (let i = 0; i < 90; i++) { c.fillStyle = alpha(L.leaf[Math.floor(next() * 3)], 0.9); c.beginPath(); c.ellipse(8 + next() * 944, 8 + next() ** 1.4 * (high - 14), season === 'autumn' ? 5 : 3, season === 'autumn' ? 2.6 : 1.8, next() * 3, 0, Math.PI * 2); c.fill(); }
  });
}
// A white fence along the front, with a gap at each gate.
export function fence(ctx, x, season) {
  for (const s of [-1, 1]) sprite(ctx, `round-fence-${season}`, x + (s < 0 ? -95 : 29), HOUSE.pavement - 32, 66, 36, (c) => {
    rr(c, 0, 13, 66, 4.5, 2, '#F1E4EC'); rr(c, 0, 24, 66, 4.5, 2, '#E8D8E4');
    for (let k = 0; k < 6; k++) { rr(c, 2 + k * 11, 4 + (k % 2) * 2, 7.4, 29 - (k % 2) * 2, [4, 4, 1.5, 1.5], fade(c, 2 + k * 11, 0, 9 + k * 11, 0, '#FFFFFF', '#EBDFEA')); if (LOOK[season].snow) dot(c, 5.6 + k * 11, 4 + (k % 2) * 2, 4.4, '#FFFFFF', 2.6); }
  });
}

const RED = '#E4696B';
// The round red post van, nose to the right, with you at the wheel.
export function postVan(ctx, x, facing, { look, t, moving, season, distance }) {
  ctx.save(); ctx.translate(x, HOUSE.wheels + (moving ? Math.sin(t * 13) * 0.8 : 0)); ctx.scale(facing, 1);
  dot(ctx, 0, 2, 104, alpha(SHADOW, 0.34), 9);
  sprite(ctx, `post-van-${season}-${facing}`, -110, -138, 226, 142, (c) => {
    c.translate(110, 138);
    rr(c, -98, -124, 134, 110, [30, 22, 10, 16], fade(c, 0, -124, 0, -14, lighter(RED, 0.35), RED, darker(RED, 0.16)));
    c.fillStyle = fade(c, 0, -100, 0, -14, lighter(RED, 0.3), RED, darker(RED, 0.16)); c.beginPath(); c.moveTo(28, -100); c.lineTo(58, -100); c.quadraticCurveTo(76, -99, 84, -70); c.quadraticCurveTo(104, -66, 105, -42); c.lineTo(105, -24); c.quadraticCurveTo(105, -14, 95, -14); c.lineTo(28, -14); c.fill();
    rr(c, -86, -118, 112, 7, 3.5, 'rgba(255,255,255,0.42)'); rr(c, -98, -40, 203, 7, 3, '#FFF3E2');
    rr(c, 33, -92, 46, 40, [8, 18, 6, 6], alpha(SHADOW, 0.34)); rr(c, 35, -90, 42, 36, [7, 16, 5, 5], fade(c, 35, -90, 77, -54, '#BFDDF2', '#E4F2FA'));
    // A big letter on its side, and the words the right way round whichever way it faces.
    c.save(); c.translate(-34, -78); c.scale(facing, 1); rr(c, -50, -21, 100, 42, 14, '#FFF3E2'); c.font = `800 20px ${ROUNDED}`; c.fillStyle = '#C9505A'; c.textAlign = 'center'; c.fillText('POST', 17, 7); rr(c, -43, -10, 25, 19, 4.5, '#FFFFFF'); c.strokeStyle = '#E4899A'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(-42, -8); c.lineTo(-30.5, 1.5); c.lineTo(-19, -8); c.stroke(); c.restore();
    for (const wx of [-56, 62]) { c.fillStyle = darker(RED, 0.5); c.beginPath(); c.arc(wx, -14, 25, Math.PI, 0); c.fill(); }
    rr(c, 98, -40, 10, 15, 6, '#FFF3C4'); rr(c, -101, -42, 7, 16, 3, '#F9A08E'); rr(c, -102, -20, 212, 9, 4.5, darker(RED, 0.42)); rr(c, 44, -46, 13, 4, 2, '#FFE3DC');
    if (LOOK[season].snow) snowCap(c, -84, -121, 108, 9, 4);
  });
  ctx.save(); ctx.beginPath(); ctx.roundRect(35, -90, 42, 36, [7, 16, 5, 5]); ctx.clip(); drawCharacter(ctx, look, { x: 54, y: 16, height: 106, facing: 1, pose: { breath: t * 2 } }); ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(64, -62); ctx.lineTo(74, -84); ctx.stroke(); ctx.restore();
  for (const wx of [-56, 62]) {
    dot(ctx, wx, -18, 18, '#4C4562'); dot(ctx, wx, -18, 11, '#D9D4E4'); dot(ctx, wx, -18, 9, '#B7AFC9');
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + (distance * facing) / 18; dot(ctx, wx + Math.cos(a) * 5.8, -18 + Math.sin(a) * 5.8, 1.7, '#6E6484'); } dot(ctx, wx, -18, 2.6, '#F4F0F8');
  }
  ctx.restore();
}
// Its headlamp and your lit window after dark.
export function vanGlow(ctx, x, facing, lit) {
  if (lit <= 0) return;
  const y = HOUSE.wheels - 32, lx = x + facing * 103;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = fade(ctx, lx, 0, lx + facing * 230, 0, `rgba(255,236,180,${0.6 * lit})`, 'rgba(255,236,180,0)'); ctx.beginPath(); ctx.moveTo(lx, y - 5); ctx.lineTo(lx + facing * 230, y - 24); ctx.lineTo(lx + facing * 230, y + 42); ctx.lineTo(lx, y + 6); ctx.fill();
  halo(ctx, lx, y, 34, '#FFF0C0', lit); halo(ctx, x + facing * 56, y - 40, 40, '#FFC77E', 0.35 * lit); ctx.restore();
}
