// From the top of the Eiffel Tower (D129), painted soft (D152): the whole of Paris under this season's
// sunset. Rows of little cream houses, smaller the further away, the river winding through them
// towards the sun, the white domes on their hill, the cathedral and the great arch.

import { LOOK, drawWeather, halo } from './scenery.js';
import { SUNSET, SUN_DOWN, drawSunset } from './sunset.js';
import { balloon } from './airfield.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';

const HORIZON = 194;
// The river: where it is at each height, and how wide it is there.
const riverAt = (y, w, h) => { const f = (y - HORIZON) / (h - HORIZON); return { x: w * 0.66 - f * f * w * 0.56 + Math.sin(f * 5) * 42, half: 5 + f * 48 }; };

export function drawParisView(ctx, view, t, season) {
  const { width: w, height: h } = view, S = SUNSET[season];
  ctx.save(); ctx.translate(0, HORIZON - SUN_DOWN); drawSunset(ctx, { width: w, height: h, camera: 0 }, { season, t }); ctx.restore();
  sprite(ctx, `paris-view-${season}`, 0, HORIZON - 70, w, h - HORIZON + 70, (c) => { c.translate(0, 70 - HORIZON); paintCity(c, w, h, season); });
  ctx.save();
  // The sun in the water, and windows winking on and off.
  ctx.globalCompositeOperation = 'screen';
  for (let y = HORIZON + 4, k = 0; y < h - 70; y += 9, k++) { const r = riverAt(y, w, h), on = 0.4 + 0.35 * Math.sin(t * 1.8 + k * 1.3); rr(ctx, r.x - r.half * 0.5 + Math.sin(t + k) * r.half * 0.2, y, r.half * 0.9, 1.4 + k * 0.05, 1, alpha(S.sun, on)); }
  const next = scatter(52);
  for (let k = 0; k < 90; k++) { const f = next(), y = HORIZON + 8 + f * f * (h - HORIZON - 90), x = next() * w, r = riverAt(y, w, h), on = 0.5 + 0.5 * Math.sin(t * 1.5 + k * 2.6); if (Math.abs(x - r.x) > r.half + 6) halo(ctx, x, y, 4 + f * 9, '#FFDF94', on * 0.95); }
  halo(ctx, w * 0.64, HORIZON, 300, S.glow, 0.3);
  ctx.restore();
  if (season === 'summer') for (const [i, [x, y, size]] of [[190, 118, 0.74], [430, 74, 0.5], [860, 92, 0.62]].entries()) { ctx.save(); ctx.translate(x + Math.sin(t * 0.2 + i) * 22, y + Math.sin(t * 0.5 + i * 2) * 8); ctx.scale(size, size); balloon(ctx, i); ctx.restore(); }
  railing(ctx, w, h, season);
  drawWeather(ctx, { ...view, camera: 0 }, { season, t });
}

