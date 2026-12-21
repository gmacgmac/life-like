// The river boat (D132): the river that runs under the High Street and out to the sea, the
// stone bridge it passes under, and the little docks where the rowing boat waits at each end.

import { boat } from './france.js';

const STONE = '#C9B48E', STONE_DARK = '#B39C76', GRASS = '#8DB872', WATER = '#5E8FB8';

// A small sign on a post: where the boat goes, and how much.
export function boatSign(ctx, x, ground, words) {
  ctx.fillStyle = '#6B6257';
  ctx.fillRect(x - 2, ground - 96, 4, 96);
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  const w = ctx.measureText(words).width + 20;
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(x - w / 2, ground - 120, w, 22);
  ctx.fillStyle = '#2C3E7C';
  ctx.textAlign = 'center';
  ctx.fillText(words, x, ground - 104);
  ctx.textAlign = 'left';
}

// On the High Street the shops stop, and you look out from the bridge along the river: green
// banks, a few trees, the water running away into the distance, and the boat at its dock just
// over the bridge's stone wall.
export function riverFront(ctx, front, x, ground, t) {
  const w = front.width, top = ground - 170, near = ground - 30, mid = x + w / 2;
  // Green hills rolling away, with snow on the tops, so the view has no hard edge.
  ctx.fillStyle = GRASS;
  ctx.beginPath(); ctx.moveTo(x, ground);
  ctx.lineTo(x, top + 10);
  ctx.quadraticCurveTo(x + w * 0.2, top - 40, x + w * 0.45, top);
  ctx.quadraticCurveTo(x + w * 0.75, top - 34, x + w, top + 6);
  ctx.lineTo(x + w, ground); ctx.closePath(); ctx.fill();
  // The water narrows into the distance.
  ctx.fillStyle = WATER;
  ctx.beginPath();
  ctx.moveTo(mid - w * 0.08, top); ctx.lineTo(mid + w * 0.08, top);
  ctx.lineTo(x + w - 20, near); ctx.lineTo(x + 20, near); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
  for (let k = 0; k < 7; k++) {
    const f = ((k / 7 + t * 0.06) % 1), y = top + (near - top) * f, half = (w * 0.08 + (w / 2 - 40) * f) * 0.5;
    ctx.beginPath(); ctx.moveTo(mid - half * (k % 2 ? 0.3 : 0.8), y); ctx.lineTo(mid - half * (k % 2 ? 0.3 : 0.8) + 14 + f * 20, y); ctx.stroke();
  }
  // Trees along the banks, smaller further off.
  for (const [fx, f] of [[0.12, 0.55], [0.86, 0.45], [0.28, 0.2], [0.72, 0.15]]) {
    const tx = x + w * fx, ty = top + (near - top) * f, s = 0.4 + f;
    ctx.fillStyle = '#6B4E32'; ctx.fillRect(tx - 3 * s, ty - 18 * s, 6 * s, 18 * s);
    ctx.fillStyle = '#4F8A44'; ctx.beginPath(); ctx.arc(tx, ty - 26 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(tx - 4 * s, ty - 36 * s, 7 * s, Math.PI, 0); ctx.fill();
  }
  // The dock and the boat, rocking.
  const d = x + w * 0.22;
  ctx.fillStyle = '#8A6040';
  ctx.fillRect(d - 70, near - 22, 90, 7);
  boat(ctx, d + 40, near - 16, Math.sin(t * 1.6) * 0.05);
  // The bridge's stone wall along the pavement, with snow on it.
  ctx.fillStyle = STONE;
  ctx.fillRect(x, near, w, ground - near);
  ctx.fillStyle = STONE_DARK;
  for (let bx = x; bx < x + w; bx += 36) ctx.fillRect(bx, near + 12, 2, ground - near - 12);
  ctx.fillRect(x, near + 11, w, 2);
  ctx.fillRect(x - 4, near - 6, w + 8, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 4, near - 10, w + 8, 4);
  boatSign(ctx, x + w * 0.78, ground, front.sign);
}

// At the seaside the river boat ties up at a little jetty running down the sand to the sea.
export function seaJetty(ctx, x, ground, t) {
  const sea = 368, top = ground - 30;
  ctx.fillStyle = '#B88E62';
  ctx.beginPath(); ctx.moveTo(x - 14, sea); ctx.lineTo(x + 14, sea); ctx.lineTo(x + 30, top); ctx.lineTo(x - 30, top); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80, 56, 32, 0.35)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const py = sea + ((top - sea) * i) / 6, spread = 14 + (i / 6) * 16;
    ctx.beginPath(); ctx.moveTo(x - spread, py); ctx.lineTo(x + spread, py); ctx.stroke();
  }
  ctx.save();
  ctx.translate(x + 46, sea - 2); ctx.scale(0.55, 0.55);
  boat(ctx, 0, 0, Math.sin(t * 1.6) * 0.06);
  ctx.restore();
}
