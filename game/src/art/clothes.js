// The furniture that clothes live in (D158): the clothes corner by the door of Sainsbury's, your
// own wardrobe at home, and the changing room with its mirror. Drawing only.

import { pieceOf } from '../engine/clothes.js';
import { drawCharacter, drawGarment } from './character.js';
import { signBoard } from './sign.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite } from './paint.js';

const GOLD = '#F2C46A';
const hanger = (c, x, y, w) => { c.strokeStyle = '#B98A72'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 5); c.moveTo(x - w, y + 11); c.lineTo(x, y + 5); c.lineTo(x + w, y + 11); c.stroke(); };

// A striped curtain hanging from `y`, `w` wide: gathered folds with a soft wavy foot.
export function curtain(c, x, y, w, h, colour) {
  if (w < 3) return;
  const n = Math.max(2, Math.round(w / 15)), step = w / n;
  for (let k = 0; k < n; k++) {
    const left = x + k * step;
    c.fillStyle = fade(c, left, 0, left + step, 0, darker(colour, 0.12), lighter(colour, 0.34), colour, darker(colour, 0.16));
    c.beginPath(); c.moveTo(left, y); c.lineTo(left + step + 0.5, y); c.lineTo(left + step + 0.5, y + h - 4); c.quadraticCurveTo(left + step / 2, y + h + 5, left, y + h - 4); c.closePath(); c.fill();
  }
}

// In the shop: a rail of this season's clothes beside a little changing booth.
const BIG = 1.24;   // drawn small, then made this much bigger to stand as tall as the shelves
export function drawClothesCorner(ctx, x, ground, season, pieces) {
  const W = 176;
  sprite(ctx, `clothes-corner-${season}`, x - (W / 2 + 12) * BIG, ground - 232 * BIG, (W + 24) * BIG, 246 * BIG, (c) => {
    c.scale(BIG, BIG); c.translate(12, 232);
    dot(c, W / 2, 0, W / 2 + 6, alpha(SHADOW, 0.3), 8);
    // The booth.
    rr(c, W - 72, -206, 74, 206, [20, 20, 6, 6], fade(c, W - 72, 0, W, 0, '#FFE3C6', '#F6BC8A', '#E9A36E')); rr(c, W - 65, -192, 60, 188, 12, '#8E6A7E');
    rr(c, W - 66, -196, 62, 6, 3, GOLD); curtain(c, W - 64, -191, 58, 178, '#F29A5E');
    // The rail, with a shelf for shoes under it.
    for (const px of [6, W - 84]) rr(c, px, -172, 6, 172, 3, fade(c, px, 0, px + 6, 0, '#FFF6EA', '#D9B79E'));
    rr(c, 0, -176, W - 72, 7, 3.5, fade(c, 0, -176, 0, -169, '#FFFDF8', '#DDBBA2'));
    rr(c, 2, -34, W - 78, 8, 4, fade(c, 0, -34, 0, -26, '#FFFDF8', '#E3C3AA'));
    const [hat, top, shoes] = pieces.map((p) => p.look);
    for (const px of [31, 66]) hanger(c, px, -174, 12);
    drawGarment(c, top, 31, -124, 78); drawGarment(c, top, 67, -124, 78);
    drawGarment(c, shoes, 31, -46, 24); drawGarment(c, shoes, 69, -46, 24);
    drawGarment(c, hat, 50, -194, 34);
  });
  signBoard(ctx, x, ground - 292, 'Clothes corner', { w: 150, h: 30, size: 15, colour: '#D9702A' });
}

