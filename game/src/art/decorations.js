// The big decorations by a shop's front door (D145): a friend who sways and waves, and a tall
// thing beside them, one pair for each season. All stand on `ground` with x in their middle.

import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';
import { leafBall } from './scenery.js';

// Paints something once, standing on the floor with its shadow, and leans it by `sway`.
function stand(ctx, key, x, ground, w, h, sway, paint) {
  dot(ctx, x, ground + 3, w * 0.36, alpha(SHADOW, 0.3), 7);
  ctx.save();
  ctx.translate(x, ground); ctx.rotate(sway);
  sprite(ctx, key, -w / 2, -h, w, h + 8, (c) => { c.translate(w / 2, h); paint(c); });
  ctx.restore();
}
const leaf = (c, x, y, rx, ry, a, colour) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fill(); };
const line = (c, colour, width, ...path) => {
  c.save();   // or its round ends leak on to every line drawn after it
  c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(path[0], path[1]);
  if (path.length === 6) c.quadraticCurveTo(...path.slice(2)); else for (let i = 2; i < path.length; i += 2) c.lineTo(path[i], path[i + 1]);
  c.stroke();
  c.restore();
};
// Two shiny eyes, rosy cheeks and a smile: the same friendly face on everyone.
function face(c, x, y, s, { gap = 8, cheeks = '#F29AAE' } = {}) {
  for (const d of [-gap, gap]) {
    dot(c, x + d * s, y, 3 * s, '#4A3F5C', 3.8 * s); dot(c, x + (d - 1) * s, y - 1.4 * s, 1.2 * s, '#FFFFFF');
    dot(c, x + d * 1.75 * s, y + 6.5 * s, 4 * s, alpha(cheeks, 0.6), 2.8 * s);
  }
  line(c, '#4A3F5C', 1.9 * s, x - 5 * s, y + 7 * s, x, y + 13 * s, x + 5 * s, y + 7 * s);
}

