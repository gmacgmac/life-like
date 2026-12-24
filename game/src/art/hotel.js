// Stay Away hotels (D130): the hotel on the street, and where everything stands inside it. Positions
// in the lobby and the rooms are scene coordinates, so the scene can walk you to the desk, the
// lift, the bed or the door. The insides are painted in lobby.js, hotelroom.js and pool.js.

import { signBoard } from './sign.js';
import { mix, lighter, darker, rr, fade, sprite, grain, bricks } from './paint.js';

const GROUND = 452;
export const LOBBY = { width: 960, groundY: GROUND, doorX: 90, deskX: 520, liftX: 860 };
// The TV room has a sofa facing the TV; the suite is bigger again: past the posh table, glass
// doors open onto your own garden with a bench and a flower bed.
export const ROOM_LAYOUT = {
  simple: { width: 960, doorX: 80, bedX: 340, kitchenX: 700 },
  tv: { width: 1180, doorX: 80, bedX: 300, kitchenX: 560, sofaX: 820, tvX: 980 },
  suite: { width: 1840, doorX: 80, bedX: 300, kitchenX: 560, sofaX: 820, tvX: 980, tableX: 1220, glassX: 1420, benchX: 1580, flowersX: 1720 },
};

// How far along the posh table its chairs stand.
export const TABLE_SEAT = 110;

const sign = (ctx, x, y, w, words, colour, size = 14) => signBoard(ctx, x, y, words, { w, h: size + 12, size, colour });

// The lit windows of a hotel whose left wall is at `left`.
export const hotelWindows = (left, ground) => [0, 1, 2].flatMap((row) => [0, 1, 2, 3].filter((col) => (row + col) % 3 === 0)
  .map((col) => ({ x: left + 22 + col * 54, y: ground - 264 + row * 56, w: 34, h: 38 })));

// A hotel on the street: tall, with lit windows, a striped awning over a revolving door, a
// flag on top and the Stay Away sign.
export function hotelFront(ctx, x, ground, name, colour = '#2C5A8C', wall = '#F1E6D2') {
  const w = 240, h = 320, soft = mix(wall, '#FFE9DC', 0.35), trim = mix(colour, '#FFE9E0', 0.12);
  sprite(ctx, `hotel-${name}-${colour}-${wall}`, x - w / 2 - 24, ground - h - 74, w + 74, h + 80, (c) => {
    c.translate(24, h + 74);
    c.fillStyle = darker(soft, 0.34); c.beginPath(); c.moveTo(w - 2, -h + 4); c.lineTo(w + 11, -h + 14); c.lineTo(w + 11, 0); c.lineTo(w - 2, 0); c.closePath(); c.fill();
    rr(c, 0, -h, w, h, [10, 10, 0, 0], fade(c, 0, 0, w, 0, lighter(soft, 0.3), soft, darker(soft, 0.1)));
    bricks(c, 0, -h + 44, w, 170, soft, 52, 0.2);
    rr(c, w / 2 - 1.5, -h - 62, 4, 56, 2, '#8C82A8');
    c.fillStyle = trim; c.beginPath(); c.moveTo(w / 2 + 3, -h - 60); c.quadraticCurveTo(w / 2 + 18, -h - 66, w / 2 + 34, -h - 57); c.lineTo(w / 2 + 30, -h - 42); c.quadraticCurveTo(w / 2 + 16, -h - 50, w / 2 + 3, -h - 43); c.closePath(); c.fill();
    rr(c, -9, -h - 12, w + 18, 18, 8, fade(c, 0, -h - 12, 0, -h + 6, lighter(trim, 0.25), trim));
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const wx = 22 + col * 54, wy = -h + 56 + row * 56;
        rr(c, wx - 4, wy - 4, 42, 46, [13, 13, 5, 5], '#FFF9EE');
        rr(c, wx, wy, 34, 38, [10, 10, 3, 3], (row + col) % 3 === 0 ? fade(c, 0, wy, 0, wy + 38, '#FFF0C2', '#FFD48A') : fade(c, 0, wy, 0, wy + 38, '#BFD8F0', '#E4EEF6'));
        for (const side of [0, 1]) { c.fillStyle = lighter(trim, 0.45); c.beginPath(); const e = wx + side * 34, d = side ? -1 : 1; c.moveTo(e, wy + 3); c.lineTo(e + d * 13, wy + 1); c.quadraticCurveTo(e + d * 12, wy + 18, e + d * 5, wy + 25); c.quadraticCurveTo(e + d * 8, wy + 31, e + d * 7, wy + 38); c.lineTo(e, wy + 38); c.closePath(); c.fill(); }
        rr(c, wx - 5, wy + 39, 44, 5, 2.5, darker(soft, 0.2));
      }
    }
    // The revolving door, and the striped awning over it.
    rr(c, w / 2 - 44, -102, 88, 102, [16, 16, 0, 0], '#8C82A8');
    for (const dx of [-37, 2]) rr(c, w / 2 + dx, -94, 35, 94, [dx < 0 ? 10 : 3, dx < 0 ? 3 : 10, 0, 0], fade(c, 0, -94, 0, 0, '#D9EAF8', '#FFE9C0'));
    rr(c, w / 2 - 2, -94, 4, 94, 2, '#FFD98E');
    for (let k = 0; k < 8; k++) {
      const ax = w / 2 - 84 + k * 21, stripe = k % 2 ? '#FFFAF2' : trim;
      c.fillStyle = fade(c, 0, -122, 0, -92, lighter(stripe, 0.2), k % 2 ? '#EDE2EE' : stripe);
      c.beginPath(); c.moveTo(ax, -122); c.lineTo(ax + 21, -122); c.lineTo(ax + 21, -104); c.arc(ax + 10.5, -104, 10.5, 0, Math.PI); c.closePath(); c.fill();
    }
    c.translate(-24, -h - 74); grain(c, w + 74, h + 74, 53, 0.02);
  });
  sign(ctx, x, ground - h + 14, 200, `${name.toUpperCase()} ★★★`, colour, 14);
  sign(ctx, x + 84, ground - 70, 70, '📱 STAY AWAY', '#E0457B', 9);
}
