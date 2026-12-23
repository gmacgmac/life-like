// What is out on the beach (D144): the row of huts, and things that change with the season.
// Summer has parasols and sandcastles, spring kites and a picnic, autumn a bonfire, and winter
// a snowman. Everything stands on `y`, the line on the sand where its foot is.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite } from './paint.js';
import { LOOK, halo, lampsLit, snowCap } from './scenery.js';
import { pumpkin, star } from './decorations.js';

const HUTS = ['#F6B3B8', '#A6D8D2', '#F8D893', '#B9BDEB', '#F5BE9C'];
export function beachHuts(ctx, x, ground, season) {
  sprite(ctx, `huts-${season}`, x - 10, ground - 112, 300, 118, (c) => {
    c.translate(10, 112);
    HUTS.forEach((colour, i) => {
      const left = i * 56, w = 50, mid = left + w / 2;
      dot(c, mid, 1, 30, alpha(SHADOW, 0.28), 4);
      rr(c, left + 2, -64, w - 4, 62, 3, fade(c, left, 0, left + w, 0, lighter(colour, 0.35), colour, darker(colour, 0.14)));
      c.fillStyle = fade(c, left, 0, left + w, 0, lighter(colour, 0.35), colour, darker(colour, 0.14));
      c.beginPath(); c.moveTo(left + 2, -62); c.lineTo(mid, -90); c.lineTo(left + w - 2, -62); c.closePath(); c.fill();
      // White stripes on the boards.
      for (let k = 0; k < 3; k++) rr(c, left + 7 + k * 15, -62, 6, 60, 1, 'rgba(255,255,255,0.4)');
      rr(c, mid - 12, -46, 24, 45, [12, 12, 2, 2], '#FFFBF2'); rr(c, mid - 9.5, -43, 19, 42, [10, 10, 1, 1], fade(c, mid - 10, 0, mid + 10, 0, lighter(darker(colour, 0.28), 0.1), darker(colour, 0.34)));
      dot(c, mid + 5.5, -22, 1.6, '#FFE3A0'); star(c, mid, -64, 5, '#FFFBF2');
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#FFFBF2'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(left - 2, -59); c.lineTo(mid, -92); c.lineTo(left + w + 2, -59); c.stroke();
      if (LOOK[season].snow) { c.strokeStyle = '#D4CFEA'; c.lineWidth = 9; c.beginPath(); c.moveTo(left - 2, -62); c.lineTo(mid, -95); c.lineTo(left + w + 2, -62); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 7.5; c.beginPath(); c.moveTo(left - 2, -64); c.lineTo(mid, -97); c.lineTo(left + w + 2, -64); c.stroke(); }
      rr(c, mid - 17, -4, 34, 6, 2.5, '#E8D2BC');
    });
  });
}

export const BONFIRE = 1180;
export function beachThings(ctx, season, t, y) {
  const things = {
    summer: () => { parasol(ctx, 800, y, t, '#F0868F', 0); sandcastle(ctx, 1172, y - 6, season, t); parasol(ctx, 1556, y, t, '#5FB6CF', 1); sandcastle(ctx, 372, y - 4, season, t); beachBall(ctx, 1222, y + 4); },
    spring: () => { kite(ctx, 796, y, t, '#F58FA6', '#FFD36E'); picnic(ctx, 1176, y); kite(ctx, 1556, y, t + 9, '#7FC4E8', '#F7A6C2'); sandcastle(ctx, 372, y - 4, season, t); },
    autumn: () => { kite(ctx, 796, y, t, '#EE9A5C', '#F2CB62'); bonfire(ctx, BONFIRE, y, t); windbreak(ctx, 1556, y); pumpkinPair(ctx, 372, y); },
    winter: () => { snowman(ctx, 792, y, t); sandcastle(ctx, 1176, y - 4, season, t); snowman(ctx, 1556, y, t + 3, '#8FCBB2'); upturnedBoat(ctx, 372, y); },
  };
  things[season]();
}