// ---- Winter: Santa and the tree
export function santa(ctx, x, ground, t) {
  const red = '#D9505A', white = '#FFF8F2', sway = Math.sin(t * 1.1) * 0.05;
  ctx.save();
  ctx.translate(x, ground); ctx.rotate(sway); ctx.translate(26, -72); ctx.rotate(Math.sin(t * 2.4) * 0.3 - 0.6);
  rr(ctx, -4, -9, 38, 18, 9, red); ball(ctx, 30, 0, 9.5, white, 10); ball(ctx, 40, 0, 8, '#8FC4A8');
  ctx.restore();
  stand(ctx, 'santa', x, ground, 112, 168, sway, (c) => {
    for (const d of [-13, 13]) ball(c, d, -7, 14, '#6C5A78', 8);
    ball(c, 0, -52, 36, red, 45);
    rr(c, -7, -92, 14, 78, 7, fade(c, 0, -92, 0, -14, white, '#EFDDE2'));
    rr(c, -35, -56, 70, 12, 6, '#5C4E70'); rr(c, -9, -59, 18, 18, 5, '#FFD36E'); rr(c, -4.5, -54.5, 9, 9, 2.5, '#5C4E70');
    ball(c, -33, -58, 11, red, 18); ball(c, -36, -41, 8, '#8FC4A8');
    ball(c, 0, -108, 23, '#F8D2BC');
    for (const [bx, by, r] of [[-17, -98, 9], [17, -98, 9], [-10, -88, 10], [10, -88, 10], [0, -83, 11]]) ball(c, bx, by, r, white);
    face(c, 0, -110, 0.95);
    ball(c, 0, -104, 4.6, '#F0A08E');
    leaf(c, -6, -98, 7.5, 3.6, -0.25, white); leaf(c, 6, -98, 7.5, 3.6, 0.25, white);
    c.fillStyle = fade(c, 0, -152, 0, -118, lighter(red, 0.2), red);
    c.beginPath(); c.moveTo(-22, -120); c.quadraticCurveTo(-10, -160, 24, -146); c.quadraticCurveTo(34, -138, 31, -128); c.quadraticCurveTo(22, -136, 22, -120); c.closePath(); c.fill();
    rr(c, -26, -127, 52, 12, 6, white); ball(c, 31, -126, 7, white);
  });
}
const TOYS = ['#E0606E', '#FFD36E', '#9CC4EC', '#F3A6C4', '#B9A6E0'];
export function tree(ctx, x, ground, t) {
  stand(ctx, 'shop-tree', x, ground, 190, 236, 0, (c) => {
    rr(c, -8, -34, 16, 34, 4, '#A87C66');
    rr(c, -20, -16, 40, 17, 6, fade(c, 0, -16, 0, 1, '#E27A82', '#B94C5C'));
    for (let i = 0; i < 4; i++) {
      const w = 80 - i * 17, top = -98 - i * 42, base = -26 - i * 44;
      c.fillStyle = fade(c, -w, 0, w, 0, '#8CC4A4', '#5C9C80', '#467F70');
      c.beginPath(); c.moveTo(0, top);
      c.quadraticCurveTo(w * 0.35, base - 22, w, base - 4);
      for (let k = 0; k < 4; k++) c.quadraticCurveTo(w - (k + 0.5) * w * 0.5, base + 11, w - (k + 1) * w * 0.5, base - 1);
      c.quadraticCurveTo(-w * 0.35, base - 22, 0, top); c.fill();
      // Snow along each layer.
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.moveTo(-w, base - 4);
      for (let k = 0; k < 4; k++) c.quadraticCurveTo(-w + (k + 0.5) * w * 0.5, base + 10, -w + (k + 1) * w * 0.5, base - 2);
      c.quadraticCurveTo(0, base - 13, -w, base - 4); c.fill();
    }
    [[-34, -50], [22, -56], [54, -44], [-58, -40], [-6, -74], [-26, -98], [28, -96], [2, -116], [-16, -140], [18, -138], [0, -164]].forEach(([bx, by], i) => ball(c, bx, by, 6, TOYS[i % 5]));
    for (const [px, w, h, colour] of [[-66, 32, 24, '#E0606E'], [-36, 22, 17, '#9CC4EC'], [34, 36, 27, '#B9A6E0'], [64, 22, 18, '#F6C75A']]) {
      rr(c, px, -h, w, h, 4, fade(c, 0, -h, 0, 0, lighter(colour, 0.3), colour));
      rr(c, px + w / 2 - 2.5, -h, 5, h, 1, '#FFF4DC'); rr(c, px, -h / 2 - 2, w, 4, 1, '#FFF4DC');
      for (const d of [-4.5, 4.5]) leaf(c, px + w / 2 + d, -h - 3, 5, 3, d * 0.09, '#FFF4DC');
    }
    star(c, 0, -218, 15, '#FFD36E');
  });
  // Fairy lights, twinkling in turn.
  [[-48, -56], [6, -48], [40, -70], [-20, -72], [12, -92], [-34, -112], [20, -118], [-6, -134], [8, -152]].forEach(([dx, dy], i) => {
    const glow = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.9);
    dot(ctx, x + dx, ground + dy, 7, `rgba(255,232,160,${0.3 * Math.max(0, glow)})`); dot(ctx, x + dx, ground + dy, 2.3, '#FFF3C4');
  });
}
export function star(c, cx, cy, r, colour) {
  c.fillStyle = c.strokeStyle = colour; c.lineWidth = r * 0.3; c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r * 0.5 : r; c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
  c.closePath(); c.fill(); c.stroke();
}

