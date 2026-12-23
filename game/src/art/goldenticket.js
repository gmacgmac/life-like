// The golden plane ticket (D152), won by collecting every postcard. x, y is its middle and `w` how wide.

import { SHADOW, ROUNDED, alpha, rr, dot, ball, fade, sprite } from './paint.js';
import { star } from './decorations.js';

const W = 300, H = 132;
export function goldenTicket(ctx, x, y, w, t) {
  const s = w / W;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const outline = (c, d = 0) => { c.beginPath(); c.roundRect(-W / 2 + d, -H / 2 + d, W - d * 2, H - d * 2, 16 - d); };
  sprite(ctx, `golden-ticket-${w > 200}`, -W / 2 - 6, -H / 2 - 4, W + 12, H + 14, (c) => {
    c.translate(W / 2 + 6, H / 2 + 4);
    rr(c, -W / 2 + 2, -H / 2 + 5, W, H, 16, alpha(SHADOW, 0.35));
    outline(c); c.fillStyle = fade(c, -W / 2, -H / 2, W / 2, H / 2, '#FFF3BC', '#F8CF62', '#FFE89E', '#E9AF45', '#FFE08A'); c.fill();
    outline(c, 6); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.stroke();
    // The part you tear off, with a row of holes.
    for (let k = 0; k < 9; k++) dot(c, 78, -H / 2 + 14 + k * 13, 2.5, 'rgba(176,122,48,0.5)');
    c.textAlign = 'center'; c.fillStyle = '#8A5A20';
    c.font = `800 23px ${ROUNDED}`; c.fillText('GOLDEN TICKET', -36, -16);
    c.font = `700 16px ${ROUNDED}`; c.fillText('Fly free, for ever!', -36, 10);
    c.font = `600 11.5px ${ROUNDED}`; c.fillText('Italy  ·  Spain  ·  France', -36, 34);
    for (const sx of [-1, 1]) star(c, -36 + sx * 92, 30, 6, '#FFF9E0');
    // A little plane flying off the edge.
    c.save(); c.translate(114, 0); c.rotate(-0.5); c.fillStyle = '#FFFBF0';
    c.beginPath(); c.roundRect(-26, -6, 52, 13, [7, 9, 9, 7]); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-2, 0); c.lineTo(9, 0); c.lineTo(-7, d * 25); c.lineTo(-14, d * 25); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-24, 0); c.lineTo(-16, 0); c.lineTo(-24, d * 12); c.lineTo(-29, d * 12); c.closePath(); c.fill(); } for (let k = 0; k < 3; k++) dot(c, 2 + k * 7, 0.6, 1.8, '#E9AF45'); c.restore();
  }, w > 200 ? 4 : 0);
  const p = ((t * 0.4) % 1) * 2.2 - 0.6, gx = -W / 2 + p * W;
  outline(ctx); ctx.clip(); ctx.fillStyle = fade(ctx, gx, 0, gx + 60, 26, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.8)', 'rgba(255,255,255,0)'); ctx.fillRect(-W / 2, -H / 2, W, H);
  ctx.restore();
}

// Stars, sparkles and paper streamers bursting out from x, y. `t` is how long ago it began.
const PAPER = ['#F7A8BC', '#FFD66E', '#9BD8B8', '#A9BDF2', '#FFFBF0'];
export function sparkleBurst(ctx, x, y, t) {
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399, speed = 210 + (i * 73) % 260, out = 1 - Math.exp(-t * 1.6), far = speed * out, fall = 46 * Math.min(t, 6) ** 1.35, px = x + Math.cos(a) * far * 1.25, py = y + Math.sin(a) * far * 0.8 + (i % 3 ? fall : 0);
    ctx.save(); ctx.translate(px, py);
    if (i % 3) { ctx.globalAlpha = Math.max(0, 1 - t / 7); ctx.rotate(t * (1 + (i % 5) * 0.5) + i); ctx.scale(1, Math.cos(t * 4 + i)); rr(ctx, -5, -3, 10, 6, 2, PAPER[i % 5]); }
    else { const on = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + i)); ctx.globalAlpha = on; star(ctx, 0, 0, 5 + (i % 4) * 2.4 * on, i % 2 ? '#FFE48A' : '#FFFDF2'); }
    ctx.restore();
  }
  for (let k = 0; k < 6; k++) { const a = t * 0.5 + k * 1.047; ball(ctx, x + Math.cos(a) * 228, y + Math.sin(a) * 112, 4 + 2 * Math.sin(t * 5 + k), '#FFE08A'); }
}