function paintCity(c, w, h, season) {
  const S = SUNSET[season], L = LOOK[season], next = scatter(9), light = mix(S.light, '#FFFFFF', 0.4), haze = (colour, f) => mix(colour, mix(S.far, S.sky[2], 0.4), (1 - f) * 0.72);
  c.fillStyle = mix(S.far, S.sky[2], 0.25); c.beginPath(); c.moveTo(0, HORIZON + 30); for (let x = 0; x <= w; x += 8) c.lineTo(x, HORIZON - 5 - Math.sin(x * 0.011 + 1) * 6 - Math.exp(-(((x - w * 0.355) / 90) ** 2)) * 26); c.lineTo(w, HORIZON + 30); c.closePath(); c.fill();
  // The domes on the hill.
  const dx = w * 0.355, dy = HORIZON - 26, white = mix('#FFFDF6', S.light, 0.4);
  for (const [ox, r, up] of [[-21, 7, 9], [21, 7, 9], [0, 12, 15]]) { rr(c, dx + ox - r, dy - up + 2, r * 2, up + 6, 2, fade(c, dx + ox - r, 0, dx + ox + r, 0, darker(white, 0.14), white)); c.fillStyle = fade(c, dx + ox - r, 0, dx + ox + r, 0, darker(white, 0.16), white); c.beginPath(); c.ellipse(dx + ox, dy - up + 2, r, r * 1.35, 0, Math.PI, 0); c.fill(); rr(c, dx + ox - 0.7, dy - up - r * 1.35 - 4, 1.4, 7, 0.7, white); }
  c.fillStyle = fade(c, 0, HORIZON, 0, h, haze('#E9CDBE', 0), mix('#E6C9BA', S.light, 0.3)); c.fillRect(0, HORIZON + 2, w, h);
  c.fillStyle = fade(c, 0, HORIZON, 0, h, mix(S.sky[2], S.sun, 0.5), mix(S.sky[1], '#FFFFFF', 0.3), mix(S.sky[0], '#B4D4F4', 0.45), mix(S.sky[0], '#8FB4E4', 0.4)); c.beginPath();
  for (let y = HORIZON; y <= h; y += 6) { const r = riverAt(y, w, h); c.lineTo(r.x - r.half, y); } for (let y = h; y >= HORIZON; y -= 6) { const r = riverAt(y, w, h); c.lineTo(r.x + r.half, y); } c.closePath(); c.fill();
  const bridges = [0.24, 0.46, 0.7].map((f) => HORIZON + f * f * (h - HORIZON)), done = new Set();
  const landmarks = [[w * 0.44, HORIZON + 62, cathedral], [w * 0.87, HORIZON + 92, greatArch]];
  for (let row = 0; row < 15; row++) {
    const f = row / 14, y = HORIZON + 6 + f * f * (h - HORIZON - 76), size = 6 + f * 38;
    for (const by of bridges) if (by < y + size && !done.has(by)) { done.add(by); const r = riverAt(by, w, h), q = (by - HORIZON) / (h - HORIZON); rr(c, r.x - r.half - 8, by, r.half * 2 + 16, 4 + q * 12, 2, fade(c, 0, by, 0, by + 4 + q * 12, light, '#D9BCB0')); for (let k = 0; k < 3; k++) { c.fillStyle = mix(S.sky[1], S.sky[0], 0.4); c.beginPath(); c.arc(r.x - r.half * 0.6 + k * r.half * 0.6, by + 5 + q * 12, r.half * 0.22, Math.PI, 0); c.fill(); } }
    for (const [lx, ly, paint] of landmarks) if (ly < y + size && !done.has(paint)) { done.add(paint); c.save(); c.translate(lx, ly); paint(c, S, L); c.restore(); }
    for (let x = -size + next() * size; x < w + size; x += size * (1.22 + next() * 0.4)) {
      const river = riverAt(y + size * 0.6, w, h), mid = x + size * 0.55;
      if (Math.abs(mid - river.x) < river.half + size * 0.72) continue;
      if (landmarks.some(([lx, ly]) => Math.abs(mid - lx) < 44 + size * 0.5 && y + size > ly - 2 && y < ly + 8)) continue;
      if (next() < 0.2) { const leaf = L.leaf[1]; for (const [ox, oy, r] of [[-0.2, 0.62, 0.36], [0.22, 0.6, 0.38], [0, 0.34, 0.36]]) ball(c, mid + ox * size, y + oy * size, size * r, haze(leaf, f)); if (L.snow) dot(c, mid, y + size * 0.1, size * 0.26, '#FFFFFF', size * 0.1); continue; }
      house(c, x, y + size, size, next, f, haze, L);
    }
  }
}
function house(c, x, foot, size, next, f, haze, L) {
  const tall = size * (0.72 + next() * 0.46), wide = size * 1.1, top = foot - tall, wall = haze(['#FBEBD6', '#F8DECB', '#F3E2DC', '#FBF0DA'][Math.floor(next() * 4)], f), roof = haze('#8D9DC8', f), r = size * 0.1;
  rr(c, x, top, wide, tall + size * 0.2, [r, r, 0, 0], fade(c, x, 0, x + wide, 0, darker(wall, 0.12), lighter(wall, 0.3)));
  c.fillStyle = fade(c, x, 0, x + wide, 0, darker(roof, 0.1), lighter(roof, 0.28)); c.beginPath(); c.moveTo(x - size * 0.05, top + 0.6); c.quadraticCurveTo(x + size * 0.03, top - size * 0.24, x + size * 0.18, top - size * 0.32); c.lineTo(x + wide - size * 0.18, top - size * 0.32); c.quadraticCurveTo(x + wide - size * 0.03, top - size * 0.24, x + wide + size * 0.05, top + 0.6); c.closePath(); c.fill();
  if (L.snow) rr(c, x + size * 0.1, top - size * 0.36, wide - size * 0.2, size * 0.17, size * 0.08, '#FFFFFF');
  if (size > 11) for (let row = 0; row < 2; row++) for (let k = 0; k < 3; k++) rr(c, x + wide * (0.16 + k * 0.27), top + tall * (0.16 + row * 0.38), size * 0.15, size * 0.23, size * 0.04, next() < 0.42 ? '#FFDC92' : alpha('#8E9CC8', 0.65));
}
function cathedral(c, S, L) {
  const stone = mix('#F6E3CC', S.light, 0.4);
  dot(c, 0, 2, 44, alpha(SHADOW, 0.2), 5);
  rr(c, -30, -28, 60, 30, 3, fade(c, -30, 0, 30, 0, darker(stone, 0.14), stone)); for (const s of [-1, 1]) { rr(c, s * 19 - 10, -50, 20, 52, 3, fade(c, s * 19 - 10, 0, s * 19 + 10, 0, darker(stone, 0.12), lighter(stone, 0.4))); for (const k of [-4, 3]) rr(c, s * 19 + k - 1.5, -45, 4.4, 15, 2.2, alpha(SHADOW, 0.35)); if (L.snow) rr(c, s * 19 - 11, -52, 22, 4, 2, '#FFFFFF'); }
  dot(c, 0, -17, 7.6, lighter(stone, 0.5)); dot(c, 0, -17, 5.6, '#B9A3E8'); for (let k = 0; k < 6; k++) dot(c, Math.cos(k * 1.05) * 3.4, -17 + Math.sin(k * 1.05) * 3.4, 1.4, '#FFE3A0'); for (const x of [-19, 0, 19]) rr(c, x - 4, -9, 8, 11, [4, 4, 0, 0], alpha(SHADOW, 0.4));
}
function greatArch(c, S, L) {
  const stone = mix('#FBEAD2', S.light, 0.35);
  dot(c, 0, 2, 48, alpha(SHADOW, 0.2), 5);
  c.fillStyle = fade(c, -34, 0, 34, 0, darker(stone, 0.14), lighter(stone, 0.4)); c.beginPath(); c.roundRect(-34, -58, 68, 60, 4); c.moveTo(13, 2); c.lineTo(13, -22); c.arc(0, -22, 13, 0, Math.PI, true); c.lineTo(-13, 2); c.closePath(); c.fill('evenodd');
  rr(c, -38, -62, 76, 8, 3, lighter(stone, 0.35)); rr(c, -36, -46, 72, 3, 1.5, alpha(SHADOW, 0.2)); for (const s of [-1, 1]) rr(c, s * 23 - 6, -34, 12, 22, 3, alpha(SHADOW, 0.14)); if (L.snow) rr(c, -38, -65, 76, 6, 3, '#FFFFFF');
}
// The railing of the top platform, in front of you.
function railing(ctx, w, h, season) {
  sprite(ctx, `paris-railing-${season}`, 0, h - 84, w, 84, (c) => {
    c.translate(0, 84);
    for (let x = 14; x < w; x += 34) { c.strokeStyle = '#B07F88'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -66); c.lineTo(x, 0); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(x + 17, -40, 11, 0, Math.PI * 2); c.stroke(); dot(c, x + 17, -40, 2.6, '#EBB69A'); }
    rr(c, -8, -74, w + 16, 13, 6.5, fade(c, 0, -74, 0, -61, '#F6CDB0', '#B98088')); rr(c, -8, -16, w + 16, 18, 0, fade(c, 0, -16, 0, 0, '#E0AC9C', '#A97A88'));
    if (LOOK[season].snow) for (let x = 0; x < w; x += 60) dot(c, x + 30, -73, 36, '#FFFFFF', 4.6);
  });
}
