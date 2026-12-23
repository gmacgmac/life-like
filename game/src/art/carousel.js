// The merry-go-round in Paris (D129), painted soft (D152): painted horses on golden poles going round
// under a striped roof, and you on the pink one. `g` is the ground it stands on.

import { drawCharacter } from './character.js';
import { LOOK, halo, snowCap } from './scenery.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite } from './paint.js';

const HORSES = ['#EE8C86', '#7FB4DE', '#8FC9A2', '#B9A3E8', '#F6C75A'], GOLD = '#F0C06A', MANE = '#FFFBF2';
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };

// A horse facing left, galloping: arched neck, flowing tail, and a saddle in its own colour.
function horse(ctx, x, y, scale, colour) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  sprite(ctx, `carousel-horse-${colour}`, -78, -140, 156, 190, (c) => {
    c.translate(78, 140);
    rr(c, -3, -134, 6, 180, 3, fade(c, -3, 0, 3, 0, '#FFF0C2', GOLD, '#C99250'));
    line(c, darker(MANE, 0.16), 9, (p) => { p.moveTo(-18, 6); p.quadraticCurveTo(-24, 20, -13, 32); p.moveTo(24, 6); p.quadraticCurveTo(34, 18, 22, 32); });
    line(c, fade(c, -40, 0, 50, 0, '#FFFFFF', '#EFE4EC'), 10, (p) => { p.moveTo(-26, 4); p.quadraticCurveTo(-46, 6, -50, 22); p.moveTo(30, 2); p.quadraticCurveTo(46, 8, 54, 22); });
    for (const [hx, hy] of [[-50, 24], [-13, 33], [22, 33], [54, 24]]) ball(c, hx, hy, 5.4, GOLD, 4);
    // The tail, then the body and neck in one smooth shape.
    c.fillStyle = fade(c, 36, 0, 72, 0, colour, lighter(colour, 0.5)); c.beginPath(); c.moveTo(36, -12); c.bezierCurveTo(66, -26, 78, 4, 62, 26); c.bezierCurveTo(64, 8, 52, 4, 36, 2); c.closePath(); c.fill();
    c.fillStyle = fade(c, 0, -60, 0, 20, '#FFFFFF', '#FBF4F2', '#DDD0E0'); c.beginPath(); c.moveTo(38, -14); c.bezierCurveTo(48, 6, 36, 18, 14, 16); c.lineTo(-20, 16); c.bezierCurveTo(-38, 14, -42, -10, -40, -30); c.bezierCurveTo(-40, -36, -44, -38, -52, -36); c.bezierCurveTo(-66, -33, -70, -46, -60, -52); c.lineTo(-40, -66); c.bezierCurveTo(-26, -70, -18, -56, -16, -40); c.bezierCurveTo(-14, -24, -4, -18, 10, -18); c.bezierCurveTo(24, -18, 34, -20, 38, -14); c.closePath(); c.fill();
    for (const [ex, tilt] of [[-37, -0.2], [-30, 0.2]]) { c.save(); c.translate(ex, -66); c.rotate(tilt); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-4, 2); c.quadraticCurveTo(-2, -12, 1, -14); c.quadraticCurveTo(5, -8, 4, 2); c.closePath(); c.fill(); c.restore(); }
    // Curls of mane.
    for (const [mx, my, r] of [[-30, -68, 7], [-22, -62, 8], [-17, -51, 8.4], [-14, -39, 8], [-10, -28, 7]]) ball(c, mx, my, r, colour);
    dot(c, -47, -51, 2.9, '#5A4B6C'); dot(c, -48, -52, 1, '#FFFFFF'); dot(c, -52, -43, 4.4, alpha('#F6A6B4', 0.6), 3); line(c, '#8E7C9A', 1.3, (p) => { p.moveTo(-63, -42); p.quadraticCurveTo(-59, -38.4, -54, -39.6); });
    line(c, colour, 2.6, (p) => { p.moveTo(-54, -53); p.lineTo(-50, -37); p.moveTo(-52, -44); p.quadraticCurveTo(-30, -34, -12, -20); });
    // A saddle with a golden edge, and a flower where the straps meet.
    c.fillStyle = GOLD; c.beginPath(); c.roundRect(-16, -23, 36, 25, [9, 9, 13, 13]); c.fill(); c.fillStyle = fade(c, 0, -22, 0, 0, lighter(colour, 0.35), colour); c.beginPath(); c.roundRect(-13.5, -21, 31, 20, [7, 7, 11, 11]); c.fill();
    line(c, colour, 3, (p) => { p.moveTo(-14, -8); p.quadraticCurveTo(-30, 0, -38, -14); }); for (let k = 0; k < 5; k++) dot(c, -34 + Math.cos(k * 1.257) * 3.6, -8 + Math.sin(k * 1.257) * 3.6, 2.8, '#FFF1C4'); dot(c, -34, -8, 2, colour);
  });
  ctx.restore();
}
// Where each horse is: in front (big) or behind (small), and bobbing up and down.
const horseAt = (cx, g, t, k) => {
  const a = t * 0.8 + (k * Math.PI * 2) / HORSES.length;
  return { x: cx + Math.cos(a) * 110, y: g - 62 + Math.sin(t * 2.4 + k * 1.3) * 9, front: Math.sin(a) > 0, scale: 0.75 + Math.sin(a) * 0.13 };
};

