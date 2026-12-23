// What the squares abroad share (D150): the postcard stand, strings of little lights, and people
// calling hello in their own language.

import { drawPostcard } from './postcards.js';
import { signBoard, CREAM } from './sign.js';
import { halo } from './scenery.js';
import { SHADOW, ROUNDED, alpha, lighter, rr, dot, ball, fade, sprite } from './paint.js';

export const BULBS = ['#FFD66E', '#FF9FB2', '#8FDCA8', '#8CC8F4', '#FFF0C0'];
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };

// Lights strung from a, y to b, y2, on screen. `lit` is how dark it has got.
export function twinkles(ctx, a, y, b, y2, t, lit) {
  const n = Math.round((b - a) / 19), at = (i) => { const f = i / n; return [a + (b - a) * f, y + (y2 - y) * f + f * (1 - f) * 108]; };
  line(ctx, 'rgba(110,130,120,0.75)', 1.6, (p) => { p.moveTo(a, y); p.quadraticCurveTo((a + b) / 2, (y + y2) / 2 + 54, b, y2); });
  for (let i = 1; i < n; i++) {
    const [x, by] = at(i), bright = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9), colour = BULBS[i % 5];
    ctx.globalCompositeOperation = 'screen'; halo(ctx, x, by + 5, 12 + 14 * lit, colour, (0.3 + 0.5 * lit) * bright);
    ctx.globalCompositeOperation = 'source-over'; dot(ctx, x, by + 5, 3.4, lighter(colour, 0.1 + bright * 0.55), 4.4);
  }
}

// Words in a bubble, its tail towards whoever says them.
export function speech(ctx, x, y, words, grown, w = 58) {
  ctx.save(); ctx.translate(x, y); ctx.scale(grown, grown);
  ctx.fillStyle = '#FFFDF6'; ctx.beginPath(); ctx.roundRect(-w / 2, -16, w, 32, 16); ctx.moveTo(-14, 11); ctx.lineTo(-22, 27); ctx.lineTo(-1, 14); ctx.closePath(); ctx.fill();
  ctx.font = `700 14px ${ROUNDED}`; ctx.textAlign = 'center'; ctx.fillStyle = '#5A4B6C'; ctx.fillText(words, 0, 5); ctx.textAlign = 'left';
  ctx.restore();
}

// The postcard stand: a rack that turns, full of the one card you can get this season.
export function cardStand(ctx, x, g, card) {
  sprite(ctx, 'card-rack', x - 60, g - 160, 120, 168, (c) => {
    c.translate(60, 160);
    dot(c, 0, 0, 36, alpha(SHADOW, 0.3), 5);
    rr(c, -2.5, -150, 5, 150, 2, '#8C82A8'); for (const s of [-1, 1]) line(c, '#8C82A8', 4, (p) => { p.moveTo(0, -8); p.lineTo(s * 24, -1); });
    rr(c, -50, -136, 100, 114, 11, fade(c, -50, 0, 50, 0, '#FFFBF2', '#F6DFC6', '#DDBDAC')); rr(c, -45, -131, 90, 104, 8, 'rgba(150,120,150,0.13)');
    ball(c, 0, -152, 5, '#FFD98A');
  });
  if (card) for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) { drawPostcard(ctx, card, x - 21.5 + col * 43, g - 113 + row * 34, 40); rr(ctx, x - 42 + col * 43, g - 100 + row * 34, 41, 3, 1.5, '#B9A0B4'); }
  signBoard(ctx, x, g - 172, 'POSTCARDS €1', { h: 24, size: 12, colour: CREAM, ink: '#3E7A9C' });
}