// At home: a tall wardrobe, one door a little open on what you own.
export function drawWardrobe(ctx, x, ground, home, paint, owned = []) {
  const wood = mix(paint, '#F6D9C2', 0.45), seen = owned.map(pieceOf).filter((p) => p.slot === 'top').slice(-2);
  sprite(ctx, `wardrobe-${home}-${seen.map((p) => p.id).join()}`, x - 84, ground - 232, 168, 242, (c) => {
    c.translate(84, 232);
    dot(c, 0, 1, 74, alpha(SHADOW, 0.26), 6);
    for (const s of [-1, 1]) rr(c, s * 54 - 6, -13, 12, 14, 4, darker(wood, 0.25));
    rr(c, -66, -210, 132, 200, 14, fade(c, -66, 0, 66, 0, lighter(wood, 0.35), wood, darker(wood, 0.12)));
    rr(c, -73, -218, 146, 15, 7.5, fade(c, 0, -218, 0, -203, '#FFFFFF', lighter(wood, 0.3)));
    // Inside, behind the open door.
    rr(c, 4, -196, 54, 142, 8, fade(c, 0, -196, 0, -54, '#8E7391', '#A98FA8')); rr(c, 6, -188, 50, 4, 2, GOLD);
    seen.forEach((p, i) => { hanger(c, 20 + i * 20, -187, 8); drawGarment(c, p.look, 21 + i * 19, -142, 70); });
    c.fillStyle = fade(c, 40, 0, 74, 0, lighter(wood, 0.2), lighter(wood, 0.46)); c.beginPath(); c.moveTo(58, -196); c.lineTo(75, -190); c.lineTo(75, -48); c.lineTo(58, -54); c.closePath(); c.fill(); ball(c, 71, -118, 3.6, GOLD);
    // The shut door has a mirror on it.
    rr(c, -58, -196, 58, 142, 8, lighter(wood, 0.42)); rr(c, -50, -186, 42, 122, 20, fade(c, 0, -186, 0, -64, '#FFFDF8', lighter(wood, 0.1)));
    rr(c, -46, -182, 34, 114, 17, fade(c, -46, -182, -12, -68, '#E8F7FB', '#BFE2EE', '#DDF1F4'));
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-39, -140); c.lineTo(-23, -162); c.stroke(); ball(c, -4, -118, 3.6, GOLD);
    for (const s of [-1, 1]) { rr(c, s * 30 - 27, -46, 54, 30, 7, lighter(wood, 0.42)); rr(c, s * 30 - 22, -41, 44, 20, 5, wood); ball(c, s * 30, -31, 3.6, GOLD); }
  });
}

// The changing room: a big mirror with you in it. `shut` is how far the curtain is across, 0 to 1.
export function drawChangingRoom(ctx, { x, y, w, h }, look, t, { shut = 0, mood, colour }) {
  sprite(ctx, `changing-room-${colour}-${w}-${h}`, x - 20, y - 26, w + 40, h + 46, (c) => {
    c.translate(20, 26);
    rr(c, 3, 8, w, h, 26, alpha(SHADOW, 0.3));
    rr(c, 0, 0, w, h, 26, fade(c, 0, 0, w, 0, lighter(colour, 0.5), colour, darker(colour, 0.1)));
    rr(c, 14, 14, w - 28, h - 28, 18, fade(c, 0, 14, 0, h, '#FFF8EE', mix(colour, '#FFF0E4', 0.72)));
    // The mirror, on its own stand.
    const mw = w - 92, mx = 46;
    rr(c, mx - 7, 32, mw + 14, h - 70, 60, fade(c, mx, 0, mx + mw, 0, '#FFE9B8', GOLD, '#D79F4C'));
    rr(c, mx, 39, mw, h - 84, 54, fade(c, mx, 39, mx + mw, h, '#F2FBFD', '#C9E8F1', '#E3F4F6'));
    c.save(); rr(c, mx, 39, mw, h - 84, 54); c.clip();
    c.fillStyle = fade(c, 0, h - 118, 0, h - 40, mix(colour, '#FFFFFF', 0.55), mix(colour, '#FFFFFF', 0.76)); c.fillRect(mx, h - 118, mw, 90);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx + 14, 150); c.lineTo(mx + 60, 74); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(mx + 22, 190); c.lineTo(mx + 88, 80); c.stroke();
    c.restore();
    rr(c, 12, 10, w - 24, 8, 4, GOLD);
  });
  const foot = y + h - 74;
  ctx.save(); rr(ctx, x + 46, y + 39, w - 92, h - 84, 54); ctx.clip();
  dot(ctx, x + w / 2, foot + 2, 42, alpha(SHADOW, 0.22), 7);
  drawCharacter(ctx, look, { x: x + w / 2 - 4, y: foot, height: h - 148, facing: 1, pose: { breath: t * 2 }, mood });
  ctx.restore();
  const side = 26 + (w / 2 - 40) * shut;
  curtain(ctx, x + 14, y + 17, side, h - 34, colour); curtain(ctx, x + w - 14 - side, y + 17, side, h - 34, colour);
}