export function carousel(ctx, cx, g, t, season) {
  const snow = LOOK[season].snow;
  sprite(ctx, 'carousel-floor', cx - 176, g - 44, 352, 66, (c) => {
    c.translate(176, 44);
    dot(c, 0, 4, 172, alpha(SHADOW, 0.26), 15); c.fillStyle = fade(c, -160, 0, 160, 0, '#F9B9AE', '#EE8C86', '#C96F7C'); c.beginPath(); c.ellipse(0, -4, 160, 17, 0, 0, Math.PI); c.lineTo(-160, -13); c.lineTo(160, -13); c.closePath(); c.fill();
    dot(c, 0, -13, 160, fade(c, 0, -30, 0, 4, '#F3D9BC', '#FFF3DF'), 17); dot(c, 0, -14, 118, 'rgba(238,140,134,0.22)', 11);
    for (let k = 1; k < 13; k++) { const a = (Math.PI * k) / 13; dot(c, Math.cos(a) * 157, -3 + Math.sin(a) * 15, 3.2, '#FFF1C4'); }
  });
  const ride = (front) => HORSES.forEach((colour, k) => { const h = horseAt(cx, g, t, k); if (h.front === front) horse(ctx, h.x, h.y, h.scale, colour); });
  ride(false);
  // The middle: a round pillar of mirrors that slide past as it turns.
  sprite(ctx, 'carousel-middle', cx - 40, g - 226, 80, 220, (c) => { c.translate(40, 226); rr(c, -32, -218, 64, 204, [4, 4, 16, 16], fade(c, -32, 0, 32, 0, '#FFF6E4', '#F8DDBE', '#D9AE9C')); for (const y of [-214, -28]) rr(c, -36, y, 72, 10, 5, GOLD); });
  for (let k = 0; k < 4; k++) { const f = (((t * 0.13 + k / 4) % 1) + 1) % 1, w = Math.sin(f * Math.PI) * 15; if (w < 1.5) continue; const mx = cx + Math.cos(Math.PI * f) * -30; rr(ctx, mx - w / 2, g - 190, w, 148, Math.min(8, w / 2), GOLD); rr(ctx, mx - w / 2 + 1.6, g - 187, Math.max(0.5, w - 3.2), 142, Math.min(6, w / 2.4), fade(ctx, 0, g - 187, 0, g - 45, '#D6E2FA', '#FFDCCB', '#FFF3DC')); }
  ride(true);
  sprite(ctx, `carousel-roof-${snow}`, cx - 184, g - 320, 368, 136, (c) => {
    c.translate(184, 320);
    const top = -296, eave = -224, n = 12;
    for (let k = 0; k < n; k++) {
      const x = (i) => -Math.cos((Math.PI * i) / n) * 164, stripe = k % 2 ? '#FFFBF2' : '#EE8C86', a = x(k), b = x(k + 1);
      c.fillStyle = fade(c, 0, top, 0, eave, lighter(stripe, 0.35), stripe); c.beginPath(); c.moveTo(a * 0.08, top); c.quadraticCurveTo(a * 0.42, -252, a, eave); c.lineTo(b, eave); c.quadraticCurveTo(b * 0.42, -252, b * 0.08, top); c.closePath(); c.fill();
      c.fillStyle = k % 2 ? '#F3E4EA' : '#D97A7C'; c.beginPath(); c.moveTo(a, -212); c.lineTo(b, -212); c.quadraticCurveTo((a + b) / 2, -190, a, -212); c.closePath(); c.fill();
    }
    rr(c, -170, eave - 5, 340, 20, 10, fade(c, 0, eave - 5, 0, eave + 15, '#FFE9B4', GOLD)); rr(c, -162, eave + 1, 324, 8, 4, 'rgba(255,255,255,0.45)');
    if (snow) { for (const s of [-1, 1]) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(s * 8, top - 3); c.quadraticCurveTo(s * 60, -262, s * 120, -240); c.quadraticCurveTo(s * 90, -238, s * 74, -247); c.quadraticCurveTo(s * 52, -246, s * 40, -258); c.quadraticCurveTo(s * 20, -262, s * 8, top - 3); c.fill(); } snowCap(c, -171, eave - 3, 342, 6, 12); }
    rr(c, -2, -314, 4, 22, 2, GOLD); ball(c, 0, -298, 9, GOLD); c.fillStyle = '#B9A3E8'; c.beginPath(); c.moveTo(1, -317); c.quadraticCurveTo(14, -320, 24, -313); c.quadraticCurveTo(12, -308, 1, -304); c.closePath(); c.fill();
  });
  carouselLights(ctx, cx, g, t);
}
function carouselLights(ctx, cx, g, t) {
  ctx.save();
  for (let k = 0; k < 15; k++) { const x = cx - 156 + k * 22.3, on = 0.5 + 0.5 * Math.sin(t * 4 - k * 0.9); ctx.globalCompositeOperation = 'screen'; halo(ctx, x, g - 219, 9 + on * 6, '#FFE08A', 0.35 + 0.5 * on); ctx.globalCompositeOperation = 'source-over'; dot(ctx, x, g - 219, 2.6, on > 0.5 ? '#FFFBE4' : '#FFE3A0'); }
  ctx.restore();
}

// You on the merry-go-round, astride a pink horse as it goes round in front. The horse's body hides
// your legs.
export function drawCarouselRide(ctx, look, cx, ground, t) {
  const x = cx + Math.cos(t * 0.9) * 110, y = ground - 60 + Math.sin(t * 2.4) * 10, saddle = y - 14;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 90, 0, 180, saddle + 4); ctx.clip();
  drawCharacter(ctx, look, { x: x + 2, y: saddle + 72, height: 160, facing: -1, pose: { breath: t }, mood: 'glad' });
  ctx.restore();
  horse(ctx, x, y, 1, '#F59ABB');
}