export function parasol(ctx, x, y, t, colour, i) {
  sprite(ctx, `lounge-${i}`, x - 60, y - 34, 130, 42, (c) => {
    c.translate(60, 34);
    // A towel, and a deckchair with a striped seat.
    c.fillStyle = alpha(SHADOW, 0.2); c.beginPath(); c.ellipse(4, 3, 56, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = lighter(colour, 0.45); c.beginPath(); c.moveTo(-48, -4); c.lineTo(-8, -4); c.lineTo(-14, 5); c.lineTo(-57, 5); c.closePath(); c.fill();
    c.fillStyle = '#FFFBF2'; for (const d of [6, 17, 28]) { c.beginPath(); c.moveTo(-48 + d, -4); c.lineTo(-43 + d, -4); c.lineTo(-51 + d, 5); c.lineTo(-57 + d, 5); c.closePath(); c.fill(); }
    c.lineCap = 'round'; c.strokeStyle = '#C79C80'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(22, 2); c.lineTo(58, -28); c.moveTo(54, 2); c.lineTo(30, -16); c.stroke();
    for (const [k, w] of [[0, 10], [1, 4]]) { c.strokeStyle = k ? '#FFFBF2' : colour; c.lineWidth = w; c.beginPath(); c.moveTo(27, -8); c.quadraticCurveTo(42, -3, 57, -27); c.stroke(); }
  });
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1 + Math.sin(t * 0.9 + i) * 0.015);
  sprite(ctx, `parasol-${i}`, -58, -104, 116, 108, (c) => {
    c.translate(58, 104);
    rr(c, -2.2, -84, 4.4, 86, 2, fade(c, -2, 0, 2, 0, '#FFFFFF', '#CDBFD6'));
    c.save(); c.beginPath(); c.moveTo(-54, -58); c.bezierCurveTo(-46, -110, 46, -110, 54, -58); for (let k = 0; k < 6; k++) c.quadraticCurveTo(45 - k * 18, -66, 36 - k * 18, -58); c.closePath(); c.clip();
    c.fillStyle = colour; c.fillRect(-58, -104, 116, 50);
    c.fillStyle = '#FFF9EE'; for (const [a, b] of [[-36, -18], [0, 18], [36, 54]]) { c.beginPath(); c.moveTo(0, -98); c.quadraticCurveTo(a * 0.9, -84, a, -54); c.lineTo(b, -54); c.quadraticCurveTo(b * 0.9, -84, 0, -98); c.fill(); }
    c.fillStyle = fade(c, -54, -90, 54, -58, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.32)); c.fillRect(-58, -104, 116, 50);
    c.restore(); dot(c, 0, -98, 3.6, '#FFFBF2');
  });
  ctx.restore();
}

export function sandcastle(ctx, x, y, season, t) {
  const snow = LOOK[season].snow;
  sprite(ctx, `castle-${season}`, x - 46, y - 52, 92, 60, (c) => {
    c.translate(46, 52);
    dot(c, 0, 2, 42, alpha(SHADOW, 0.24), 5);
    const sand = (a, b) => fade(c, a, 0, b, 0, '#FBE3B4', '#EDCB92', '#CFA57E');
    c.fillStyle = sand(-40, 40); c.beginPath(); c.moveTo(-42, 3); c.quadraticCurveTo(-34, -8, -20, -8); c.lineTo(20, -8); c.quadraticCurveTo(34, -8, 42, 3); c.closePath(); c.fill();
    const tower = (tx, w, h) => { rr(c, tx - w / 2, -h, w, h, [2, 2, 3, 3], sand(tx - w / 2, tx + w / 2)); for (const k of [-1, 0, 1]) rr(c, tx + k * (w / 2 - 2.6) - 2.6, -h - 5, 5.2, 7, 1.6, '#F4D7A2'); if (snow) snowCap(c, tx - w / 2 - 2, -h - 2, w + 4, 5, tx + 60); };
    tower(0, 24, 38); tower(-22, 18, 25); tower(22, 18, 25);
    rr(c, -5, -15, 10, 15, [5, 5, 0, 0], '#B88A72'); for (const wx of [-22, 22]) rr(c, wx - 2, -17, 4, 6, 2, '#B88A72'); dot(c, 0, -27, 2.6, '#FFF6EA');
    for (const sx of [-12, 12, -30, 30]) dot(c, sx, -3, 2, ['#FFFFFF', '#F9C6BC'][sx > 0 ? 1 : 0]);
    if (!snow) { rr(c, 32, -10, 12, 12, [2, 2, 4, 4], fade(c, 32, 0, 44, 0, '#8FD0E8', '#5AA3CB')); c.strokeStyle = '#FFFBF2'; c.lineWidth = 1.4; c.beginPath(); c.arc(38, -10, 6, Math.PI, 0); c.stroke(); }
  });
  rr(ctx, x - 0.9, y - 62, 1.8, 20, 0.9, '#A98F7E');
  ctx.fillStyle = '#F08F9C'; ctx.beginPath(); ctx.moveTo(x + 1, y - 62); ctx.quadraticCurveTo(x + 8, y - 62 + Math.sin(t * 5) * 2, x + 14, y - 57); ctx.lineTo(x + 1, y - 52); ctx.closePath(); ctx.fill();
}