// ---- Spring: the Easter bunny and a basket of painted eggs
const EGGS = ['#F7A8C0', '#A8D8F0', '#FBDD7E', '#B9E2B4', '#CDB4EE'];
export function egg(c, x, y, r, colour, kind = 0) {
  c.save();
  c.beginPath(); c.moveTo(x, y - r * 1.35); c.bezierCurveTo(x + r * 0.75, y - r * 1.3, x + r * 1.05, y - r * 0.1, x + r, y + r * 0.25);
  c.bezierCurveTo(x + r * 0.9, y + r * 1.25, x - r * 0.9, y + r * 1.25, x - r, y + r * 0.25); c.bezierCurveTo(x - r * 1.05, y - r * 0.1, x - r * 0.75, y - r * 1.3, x, y - r * 1.35);
  c.clip();
  c.fillStyle = fade(c, x - r, y - r, x + r, y + r, lighter(colour, 0.45), colour, darker(colour, 0.2)); c.fillRect(x - r * 1.2, y - r * 1.5, r * 2.4, r * 3);
  c.fillStyle = c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = r * 0.2;
  if (kind % 3 === 0) for (const dy of [-0.5, 0.35]) { c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(x - r * 1.1 + (k * r * 2.2) / 8, y + r * (dy + (k % 2 ? 0.16 : -0.16))); c.stroke(); }
  else if (kind % 3 === 1) for (const [dx, dy] of [[-0.45, -0.4], [0.35, -0.55], [0, 0.05], [-0.55, 0.5], [0.55, 0.4], [0.05, 0.8]]) dot(c, x + dx * r, y + dy * r, r * 0.17, 'rgba(255,255,255,0.85)');
  else for (const dy of [-0.55, 0, 0.55]) { c.beginPath(); c.moveTo(x - r * 1.1, y + dy * r); c.quadraticCurveTo(x, y + (dy + 0.25) * r, x + r * 1.1, y + dy * r); c.stroke(); }
  c.restore();
}
export function bunny(ctx, x, ground, t) {
  const fur = '#F6E9E4', pink = '#F7B2C4', sway = Math.sin(t * 1.2) * 0.035;
  ctx.save();
  ctx.translate(x, ground); ctx.rotate(sway); ctx.translate(26, -74); ctx.rotate(Math.sin(t * 2.6) * 0.32 - 0.7);
  rr(ctx, -4, -8, 34, 16, 8, darker(fur, 0.08)); ball(ctx, 32, 0, 9, fur);
  ctx.restore();
  stand(ctx, 'bunny', x, ground, 112, 188, sway, (c) => {
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 11, -124); c.rotate(s * 0.17);
      ball(c, 0, -28, 9.5, fur, 33); leaf(c, 0, -26, 4.8, 24, 0, pink);
      c.restore();
    }
    ball(c, -31, -26, 11, '#FFFFFF');
    for (const d of [-16, 16]) ball(c, d, -8, 17, fur, 9);
    ball(c, 0, -46, 33, fur, 39); ball(c, 0, -42, 21, '#FFFDFA', 27);
    ball(c, 0, -106, 27, fur, 25);
    face(c, 0, -109, 1);
    leaf(c, 0, -101, 3.6, 2.6, 0, '#EC7F9C');
    for (const s of [-1, 1]) for (const k of [-2, 3]) line(c, alpha(SHADOW, 0.35), 1, s * 12, -99 + k * 0.6, s * 27, -100 + k * 1.6);
    // A bow tie, and an egg held in the other paw.
    for (const s of [-1, 1]) { c.fillStyle = '#8EC5E8'; c.beginPath(); c.moveTo(0, -80); c.quadraticCurveTo(s * 8, -92, s * 17, -88); c.quadraticCurveTo(s * 19, -80, s * 17, -72); c.quadraticCurveTo(s * 8, -70, 0, -80); c.fill(); }
    ball(c, 0, -80, 4, '#6FAAD4');
    egg(c, -17, -46, 13, EGGS[2], 0); ball(c, -30, -52, 9, fur, 12); ball(c, -8, -36, 7, fur);
  });
}
export function eggBasket(ctx, x, ground) {
  stand(ctx, 'egg-basket', x, ground, 168, 176, 0, (c) => {
    line(c, '#B98A72', 9, -60, -58, 0, -232, 60, -58); line(c, '#E3BE9C', 3, -61, -60, -2, -234, 58, -60);
    const next = scatter(8);
    for (let i = 0; i < 60; i++) { const px = -58 + next() * 116; line(c, ['#A9DDB4', '#7FC496', '#C6EBC2'][i % 3], 2.6, px, -52, px + 3, -66, px + next() * 18 - 9, -70 - next() * 14); }
    [[-34, -76, 19], [30, -80, 20], [-2, -90, 22], [-52, -62, 14], [52, -62, 15], [14, -66, 16], [-18, -62, 15]].forEach(([ex, ey, r], i) => egg(c, ex, ey, r, EGGS[i % 5], i));
    c.save();
    c.beginPath(); c.moveTo(-68, -56); c.quadraticCurveTo(-62, 0, -44, 1); c.lineTo(44, 1); c.quadraticCurveTo(62, 0, 68, -56); c.closePath(); c.clip();
    c.fillStyle = fade(c, -68, 0, 68, 0, '#EBC9A4', '#D3A47E', '#A87C6E'); c.fillRect(-70, -58, 140, 60);
    for (let row = 0; row < 6; row++) for (let k = -7; k < 8; k++) rr(c, k * 11 + (row % 2) * 5.5 - 5, -54 + row * 10, 9.5, 7.5, 3.5, row % 2 ? 'rgba(255,246,228,0.36)' : alpha('#8E6470', 0.17));
    c.restore();
    rr(c, -73, -63, 146, 13, 6.5, fade(c, 0, -63, 0, -50, '#F3D7B4', '#C99B78'));
    for (const s of [-1, 1]) { ball(c, s * 13, -40, 15, '#F492AE', 10); leaf(c, s * 9, -20, 5, 15, s * 0.3, '#EC7F9C'); }
    ball(c, 0, -40, 6.5, '#F9BCCB');
  });
}

