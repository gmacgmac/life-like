// The river boat (D132): the river that runs under the High Street and out to the sea, the
// stone bridge it passes under, and the little docks where the rowing boat waits at each end.

import { boat } from './franceland.js';
import { signBoard, CREAM } from './sign.js';
import { LOOK, leafBall, drawTree, snowCap } from './scenery.js';
import { SHADOW, alpha, lighter, rr, dot, fade, sprite, scatter } from './paint.js';

// A small sign on a post: where the boat goes, and how much.
export const boatSign = (ctx, x, ground, words) => signBoard(ctx, x, ground - 123, words, { h: 26, size: 11, colour: CREAM, ink: '#4A5C9E', post: 97 });

// On the High Street the shops stop, and you look out from the bridge along the river: green
// banks, a few trees, the water running away into the distance, and the boat at its dock just
// over the bridge's stone wall.
export function riverFront(ctx, front, x, ground, t, season = 'summer') {
  const w = front.width, top = ground - 170, near = ground - 30, mid = x + w / 2, L = LOOK[season];
  sprite(ctx, `river-${season}`, x, top - 60, w, 230, (c) => {
    c.translate(-x, -top + 60);
    // Hills rolling away, so the view has no hard edge.
    for (const [lift, colour] of [[22, L.hill[1]], [0, L.grass]]) {
      c.fillStyle = fade(c, 0, top - 40, 0, ground, lighter(colour, 0.35), colour);
      c.beginPath(); c.moveTo(x, ground); c.lineTo(x, near - 14 - lift);
      c.bezierCurveTo(x + w * 0.1, near - 60 - lift, x + w * 0.2, top - 6 - lift, x + w * 0.45, top + 12 - lift * 1.6);
      c.bezierCurveTo(x + w * 0.7, top - 22 - lift, x + w * 0.88, near - 70 - lift, x + w, near - 14 - lift);
      c.lineTo(x + w, ground); c.closePath(); c.fill();
    }
    // The water narrows into the distance, winding until it goes out of sight.
    const far = top + 14;
    c.fillStyle = fade(c, 0, top, 0, near, '#CBE2F5', '#8FBEE6', '#73A6D8');
    c.beginPath(); c.moveTo(mid - 12, far);
    c.bezierCurveTo(mid + 40, far + 14, mid + 6, far + 30, mid + 40, far + 46);
    c.bezierCurveTo(mid + 80, far + 66, mid + w * 0.3, near - 34, x + w - 30, near);
    c.lineTo(x + 30, near); c.bezierCurveTo(mid - w * 0.3, near - 34, mid - 60, far + 70, mid - 20, far + 46);
    c.bezierCurveTo(mid - 2, far + 30, mid + 16, far + 14, mid - 12, far); c.closePath(); c.fill();
    const next = scatter(12);
    // Bushes dotted over the banks, the far ones first and smallest.
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? 1 : -1, f = i / 20, bank = 34 + f * f * 120, px = mid + side * (bank + next() * 60), py = far + 8 + f * 78, r = 4 + f * 8;
      if (px > x + 60 - f * 40 && px < x + w - 60 + f * 40) leafBall(c, px, py, r, L.snow ? ['#B9C6DE', '#DDE4F3', '#FFFFFF'] : L.leaf, next, 8);
    }
  });
  drawTree(ctx, x + w * 0.1, near + 2, season, 3, t, 0.62);
  drawTree(ctx, x + w * 0.9, near + 2, season, 6, t, 0.7);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const f = 0.35 + 0.65 * ((k / 7 + t * 0.06) % 1), y = top + (near - top) * f, half = (w / 2 - 50) * f * f * 0.6, lx = mid - half * (k % 2 ? 0.3 : 0.8);
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx + 8 + f * 24, y); ctx.stroke();
  }
  // The dock and the boat, rocking.
  const d = x + w * 0.22;
  rr(ctx, d - 70, near - 22, 90, 8, 3, '#B98A72');
  boat(ctx, d + 40, near - 16, Math.sin(t * 1.6) * 0.05);
  sprite(ctx, `bridge-${season}`, x - 6, near - 18, w + 12, 50, (c) => {
    c.translate(6, 18);
    c.fillStyle = fade(c, 0, 0, 0, 30, '#E6D3BE', '#C9AFA8'); c.fillRect(0, 0, w, 30);
    const next = scatter(31);
    for (let row = 0; row < 2; row++) for (let bx = -row * 16; bx < w - 8; bx += 34) rr(c, Math.max(1, bx + 1), 4 + row * 13, Math.min(31, w - bx - 2), 11, 4, next() < 0.5 ? 'rgba(255,248,236,0.35)' : alpha(SHADOW, 0.12));
    rr(c, -5, -7, w + 10, 10, 5, fade(c, 0, -7, 0, 3, '#F6E8D6', '#D3BCB2'));
    if (L.snow) snowCap(c, -5, -5, w + 10, 6, 11);
  });
  boatSign(ctx, x + w * 0.76, ground, front.sign);
}

// At the seaside the river boat ties up at a little jetty running down the sand to the sea.
export function seaJetty(ctx, x, ground, t) {
  const sea = 362, top = ground - 24, h = top - sea;
  sprite(ctx, 'sea-jetty', x - 50, sea - 24, 100, h + 32, (c) => {
    c.translate(50, 24);
    c.fillStyle = alpha(SHADOW, 0.22); c.beginPath(); c.moveTo(-10, 4); c.lineTo(22, 4); c.lineTo(40, h + 4); c.lineTo(-26, h + 4); c.closePath(); c.fill();
    c.fillStyle = fade(c, 0, 0, 0, h, '#D3AE92', '#EBCDB0'); c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.lineTo(32, h); c.lineTo(-32, h); c.closePath(); c.fill();
    c.strokeStyle = alpha(SHADOW, 0.22); c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 1; i < 9; i++) { const f = (i / 9) ** 1.3, spread = 14 + f * 17; c.beginPath(); c.moveTo(-spread, f * h); c.lineTo(spread, f * h); c.stroke(); }
    // Posts with a rope looped between them.
    for (const s of [-1, 1]) {
      c.strokeStyle = '#FFF4E2'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * 16, -12); c.quadraticCurveTo(s * 23, h * 0.36, s * 32, h - 17); c.stroke();
      for (const [px, py, tall] of [[16, 2, 16], [32, h, 20]]) { rr(c, s * px - 3, py - tall, 6, tall + 2, 2.5, fade(c, s * px - 3, 0, s * px + 3, 0, '#D3A78C', '#96716A')); dot(c, s * px, py - tall, 3.6, '#F2DCC2', 2); }
    }
  });
  ctx.save();
  ctx.translate(x + 62, sea + 1 + Math.sin(t * 1.3) * 1.2); ctx.scale(0.55, 0.55);
  boat(ctx, 0, 0, Math.sin(t * 1.6) * 0.06);
  ctx.restore();
}