export function beachBall(ctx, x, y) {
  sprite(ctx, 'beach-ball-small', x - 15, y - 26, 30, 32, (c) => {
    dot(c, 16, 28, 11, alpha(SHADOW, 0.25), 2.6);
    c.save(); c.beginPath(); c.arc(15, 15, 12.5, 0, Math.PI * 2); c.clip();
    ['#FF9FB0', '#FFF8EC', '#8FD6E4', '#FFF8EC', '#FFD36E', '#FFF8EC'].forEach((colour, i) => { c.fillStyle = colour; c.beginPath(); c.moveTo(12, 10); c.arc(12, 10, 28, i * 1.047, (i + 1) * 1.047 + 0.02); c.closePath(); c.fill(); });
    c.fillStyle = fade(c, 3, 3, 27, 27, 'rgba(255,255,255,0.45)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.3)); c.fillRect(0, 0, 30, 30); c.restore();
  });
}

// A kite tied to a peg, swooping about on the breeze with its tail of bows.
export function kite(ctx, x, y, t, colour, second) {
  const kx = x + 34 + Math.sin(t * 0.7) * 26, ky = 128 + Math.sin(t * 1.1) * 15, tilt = Math.sin(t * 0.7 + 0.6) * 0.24;
  ctx.save();
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(x + 14, (y + ky) / 2 + 40, kx, ky); ctx.stroke();
  rr(ctx, x - 2, y - 10, 4, 12, 2, '#B98F7E');
  ctx.strokeStyle = colour; ctx.lineWidth = 1.8;
  const tail = (f) => [kx - 6 * f + Math.sin(t * 3 + f * 5) * 6 * f, ky + 27 + f * 46];
  ctx.beginPath(); ctx.moveTo(kx, ky + 26); for (let f = 0.1; f <= 1.01; f += 0.1) ctx.lineTo(...tail(f)); ctx.stroke();
  for (const [i, f] of [0.35, 0.65, 0.95].entries()) { const [bx, by] = tail(f), c2 = i % 2 ? colour : second; dot(ctx, bx - 4, by, 4, c2, 2.4); dot(ctx, bx + 4, by, 4, c2, 2.4); }
  ctx.translate(kx, ky); ctx.rotate(tilt);
  sprite(ctx, `kite-${colour}`, -24, -32, 48, 62, (c) => {
    c.translate(24, 32); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(13, -16, 21, -5); c.quadraticCurveTo(12, 14, 0, 27); c.quadraticCurveTo(-12, 14, -21, -5); c.quadraticCurveTo(-13, -16, 0, -28); c.closePath();
    c.save(); c.clip(); c.fillStyle = colour; c.fillRect(-24, -32, 48, 62); c.fillStyle = second; c.fillRect(0, -32, 24, 27); c.fillRect(-24, -5, 24, 36);
    c.fillStyle = fade(c, -20, -20, 20, 20, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.22)); c.fillRect(-24, -32, 48, 62); c.restore();
    c.strokeStyle = '#FFFBF2'; c.lineWidth = 2; c.stroke();
    dot(c, -7, -5, 2, '#5A5276'); dot(c, 7, -5, 2, '#5A5276'); c.lineCap = 'round'; c.strokeStyle = '#5A5276'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, 5, 0.3, Math.PI - 0.3); c.stroke();
  });
  ctx.restore();
}