// ---- Summer: a smiley sun and a palm tree on the beach
export function sun(ctx, x, ground, t) {
  const bob = Math.sin(t * 1.3) * 4;
  dot(ctx, x, ground + 3, 34, alpha(SHADOW, 0.3), 7);
  line(ctx, '#C99B78', 5, x, ground - 20, x + bob * 0.3, ground - 90);
  sprite(ctx, 'sand-bucket', x - 34, ground - 46, 68, 52, (c) => {
    c.translate(34, 46);
    c.fillStyle = '#F2D7A6'; c.beginPath(); c.ellipse(0, -36, 24, 9, 0, Math.PI, 0); c.fill();
    c.fillStyle = fade(c, -26, 0, 26, 0, '#8FD6E4', '#5CB4CE', '#4A8FB4');
    c.beginPath(); c.moveTo(-26, -37); c.lineTo(26, -37); c.lineTo(20, -2); c.quadraticCurveTo(0, 4, -20, -2); c.closePath(); c.fill();
    rr(c, -29, -40, 58, 8, 4, '#B4E6EE'); star(c, 0, -18, 7, '#FFE08A');
  });
  ctx.save();
  ctx.translate(x + bob * 0.4, ground - 122); ctx.rotate(Math.sin(t * 1.3) * 0.05);
  ctx.save(); ctx.rotate(t * 0.12);
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); rr(ctx, -5.5, -58, 11, 24, 5.5, i % 2 ? '#FFB65C' : '#FFD36E'); }
  ctx.restore();
  sprite(ctx, 'smiley-sun', -42, -42, 84, 84, (c) => {
    c.translate(42, 42);
    ball(c, 0, 0, 38, '#FFCB52');
    face(c, 0, 2, 1.25, { cheeks: '#F58A62' });
    // Sunglasses pushed down, so the eyes still look over them.
    line(c, '#6C5A9A', 3, -30, 3, 30, 3);
    for (const s of [-1, 1]) { rr(c, s * 13 - 10.5, 1, 21, 14, [3, 3, 8, 8], fade(c, 0, 0, 0, 15, '#8F7FC4', '#5C4E88')); rr(c, s * 13 - 7, 4, 7, 3, 1.5, 'rgba(255,255,255,0.55)'); }
  });
  ctx.restore();
}
export function palm(ctx, x, ground, t) {
  stand(ctx, 'shop-palm', x, ground, 200, 60, 0, (c) => {
    c.fillStyle = fade(c, 0, -30, 0, 4, '#FBE8C2', '#EACB98');
    c.beginPath(); c.moveTo(-92, 3); c.quadraticCurveTo(-60, -28, -14, -26); c.quadraticCurveTo(50, -30, 92, 3); c.closePath(); c.fill();
  });
  ctx.save();
  ctx.translate(x - 10, ground - 20); ctx.rotate(Math.sin(t * 0.8) * 0.015);
  sprite(ctx, 'palm-trunk', -20, -176, 60, 180, (c) => {
    c.translate(20, 176);
    c.fillStyle = fade(c, -10, 0, 22, 0, '#E0B892', '#BE8F74', '#94706C');
    c.beginPath(); c.moveTo(-12, 2); c.quadraticCurveTo(-6, -90, 14, -168); c.lineTo(24, -166); c.quadraticCurveTo(8, -88, 11, 2); c.closePath(); c.fill();
    for (let k = 0; k < 11; k++) { const f = k / 11, px = -1 + f * f * 19; line(c, alpha('#7A5668', 0.32), 2.2, px - 10 + f * 4, -10 - k * 14, px, -5 - k * 14, px + 10 - f * 4, -11 - k * 14); }
  });
  ctx.translate(18, -166);
  [-2.9, -2.45, -1.95, -1.2, -0.7, -0.2, 0.22, 2.92].forEach((a, i) => {
    ctx.save(); ctx.rotate(a + Math.sin(t * 1.1 + i) * 0.035); if (Math.abs(a) > 1.57) ctx.scale(1, -1);
    sprite(ctx, `frond-${i % 2}`, -4, -26, 90, 60, (c) => {
      const tones = i % 2 ? ['#7CC48A', '#57A47C'] : ['#A4DC98', '#6FB987'];
      c.translate(4, 26);
      c.fillStyle = fade(c, 0, -14, 0, 24, ...tones);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -34, 82, 20);
      for (let k = 0; k < 6; k++) c.quadraticCurveTo(76 - k * 12, 3 - k, 70 - k * 12, 12 - k * 2.2);
      c.closePath(); c.fill();
      line(c, alpha('#FFFFFF', 0.4), 1.6, 3, -2, 40, -22, 78, 15);
    });
    ctx.restore();
  });
  for (const [cx, cy] of [[-6, 7], [7, 9], [1, 13]]) ball(ctx, cx, cy, 7, '#A87C66');
  ctx.restore();
  // A beach ball on the sand.
  sprite(ctx, 'beach-ball', x + 36, ground - 46, 48, 48, (c) => {
    c.save(); c.beginPath(); c.arc(24, 24, 22, 0, Math.PI * 2); c.clip();
    ['#FF9FB0', '#FFF8EC', '#8FD6E4', '#FFF8EC', '#FFD36E', '#FFF8EC'].forEach((colour, i) => { c.fillStyle = colour; c.beginPath(); c.moveTo(17, 15); c.arc(17, 15, 48, i * 1.047, (i + 1) * 1.047 + 0.02); c.closePath(); c.fill(); });
    c.fillStyle = fade(c, 6, 4, 42, 44, 'rgba(255,255,255,0.45)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.32)); c.fillRect(0, 0, 48, 48);
    c.restore(); dot(c, 17, 15, 4, '#FFFFFF');
  });
}

