// Your own stand in the bakery (D157): the secret bakes you have found, for sale under your name.

import { drawBake } from './baking.js';
import { signBoard } from './sign.js';
import { SHADOW, alpha, lighter, rr, dot, fade, sprite } from './paint.js';

const W = 158, ROWS = [54, 104, 154], EACH = 3;
export function drawBakeStand(ctx, x, ground, found, name) {
  if (!found.length) return;
  sprite(ctx, 'bake-stand', x - W / 2 - 10, ground - 208, W + 20, 220, (c) => {
    c.translate(10, 12);
    dot(c, W / 2, 197, W / 2 + 4, alpha(SHADOW, 0.32), 8);
    rr(c, 0, 0, W, 196, [22, 22, 12, 12], fade(c, 0, 0, W, 0, '#FFE1E8', '#F6B3C4', '#E79AB0')); rr(c, 9, 10, W - 18, 156, 14, fade(c, 0, 0, 0, 160, '#FFF8EE', '#FBE2D6'));
    for (const y of ROWS) { c.fillStyle = fade(c, 0, y - 42, 0, y - 32, alpha(SHADOW, 0.13), alpha(SHADOW, 0)); c.fillRect(9, y - 42, W - 18, 10); rr(c, 5, y, W - 10, 8, 4, fade(c, 0, y, 0, y + 8, '#FFFFFF', lighter('#E7B9A6', 0.3))); }
    for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#FFFBF4' : '#8FCDB2'; c.fillRect(3 + k * 19, -8, 19, 11); c.beginPath(); c.arc(12.5 + k * 19, 3, 9.5, 0, Math.PI); c.fill(); }
  });
  found.forEach((id, i) => {
    const row = Math.floor(i / EACH), here = Math.min(EACH, found.length - row * EACH);
    drawBake(ctx, id, x + (i % EACH - (here - 1) / 2) * 47, ground - 196 + ROWS[row] - 3, 0.42);
  });
  // Down at the bottom, where a long shopping list never hangs over it.
  signBoard(ctx, x, ground - 34, `${name}'s bakes`, { w: W + 6, h: 32, size: 15 });
}