export function picnic(ctx, x, y) {
  sprite(ctx, 'picnic', x - 62, y - 62, 124, 72, (c) => {
    c.translate(62, 62);
    c.save(); c.beginPath(); c.moveTo(-44, -7); c.lineTo(44, -7); c.lineTo(58, 7); c.lineTo(-58, 7); c.closePath(); c.fillStyle = '#FFF9EE'; c.fill(); c.clip();
    c.fillStyle = 'rgba(240,134,143,0.5)'; for (let i = 0; i < 6; i++) { const f = -50 + i * 19; c.beginPath(); c.moveTo(f * 0.8, -7); c.lineTo(f * 0.8 + 8, -7); c.lineTo(f * 1.05 + 10, 7); c.lineTo(f * 1.05, 7); c.closePath(); c.fill(); }
    c.fillRect(-60, -4, 120, 2.6); c.fillRect(-60, 1.4, 120, 3); c.restore();
    dot(c, 27, 0, 12, '#FFFFFF', 4); rr(c, 20, -8, 14, 7, 3, '#F0C58E'); rr(c, 20, -5.4, 14, 2, 1, '#9CCB84');
    for (const [px, colour] of [[-34, '#F08F9C'], [-24, '#8FD0E8']]) rr(c, px, -11, 7, 11, 2.5, colour);
    // A wicker basket with a loaf, apples and grapes.
    c.lineCap = 'round'; c.strokeStyle = '#B98A72'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-18, -20); c.bezierCurveTo(-16, -58, 14, -58, 16, -20); c.stroke();
    c.save(); c.translate(6, -26); c.rotate(0.5); rr(c, -5, -20, 11, 34, 5.5, fade(c, -5, 0, 6, 0, '#F6D09A', '#D79C68')); for (const k of [-14, -7, 0]) rr(c, -3, k, 7, 2, 1, '#FBE6C4'); c.restore();
    for (const [px, py, r, colour] of [[-12, -24, 6.5, '#F0808A'], [-2, -25, 6.5, '#A8D07A'], [11, -23, 5, '#F0808A'], [-18, -21, 3.4, '#A58AD6'], [16, -21, 3.4, '#A58AD6'], [5, -23, 3.4, '#A58AD6']]) ball(c, px, py, r, colour);
    c.fillStyle = fade(c, -22, 0, 20, 0, '#EBC9A4', '#D3A47E', '#B0866F'); c.beginPath(); c.moveTo(-23, -20); c.quadraticCurveTo(-21, 0, -16, 0); c.lineTo(14, 0); c.quadraticCurveTo(19, 0, 21, -20); c.closePath(); c.fill();
    for (let row = 0; row < 3; row++) for (let k = 0; k < 7; k++) rr(c, -17 + k * 4.8 + (row % 2) * 2, -15 + row * 5, 3.8, 3, 1.4, row % 2 ? 'rgba(255,246,228,0.4)' : alpha('#8E6470', 0.18));
    rr(c, -25, -22, 48, 5, 2.5, '#EFD0AC');
  });
}

