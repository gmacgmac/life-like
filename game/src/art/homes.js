// The mobile homes (D133), outside and in the homes app: a long cream home on a low skirt,
// with windows, a door and steps. Until you buy it a FOR SALE board stands in front, so the
// next home is a goal you walk past every day.

import { noticeBoard } from './sign.js';
import { LOOK, flowerBed, snowCap } from './scenery.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, fade, sprite, scatter } from './paint.js';

// Its windows, on screen when the door is at `door`: the evening makes them glow.
export const homeWindows = (door, ground) => [-168, -112, 24].map((dx) => ({ x: door + dx, y: ground - 116, w: 46, h: 40, r: 9 }));

// `cx` is the door; the home is 300 wide at scale 1 and stands on `ground`.
export function mobileHome(ctx, cx, ground, { scale = 1, trim = '#4A8FD9', forSale = false, lit = false, season = 'summer' } = {}) {
  ctx.save();
  ctx.translate(cx, ground);
  ctx.scale(scale, scale);
  sprite(ctx, `mobile-${trim}-${lit}-${season}`, -204, -184, 330, 192, (c) => {
    c.translate(204, 184);
    const w = 300, x = -190, top = -138, soft = mix(trim, '#FFE9E0', 0.22), next = scatter(17);
    dot(c, -40, 0, 158, alpha(SHADOW, 0.3), 6);
    // Slats hide the wheels; the body sits on them.
    rr(c, x + 10, -20, w - 20, 21, 3, fade(c, 0, -20, 0, 0, '#A79BB4', '#C9BDCB'));
    for (let i = 0; i < 27; i++) rr(c, x + 14 + i * 10.3, -16, 6.4, 16, 2, 'rgba(255,250,244,0.5)');
    // A little chimney pipe, then the walls in long soft boards.
    rr(c, 62, top - 32, 11, 28, 3, fade(c, 62, 0, 73, 0, '#CFC4DA', '#9A8FB0')); rr(c, 58, top - 36, 19, 7, 3.5, '#8C82A8');
    rr(c, x, top, w, 120, 18, fade(c, x, 0, x + w, 0, '#FFFDF4', '#FBF2DF', '#E8DAD6'));
    for (let k = 1; k < 7; k++) rr(c, x + 5, top + 8 + k * 13, w - 10, 1.5, 0.7, alpha(SHADOW, 0.085));
    rr(c, x, top + 97, w, 11, 3, fade(c, x, 0, x + w, 0, lighter(soft, 0.3), soft, darker(soft, 0.12)));
    rr(c, x + 4, top, w - 8, 13, 5, alpha(SHADOW, 0.17));
    rr(c, x - 9, top - 12, w + 18, 18, 9, fade(c, 0, top - 12, 0, top + 6, lighter(soft, 0.35), soft));
    if (LOOK[season].snow) snowCap(c, x - 7, top - 9, w + 14, 9, 3);
    for (const { x: wx, y: wy } of homeWindows(0, 0)) {
      rr(c, wx - 4, wy - 4, 54, 48, 12, '#FFFFFF');
      rr(c, wx, wy, 46, 40, 9, lit ? fade(c, 0, wy, 0, wy + 40, '#FFF0C2', '#FFD48A') : fade(c, 0, wy, 0, wy + 40, '#BFD8F0', '#E8F1F8'));
      c.save(); rr(c, wx, wy, 46, 40, 9); c.clip();
      // Curtains tied back.
      for (const s of [0, 1]) { const e = wx + s * 46, d = s ? -1 : 1; c.fillStyle = lighter(soft, 0.55); c.beginPath(); c.moveTo(e, wy); c.lineTo(e + d * 19, wy); c.quadraticCurveTo(e + d * 17, wy + 19, e + d * 5, wy + 25); c.quadraticCurveTo(e + d * 10, wy + 33, e + d * 9, wy + 40); c.lineTo(e, wy + 40); c.closePath(); c.fill(); }
      c.restore();
      rr(c, wx + 22, wy, 2.4, 40, 1.2, 'rgba(255,255,255,0.9)');
      for (let i = 0; i < 16; i++) dot(c, wx + 2 + next() * 42, wy + 41 - next() * 5, 2.6 + next(), i % 3 ? mix(LOOK[season].grass, '#5FA36E', LOOK[season].snow ? 0.8 : 0.4) : LOOK[season].blooms[i % LOOK[season].blooms.length]);
      rr(c, wx - 3, wy + 42, 52, 9, 4, fade(c, 0, wy + 42, 0, wy + 51, '#D9A98A', '#B98872'));
    }
    // The door under a scalloped awning, its steps, and a flower pot either side.
    rr(c, -26, top + 14, 52, 106, [14, 14, 2, 2], '#FFFFFF');
    rr(c, -22, top + 18, 44, 102, [11, 11, 2, 2], fade(c, -22, 0, 22, 0, lighter(soft, 0.12), soft, darker(soft, 0.14)));
    dot(c, 0, top + 45, 11.5, '#FFFBF2'); dot(c, 0, top + 45, 9, lit ? '#FFE3A0' : '#CFE4F4');
    rr(c, -15, top + 68, 30, 36, 5); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; c.stroke(); dot(c, 15, top + 66, 3, '#FFE3A0');
    for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#FFFBF4' : soft; c.beginPath(); c.moveTo(-31 + k * 10.4, top + 8); c.lineTo(-20.6 + k * 10.4, top + 8); c.lineTo(-20.6 + k * 10.4, top + 17); c.arc(-25.8 + k * 10.4, top + 17, 5.2, 0, Math.PI); c.closePath(); c.fill(); }
    rr(c, -25, -19, 50, 10, 3, fade(c, 0, -19, 0, -9, '#F2E4D6', '#CDB9BC')); rr(c, -33, -10, 66, 11, 3, fade(c, 0, -10, 0, 1, '#F2E4D6', '#CDB9BC'));
    for (const px of [-60, 40]) { flowerBed(c, px, -13, 19, season, 40 + px); c.fillStyle = fade(c, px, 0, px + 19, 0, '#E9A78C', '#C47F72'); c.beginPath(); c.moveTo(px, -15); c.lineTo(px + 19, -15); c.lineTo(px + 16, 1); c.lineTo(px + 3, 1); c.closePath(); c.fill(); }
  });
  if (forSale) {
    noticeBoard(ctx, 112, -152, 104, 58, [['FOR SALE', 15, '#C0454C'], ['Estate agent', 11.5]], { rim: '#E08A86', post: 94 });
  }
  ctx.restore();
}

// The making table (D133): a little table with paper, a pot of pens and a stamp.
export function makingTable(ctx, x, floor) {
  ctx.fillStyle = '#B07A4A';
  ctx.fillRect(x - 48, floor - 84, 96, 12);
  ctx.fillRect(x - 44, floor - 72, 8, 72);
  ctx.fillRect(x + 36, floor - 72, 8, 72);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 40, floor - 92, 46, 8);
  ctx.fillStyle = '#D9534F';
  ctx.fillRect(x - 30, floor - 106, 18, 22);
  ctx.strokeStyle = '#FFFFFF'; ctx.setLineDash([3, 3]); ctx.lineWidth = 2;
  ctx.strokeRect(x - 30, floor - 106, 18, 22);
  ctx.setLineDash([]);
  ctx.fillStyle = '#5A7FA8';
  ctx.fillRect(x + 14, floor - 110, 18, 26);
  for (const [px, c] of [[18, '#F2C94C'], [23, '#5CB85C'], [28, '#9B6BC9']]) {
    ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + px, floor - 108); ctx.lineTo(x + px - 2, floor - 124); ctx.stroke();
  }
}