// ---- Autumn: a friendly ghost and glowing pumpkins
export function ghost(ctx, x, ground, t) {
  const up = Math.sin(t * 1.4) * 7;
  dot(ctx, x, ground + 3, 30 - up * 0.6, alpha(SHADOW, 0.24), 6);
  ctx.save();
  ctx.translate(x, ground - 34 + up); ctx.rotate(Math.sin(t * 0.9) * 0.05);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 30, -42); ctx.rotate(s * (Math.sin(t * 2.4 + s) * 0.25 - 0.5)); ball(ctx, s * 8, 0, 15, '#F3EDFA', 9); ctx.restore(); }
  sprite(ctx, 'ghost', -44, -108, 88, 118, (c) => {
    c.translate(44, 108);
    c.fillStyle = fade(c, -36, -90, 36, 6, '#FFFFFF', '#F6F0FC', '#D3C6EA');
    c.beginPath(); c.moveTo(-36, 0); c.lineTo(-36, -56); c.bezierCurveTo(-36, -112, 36, -112, 36, -56); c.lineTo(36, 0);
    for (let k = 0; k < 4; k++) c.quadraticCurveTo(36 - k * 18 - 9, k % 2 ? 14 : -14, 36 - (k + 1) * 18, 0);
    c.fill();
    face(c, 0, -62, 1.3);
    // A little witch's hat, worn on one side.
    c.save(); c.translate(-9, -92); c.rotate(-0.2);
    leaf(c, 0, 2, 26, 6, 0, '#6C5A9A'); c.fillStyle = fade(c, -14, 0, 14, 0, '#8F7CC4', '#5C4E88');
    c.beginPath(); c.moveTo(-15, 1); c.quadraticCurveTo(-4, -12, 5, -14); c.quadraticCurveTo(14, -10, 15, 1); c.closePath(); c.fill(); rr(c, -15, -4, 30, 5, 2, '#F6A04B');
    c.restore();
  });
  ctx.restore();
}
export function pumpkin(c, r, { lit = false } = {}) {
  const orange = '#F2994E';
  line(c, '#7FA86E', r * 0.2, 0, -r * 1.5, r * 0.02, -r * 1.75, r * 0.22, -r * 1.9);
  for (const [d, k] of [[-0.62, 0.55], [0.62, 0.55], [-0.32, 0.6], [0.32, 0.6], [0, 0.55]]) ball(c, d * r, -r * 0.8, r * k, d ? mix(orange, '#E27B45', Math.abs(d) * 0.7) : orange, r * 0.82);
  if (!lit) return;
  c.fillStyle = '#FFF0A8';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.36, -r * 1.15); c.quadraticCurveTo(s * r * 0.6, -r * 0.86, s * r * 0.52, -r * 0.82); c.lineTo(s * r * 0.2, -r * 0.82); c.quadraticCurveTo(s * r * 0.16, -r * 0.9, s * r * 0.36, -r * 1.15); c.fill(); }
  c.beginPath(); c.moveTo(-r * 0.55, -r * 0.6); c.quadraticCurveTo(0, -r * 0.42, r * 0.55, -r * 0.6); c.quadraticCurveTo(0, r * 0.12, -r * 0.55, -r * 0.6); c.fill();
}
export function pumpkins(ctx, x, ground, t) {
  stand(ctx, 'pumpkins', x, ground, 200, 214, 0, (c) => {
    // A bare little tree with paper leaves, behind the pile.
    line(c, '#8E6C72', 12, 8, 0, 2, -70, 10, -130);
    for (const [a, b, e, f] of [[8, -96, -46, -150], [9, -112, 52, -158], [10, -128, -10, -190], [9, -120, 30, -196], [7, -76, 62, -112], [7, -80, -58, -106]]) line(c, '#8E6C72', 6, a, b, (a + e) / 2 + 4, (b + f) / 2 + 12, e, f);
    const next = scatter(21);
    for (const [bx, by, r] of [[-50, -128, 30], [54, -130, 31], [-22, -166, 34], [32, -170, 33], [4, -140, 34]]) leafBall(c, bx, by, r, ['#D9743F', '#EC9448', '#F9BE62'], next, 60);
    for (const [px, r] of [[-48, 37], [50, 33], [2, 26]]) { c.save(); c.translate(px, 2); pumpkin(c, r, { lit: true }); c.restore(); }
  });
  const flicker = 0.24 + Math.sin(t * 5) * 0.05 + Math.sin(t * 8.3) * 0.04;
  for (const [px, py, r] of [[-48, -26, 46], [50, -23, 42], [2, -18, 34]]) dot(ctx, x + px, ground + py, r, (() => {
    const g = ctx.createRadialGradient(x + px, ground + py, 2, x + px, ground + py, r);
    g.addColorStop(0, `rgba(255,226,130,${flicker * 1.6})`); g.addColorStop(1, 'rgba(255,200,110,0)'); return g;
  })());
}