export function bonfire(ctx, x, y, t) {
  sprite(ctx, 'bonfire', x - 66, y - 20, 132, 28, (c) => {
    c.translate(66, 20);
    dot(c, 0, 1, 34, alpha(SHADOW, 0.3), 6);
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; ball(c, Math.cos(a) * 27, 1 + Math.sin(a) * 4, 5.4, ['#CFC6D8', '#B9AFC8'][i % 2], 4.2); }
    for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.28); rr(c, -20, -8, 40, 8, 4, fade(c, 0, -8, 0, 0, '#C08E76', '#80605E')); dot(c, s * 18, -4, 3.4, '#E8C3A0'); c.restore(); }
    for (const s of [-1, 1]) { rr(c, s * 48 - 15, -9, 30, 11, 5.5, fade(c, 0, -9, 0, 2, '#C99C80', '#8E6C66')); dot(c, s * 48 + 13, -3.5, 4.8, '#EBCDA8'); }
  });
  ctx.save();
  for (const [w, h, colour, k] of [[17, 46, '#F58B5A', 0], [12, 34, '#FFB45E', 1.4], [7, 21, '#FFE9A0', 2.6]]) {
    const lean = Math.sin(t * 5 + k) * 4, tall = h + Math.sin(t * 7 + k * 2) * 5;
    ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x - w, y - 6);
    ctx.bezierCurveTo(x - w * 1.25, y - tall * 0.5, x - w * 0.2 + lean, y - tall * 0.6, x + lean, y - tall);
    ctx.bezierCurveTo(x + w * 0.4 + lean, y - tall * 0.6, x + w * 1.25, y - tall * 0.45, x + w, y - 6); ctx.quadraticCurveTo(x, y + 2, x - w, y - 6); ctx.fill();
  }
  for (let i = 0; i < 6; i++) { const f = (t * 0.45 + i / 6) % 1; dot(ctx, x + Math.sin(i * 3 + t * 2) * (4 + f * 14), y - 34 - f * 58, 1.7 * (1 - f) + 0.4, `rgba(255,196,110,${1 - f})`); }
  ctx.restore();
}
// Its light on the beach once it is getting dark.
export function bonfireGlow(ctx, x, y, t, time) {
  const lit = lampsLit(time);
  if (lit <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  halo(ctx, x, y - 16, 190 + Math.sin(t * 6) * 6, '#FF8A3C', 0.9 * lit);
  halo(ctx, x, y - 22, 70 + Math.sin(t * 8) * 4, '#FFB35E', 0.9 * lit);
  ctx.restore();
}

export function windbreak(ctx, x, y) {
  sprite(ctx, 'windbreak', x - 62, y - 46, 124, 54, (c) => {
    c.translate(62, 46);
    dot(c, 0, 2, 56, alpha(SHADOW, 0.22), 4);
    ['#EE9A7C', '#FFF7EA', '#7FB7C9', '#FFF7EA', '#F2CB72', '#FFF7EA', '#EE9A7C', '#FFF7EA'].forEach((colour, i) => { const bx = -52 + i * 13, sag = (k) => Math.sin(((k % 4) / 4) * Math.PI) * 3; c.fillStyle = fade(c, 0, -36, 0, 0, lighter(colour, 0.15), darker(colour, 0.1)); c.beginPath(); c.moveTo(bx, -36 + sag(i)); c.lineTo(bx + 13.4, -36 + sag(i + 1)); c.lineTo(bx + 13.4, -4); c.lineTo(bx, -4); c.closePath(); c.fill(); });
    for (const px of [-53, 0, 53]) rr(c, px - 2, -43, 4, 46, 2, '#B98F7E');
  });
}

function pumpkinPair(ctx, x, y) {
  sprite(ctx, 'beach-pumpkins', x - 36, y - 34, 72, 42, (c) => {
    dot(c, 36, 35, 30, alpha(SHADOW, 0.25), 4);
    for (const [px, r] of [[24, 14], [49, 10]]) { c.save(); c.translate(px, 34 - r * 0.8); pumpkin(c, r); c.restore(); }
  });
}

export function snowman(ctx, x, y, t, scarf = '#F08F9C') {
  sprite(ctx, `snowman-${scarf}`, x - 40, y - 88, 80, 96, (c) => {
    c.translate(40, 88);
    dot(c, 2, 1, 28, alpha(SHADOW, 0.28), 5);
    c.strokeStyle = '#94736E'; c.lineWidth = 2.8; c.lineCap = 'round';
    c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 14, -40); c.lineTo(s * 33, -53); c.moveTo(s * 27, -49); c.lineTo(s * 28, -57); } c.stroke();
    for (const [cy, r] of [[-17, 21], [-43, 15.5], [-63, 12]]) { dot(c, 0, cy, r, fade(c, -r, cy - r, r, cy + r, '#FFFFFF', '#F7F5FD', '#C9C4E4')); }
    for (const by of [-47, -39, -24]) dot(c, 1, by, 1.9, '#5A5276');
    dot(c, -4, -66, 1.7, '#5A5276'); dot(c, 5, -66, 1.7, '#5A5276');
    for (const s of [-1, 1]) dot(c, s * 8, -61, 2.6, 'rgba(244,166,180,0.6)', 1.8);
    c.fillStyle = '#F5A05E'; c.beginPath(); c.moveTo(0, -64.5); c.quadraticCurveTo(12, -64, 15, -61); c.quadraticCurveTo(8, -59.6, 0, -60.4); c.closePath(); c.fill();
    c.strokeStyle = '#5A5276'; c.lineWidth = 1.4; c.beginPath(); c.arc(1, -60, 5, 0.5, Math.PI - 0.6); c.stroke();
    rr(c, -12.5, -55.5, 25, 7, 3.5, scarf); rr(c, 4, -53, 7, 18, 3, darker(scarf, 0.08)); rr(c, 4, -39, 7, 3, 1, '#FFFBF2');
    rr(c, -12, -76, 24, 6, 3, lighter(scarf, 0.3)); c.fillStyle = scarf; c.beginPath(); c.arc(0, -75, 10.4, Math.PI, 0); c.closePath(); c.fill(); dot(c, 0, -85, 3, '#FFFFFF');
  });
}

function upturnedBoat(ctx, x, y) {
  sprite(ctx, 'upturned-boat', x - 60, y - 34, 120, 42, (c) => {
    c.translate(60, 34);
    dot(c, 0, 2, 52, alpha(SHADOW, 0.28), 5);
    c.fillStyle = fade(c, 0, -26, 0, 2, '#8FC3DC', '#5E93BC'); c.beginPath(); c.moveTo(-52, 1); c.quadraticCurveTo(-34, -25, 0, -25); c.quadraticCurveTo(34, -25, 52, 1); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.8; for (const d of [8, 15]) { c.beginPath(); c.moveTo(-52 + d * 0.6, 1 - d * 0.3); c.quadraticCurveTo(0, -25 + d * 0.2, 52 - d * 0.6, 1 - d * 0.3); c.stroke(); }
    rr(c, -55, -3, 110, 5, 2.5, '#FFFBF2'); snowCap(c, -36, -18, 72, 9, 4);
  });
}
